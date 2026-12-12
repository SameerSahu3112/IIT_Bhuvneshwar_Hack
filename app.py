import mimetypes
import os
import sqlite3
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from pydantic import ValidationError
from starlette.applications import Starlette
from starlette.concurrency import run_in_threadpool
from starlette.responses import JSONResponse
from starlette.routing import Mount, Route
from starlette.staticfiles import StaticFiles

from audit_tools import DB_PATH, make_batch_id, release_payout, run_audit
from chat_service import ChatRequest, answer_chat
from chat_tools import list_proposals

load_dotenv()
mimetypes.add_type("application/zip", ".lottie")

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "frontend"
DATA_DIR = BASE_DIR / "data"
SKILL_PATH = BASE_DIR / "skills" / "expense_audit_SKILL.md"


_db_ready = False


def ensure_db_initialized():
    """Create or migrate bank_ledger.db using setup_db.py.

    init_db() is idempotent (CREATE TABLE IF NOT EXISTS + INSERT OR REPLACE),
    so an existing database from an earlier demo run gains the new tables
    (audit_findings, loans, proposals) instead of raising "no such table".
    """
    global _db_ready
    if _db_ready and os.path.exists(DB_PATH):
        return
    import setup_db

    setup_db.init_db(DB_PATH)
    _db_ready = True


def generate_cfo_brief(results):
    """Generate the <2-minute CFO Audit Brief using skills/expense_audit_SKILL.md and Gemini (with fallback)."""
    clean = [r for r in results if r["status"] == "READY_FOR_APPROVAL"]
    flagged = [r for r in results if r["status"] == "FLAGGED"]
    saved = sum(
        r["claimed_total"] if "Duplicate" in r["reasons"] else max(0.0, r["claimed_total"] - r["expected_total"])
        for r in flagged
    )
    flagged_total = sum(r["claimed_total"] for r in flagged)
    clean_total = sum(r["claimed_total"] for r in clean)

    skill_rules = ""
    if SKILL_PATH.exists():
        skill_rules = SKILL_PATH.read_text(encoding="utf-8")

    prompt = (
        f"Follow these rules:\n{skill_rules}\n\n"
        f"Audit Results:\n{results}\n\n"
        f"Write a crisp, <2-minute CFO Audit Brief: total bills, clean payout total (₹), "
        f"flagged bills with exact reasons, and ₹{saved:,.0f} prevented from risky payout."
    )

    api_key = os.getenv("GEMINI_API_KEY")
    if api_key and api_key != "your_free_key_here":
        try:
            client = genai.Client(api_key=api_key)
            resp = client.models.generate_content(model="gemini-2.5-flash", contents=prompt)
            if resp and resp.text:
                return resp.text.strip(), "gemini-2.5-flash"
        except Exception:
            pass

    fallback = (
        f"CFO Audit Brief: Checked {len(results)} bills. "
        f"{len(clean)} clean (₹{clean_total:,.0f}) ready for payout, "
        f"{len(flagged)} flagged (₹{flagged_total:,.0f} held for review; ₹{saved:,.0f} direct overcharge/duplicate exposure prevented)."
    )
    return fallback, "python-rule-engine"


async def health(request):
    ensure_db_initialized()
    return JSONResponse({
        "status": "ok",
        "db": os.path.exists(DB_PATH),
        "gemini_configured": bool(os.getenv("GEMINI_API_KEY") and os.getenv("GEMINI_API_KEY") != "your_free_key_here"),
    })


async def api_audit(request):
    ensure_db_initialized()
    payload = await request.json()
    source = payload.get("source", "workspace")
    batch_id = payload.get("batch_id") or make_batch_id()

    if source == "csv" and payload.get("csv_text"):
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        csv_path = DATA_DIR / "uploaded_invoices.csv"
        csv_path.write_text(payload["csv_text"], encoding="utf-8")
        results = run_audit(str(csv_path), batch_id=batch_id)
    else:
        results = run_audit(str(DATA_DIR / "invoices.csv"), batch_id=batch_id)

    brief, brief_source = generate_cfo_brief(results)
    return JSONResponse({
        "results": results,
        "brief": brief,
        "brief_source": brief_source,
        "batch_id": batch_id,
    })


async def api_approve(request):
    ensure_db_initialized()
    payload = await request.json()
    release_clean = bool(payload.get("release_payouts", True))
    flag_vendors = bool(payload.get("flag_vendors", False))
    approved_invoices = payload.get("approved_invoices", [])
    vendors_to_flag = payload.get("vendors_to_flag", [])

    messages = []
    if release_clean and approved_invoices:
        for item in approved_invoices:
            msg = release_payout(item["invoice_id"], item["vendor"], float(item["amount"]))
            messages.append(msg)
    elif not release_clean:
        messages.append("Payouts held by human reviewer. Nothing was written to bank_ledger.db.")

    if flag_vendors and vendors_to_flag:
        conn = sqlite3.connect(DB_PATH)
        cur = conn.cursor()
        for v in vendors_to_flag:
            name = v.get("vendor")
            issue = v.get("issue", "Flagged during batch audit")
            if not name:
                continue
            cur.execute("SELECT past_flags FROM vendor_memory WHERE vendor_name = ?", (name,))
            existing = cur.fetchone()
            if existing:
                cur.execute(
                    "UPDATE vendor_memory SET past_flags = ?, last_issue = ? WHERE vendor_name = ?",
                    (existing[0] + 1, issue, name),
                )
            else:
                cur.execute(
                    "INSERT INTO vendor_memory VALUES (?, ?, ?)",
                    (name, 1, issue),
                )
        conn.commit()
        conn.close()
        messages.append(f"Updated vendor_memory for {len(vendors_to_flag)} vendor(s).")

    return JSONResponse({"messages": messages})


async def api_vendors(request):
    ensure_db_initialized()
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("SELECT vendor_name, past_flags, last_issue FROM vendor_memory ORDER BY past_flags DESC, vendor_name ASC")
    rows = [
        {"vendor_name": r[0], "past_flags": r[1], "last_issue": r[2]}
        for r in cur.fetchall()
    ]
    conn.close()
    return JSONResponse({"vendors": rows})


async def api_clear_vendor(request):
    ensure_db_initialized()
    payload = await request.json()
    vendor_name = payload.get("vendor_name")
    if not vendor_name:
        return JSONResponse({"error": "vendor_name required"}, status_code=400)

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute(
        "UPDATE vendor_memory SET past_flags = 0, last_issue = 'Cleared by finance reviewer' WHERE vendor_name = ?",
        (vendor_name,),
    )
    conn.commit()
    conn.close()
    return JSONResponse({"ok": True, "vendor_name": vendor_name})


async def api_ledger(request):
    ensure_db_initialized()
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("SELECT invoice_id, vendor_name, amount_paid, paid_date FROM bank_ledger ORDER BY paid_date DESC, invoice_id ASC")
    rows = [
        {"invoice_id": r[0], "vendor_name": r[1], "amount_paid": r[2], "paid_date": r[3]}
        for r in cur.fetchall()
    ]
    conn.close()
    return JSONResponse({"ledger": rows})


async def api_cfo_brief(request):
    payload = await request.json()
    results = payload.get("results", [])
    brief, brief_source = generate_cfo_brief(results)
    return JSONResponse({"brief": brief, "brief_source": brief_source})


async def api_chat(request):
    try:
        payload = ChatRequest.model_validate(await request.json())
    except ValidationError as exc:
        return JSONResponse(
            {"error": "invalid_request", "details": exc.errors(include_url=False)},
            status_code=422,
        )
    except ValueError:
        return JSONResponse({"error": "invalid_json"}, status_code=400)

    result = await run_in_threadpool(
        answer_chat,
        payload.message,
        [turn.model_dump() for turn in payload.history],
    )
    return JSONResponse(result)


async def api_proposals(request):
    ensure_db_initialized()
    return JSONResponse(list_proposals())


routes = [
    Route("/api/health", health, methods=["GET"]),
    Route("/api/audit", api_audit, methods=["POST"]),
    Route("/api/cfo-brief", api_cfo_brief, methods=["POST"]),
    Route("/api/chat", api_chat, methods=["POST"]),
    Route("/api/proposals", api_proposals, methods=["GET"]),
    Route("/api/approve", api_approve, methods=["POST"]),
    Route("/api/vendors", api_vendors, methods=["GET"]),
    Route("/api/vendors/clear", api_clear_vendor, methods=["POST"]),
    Route("/api/ledger", api_ledger, methods=["GET"]),
    Mount("/", app=StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend"),
]

app = Starlette(routes=routes)

if __name__ == "__main__":
    import uvicorn

    ensure_db_initialized()
    uvicorn.run(app, host="127.0.0.1", port=8000)
