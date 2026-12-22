import mimetypes
import os
import sys
import uuid
from collections import Counter
from datetime import datetime
from pathlib import Path

# Add backend directory to Python path so modules can import each other
sys.path.insert(0, os.path.dirname(__file__))

from dotenv import load_dotenv
from google import genai
from pydantic import ValidationError
from starlette.applications import Starlette
from starlette.concurrency import run_in_threadpool
from starlette.middleware.cors import CORSMiddleware
from starlette.responses import JSONResponse
from starlette.routing import Mount, Route
from starlette.staticfiles import StaticFiles

from db import (
    get_connection, execute_query, fetch_all, fetch_one, commit,
    _is_sqlite, quote_identifier
)
from audit_tools import make_batch_id, release_payout, run_audit
from chat_service import ChatRequest, answer_chat
from chat_tools import list_proposals
from production_tools import (
    compute_pnl,
    get_pnl_summary,
    analyze_feedback,
    rank_investment_options,
    OVERTIME_MULTIPLIER,
    OVERHEAD_ALLOCATION_RULE,
)
from ai_agent import (
    DocumentCategorizerAgent,
    BatchExtractorAgent,
    PnLCalculatorAgent,
    AnomalyDetectorAgent,
    ReinvestmentProposerAgent,
    DEMO_PRODUCTION_DOCUMENTS,
    DEMO_BATCH_META,
)
from neon_config import neon_config

load_dotenv()
mimetypes.add_type("application/zip", ".lottie")

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / "frontend"
DATA_DIR = BASE_DIR.parent / "data"
SKILL_PATH = BASE_DIR.parent / "skills" / "expense_audit_SKILL.md"


_db_ready = False


def ensure_db_initialized():
    """Create or migrate database using setup_db.py.

    init_db() is idempotent, so an existing database from an earlier demo run
    gains the new tables instead of raising "no such table".
    """
    global _db_ready
    if _db_ready:
        return
    import setup_db

    setup_db.init_db()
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
        "db_backend": neon_config.db_backend,
        "neon_enabled": neon_config.is_neon_enabled,
        "db": neon_config.get_database_url(),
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
        messages.append("Payouts held by human reviewer. Nothing was written to the database.")

    if flag_vendors and vendors_to_flag:
        with get_connection() as conn:
            for v in vendors_to_flag:
                name = v.get("vendor")
                issue = v.get("issue", "Flagged during batch audit")
                if not name:
                    continue
                cur = execute_query(
                    conn,
                    "SELECT past_flags FROM vendor_memory WHERE vendor_name = ?",
                    (name,),
                )
                existing = cur.fetchone()
                if existing:
                    execute_query(
                        conn,
                        "UPDATE vendor_memory SET past_flags = ?, last_issue = ? WHERE vendor_name = ?",
                        (existing[0] + 1, issue, name),
                    )
                else:
                    execute_query(
                        conn,
                        "INSERT INTO vendor_memory VALUES (?, ?, ?)",
                        (name, 1, issue),
                    )
            commit(conn)
        messages.append(f"Updated vendor_memory for {len(vendors_to_flag)} vendor(s).")

    return JSONResponse({"messages": messages})


async def api_vendors(request):
    ensure_db_initialized()
    with get_connection() as conn:
        cur = execute_query(
            conn,
            "SELECT vendor_name, past_flags, last_issue FROM vendor_memory ORDER BY past_flags DESC, vendor_name ASC",
        )
        rows = [
            {"vendor_name": r[0], "past_flags": r[1], "last_issue": r[2]}
            for r in cur.fetchall()
        ]
    return JSONResponse({"vendors": rows})


async def api_clear_vendor(request):
    ensure_db_initialized()
    payload = await request.json()
    vendor_name = payload.get("vendor_name")
    if not vendor_name:
        return JSONResponse({"error": "vendor_name required"}, status_code=400)

    with get_connection() as conn:
        execute_query(
            conn,
            "UPDATE vendor_memory SET past_flags = 0, last_issue = 'Cleared by finance reviewer' WHERE vendor_name = ?",
            (vendor_name,),
        )
        commit(conn)
    return JSONResponse({"ok": True, "vendor_name": vendor_name})


async def api_ledger(request):
    ensure_db_initialized()
    with get_connection() as conn:
        cur = execute_query(
            conn,
            "SELECT invoice_id, vendor_name, amount_paid, paid_date FROM bank_ledger ORDER BY paid_date DESC, invoice_id ASC",
        )
        rows = [
            {"invoice_id": r[0], "vendor_name": r[1], "amount_paid": r[2], "paid_date": r[3]}
            for r in cur.fetchall()
        ]
    return JSONResponse({"ledger": rows})


async def api_cfo_brief(request):
    payload = await request.json()
    results = payload.get("results", [])
    brief, brief_source = generate_cfo_brief(results)
    return JSONResponse({"brief": brief, "brief_source": brief_source})


# ---------------------------------------------------------------------------
# Production / P&L / reinvestment endpoints
# ---------------------------------------------------------------------------

async def api_production_audit(request):
    """Audit labour, utility and overhead entries; return anomaly flags.

    Read-only: Python computes anomalies, LLM only explains them.
    Flags are suggestions only and must cite source rows.
    """
    ensure_db_initialized()
    import production_tools as pt
    from decimal import Decimal

    def _dec_val(value):
        if value is None:
            return Decimal("0")
        return Decimal(str(value))

    with get_connection() as conn:
        conn.row_factory = None  # use plain tuples
        cur = conn.cursor()

        flags = []

        # --- Labour anomalies ---
        labour_rows = cur.execute(
            """
            SELECT le.entry_id, le.production_batch_id, le.team,
                   le.regular_hours, le.overtime_hours, le.rate,
                   pb.product
            FROM labour_entries le
            JOIN production_batches pb ON pb.batch_id = le.production_batch_id
            """
        ).fetchall()

        for r in labour_rows:
            reg = _dec_val(r[3])
            ot = _dec_val(r[4])
            rate = _dec_val(r[5])
            if ot > reg and reg > 0:
                flags.append({
                    "source": "labour_entries",
                    "entry_id": r[0],
                    "batch_id": r[1],
                    "product": r[6],
                    "team": r[2],
                    "flag": "Overtime hours exceed regular hours",
                    "evidence": f"regular={reg}, overtime={ot}, rate={rate}",
                })
            if reg == 0 and ot > 0:
                flags.append({
                    "source": "labour_entries",
                    "entry_id": r[0],
                    "batch_id": r[1],
                    "product": r[6],
                    "team": r[2],
                    "flag": "Overtime claimed with zero regular hours",
                    "evidence": f"regular={reg}, overtime={ot}",
                })

        # --- Utility anomalies ---
        util_rows = cur.execute(
            """
            SELECT ub.bill_id, ub.production_batch_id, ub.utility_type,
                   ub.units, ub.rate, ub.fixed_charge, ub.period,
                   pb.product
            FROM utility_bills ub
            JOIN production_batches pb ON pb.batch_id = ub.production_batch_id
            """
        ).fetchall()

        util_by_type = {}
        for r in util_rows:
            utype = r[2]
            units = _dec_val(r[3])
            util_by_type.setdefault(utype, []).append(units)
        util_avg = {
            utype: sum(vals) / len(vals) if vals else Decimal("0")
            for utype, vals in util_by_type.items()
        }

        for r in util_rows:
            units = _dec_val(r[3])
            utype = r[2]
            avg = util_avg.get(utype, Decimal("0"))
            if avg > 0 and units > avg * Decimal("1.5"):
                flags.append({
                    "source": "utility_bills",
                    "bill_id": r[0],
                    "batch_id": r[1],
                    "product": r[7],
                    "flag": f"High {utype} consumption vs norm",
                    "evidence": f"units={units}, avg_for_type={avg:.2f}, period={r[6]}",
                })
            if units == int(units) and units > 100:
                flags.append({
                    "source": "utility_bills",
                    "bill_id": r[0],
                    "batch_id": r[1],
                    "product": r[7],
                    "flag": f"Round-number {utype} units (possible estimate)",
                    "evidence": f"units={units}, period={r[6]}",
                })

        # --- Overhead anomalies ---
        oh_rows = cur.execute(
            """
            SELECT oh.overhead_id, oh.production_batch_id, oh.category,
                   oh.amount, oh.shared, pb.product
            FROM overheads oh
            JOIN production_batches pb ON pb.batch_id = oh.production_batch_id
            """
        ).fetchall()

        seen_amounts = {}
        for r in oh_rows:
            seen_amounts.setdefault(_dec_val(r[3]), []).append(r)

        for amount, rows in seen_amounts.items():
            if len(rows) > 1:
                for r in rows:
                    flags.append({
                        "source": "overheads",
                        "overhead_id": r[0],
                        "batch_id": r[1],
                        "product": r[5],
                        "flag": "Duplicate overhead amount across entries",
                        "evidence": f"category={r[2]}, amount={amount}",
                    })

    flags.sort(key=lambda f: (f["source"], f["batch_id"],
                              f.get("entry_id") or f.get("bill_id") or f.get("overhead_id") or ""))

    return JSONResponse({
        "flags": flags,
        "count": len(flags),
        "overtime_multiplier": str(pt.OVERTIME_MULTIPLIER),
        "overhead_allocation_rule": pt.OVERHEAD_ALLOCATION_RULE,
    })


async def api_production_upload(request):
    """Stage a production batch with material lots, labour, utility, overheads,
    sales, and customer feedback. Only invoices already in bank_ledger can be
    linked as material cost."""
    ensure_db_initialized()
    import production_tools as pt

    payload = await request.json()
    batch_id = payload.get("batch_id")
    product = payload.get("product", "Production Batch")
    units_produced = int(payload.get("units_produced", 0) or 0)
    units_defective = int(payload.get("units_defective", 0) or 0)
    batch_date = payload.get("batch_date") or datetime.now().strftime("%Y-%m-%d")
    status = payload.get("status", "COSTED")

    if not batch_id:
        return JSONResponse({"error": "batch_id required"}, status_code=400)

    pt.create_production_batch(
        batch_id, product, units_produced, units_defective, batch_date, status
    )

    # Material lots: link approved invoices
    for lot in payload.get("material_lots", []):
        try:
            pt.link_material_lot(batch_id, lot["invoice_id"], lot["amount"])
        except ValueError as exc:
            pass  # Invoice not in bank_ledger, skip silently

    # Labour entries
    for lab in payload.get("labour_entries", []):
        pt.add_labour_entry(
            batch_id,
            lab.get("team", "Team"),
            lab.get("regular_hours", 0),
            lab.get("overtime_hours", 0),
            lab.get("rate", 0),
        )

    # Utility bills
    for u in payload.get("utility_bills", []):
        pt.add_utility_bill(
            batch_id,
            u.get("utility_type", "Electricity"),
            u.get("units", 0),
            u.get("rate", 0),
            u.get("fixed_charge", 0),
            u.get("period", batch_date[:7]),
        )

    # Overheads
    for o in payload.get("overheads", []):
        pt.add_overhead(
            batch_id,
            o.get("category", "Other"),
            o.get("amount", 0),
            o.get("shared", False),
        )

    # Sales
    for s in payload.get("sales", []):
        pt.add_sale(
            batch_id,
            s.get("customer", "Customer"),
            s.get("units_sold", 0),
            s.get("price", 0),
            s.get("sale_date", batch_date),
            s.get("channel", "B2B"),
        )

    # Customer feedback
    for f in payload.get("customer_feedback", []):
        pt.add_customer_feedback(
            f.get("sale_id", "S-2026-001"),
            f.get("rating", 5),
            f.get("text", ""),
            f.get("theme", "good service"),
        )

    return JSONResponse({
        "batch_id": batch_id,
        "product": product,
        "units_produced": units_produced,
        "units_defective": units_defective,
        "status": status,
        "message": f"Production batch {batch_id} staged.",
    })


async def api_production_approve(request):
    """Human approval gate for production batch costs.

    Only batches in COSTED status can be approved/rejected.
    """
    ensure_db_initialized()
    import sqlite3

    payload = await request.json()
    batch_id = payload.get("batch_id")
    approve_costs = bool(payload.get("approve_costs", True))

    if not batch_id:
        return JSONResponse({"error": "batch_id required"}, status_code=400)

    with get_connection() as conn:
        cur = conn.cursor()
        row = cur.execute(
            "SELECT status FROM production_batches WHERE batch_id = ?", (batch_id,)
        ).fetchone()

        if not row:
            return JSONResponse({"error": f"Batch {batch_id} not found"}, status_code=404)

        current_status = row[0]
        if current_status not in ("COSTED", "PENDING_APPROVAL"):
            return JSONResponse({
                "error": f"Batch {batch_id} is in '{current_status}' status, cannot approve.",
            }, status_code=400)

        new_status = "APPROVED" if approve_costs else "REJECTED"
        cur.execute(
            "UPDATE production_batches SET status = ? WHERE batch_id = ?",
            (new_status, batch_id),
        )
        commit(conn)

    return JSONResponse({
        "batch_id": batch_id,
        "previous_status": current_status,
        "status": new_status,
        "message": f"Production costs {'approved' if approve_costs else 'rejected'} for batch {batch_id}.",
    })


async def api_pnl_batch(request):
    """Full cost breakdown and profit/loss for one batch."""
    ensure_db_initialized()
    batch_id = request.path_params.get("batch_id")
    result = compute_pnl(batch_id)
    return JSONResponse(result)


async def api_pnl_summary(request):
    """All batches; profit by product, customer and channel."""
    ensure_db_initialized()
    result = get_pnl_summary()
    return JSONResponse(result)


async def api_feedback_analyze(request):
    """Theme counts and sentiment (counts computed in Python)."""
    ensure_db_initialized()
    result = analyze_feedback()
    return JSONResponse(result)


async def api_invest_options(request):
    """Ranked reinvestment options (proposals only)."""
    ensure_db_initialized()
    result = rank_investment_options()
    return JSONResponse(result)


# ---------------------------------------------------------------------------
# AI Agent endpoints
# ---------------------------------------------------------------------------

async def api_ai_categorize(request):
    """AI agent: Document Categorizer - classifies each bill/document."""
    ensure_db_initialized()
    payload = await request.json()
    text = payload.get("text", "")
    result = DocumentCategorizerAgent.categorize(text)
    return JSONResponse(result)


async def api_ai_extract_batch(request):
    """AI agent: Batch Extractor - extracts batch details from document text."""
    ensure_db_initialized()
    payload = await request.json()
    text = payload.get("text", "")
    existing = payload.get("existing_data", {})
    result = BatchExtractorAgent.extract(text, existing)
    return JSONResponse(result)


async def api_ai_analyze_production(request):
    """AI agent full analysis pipeline using named agents.

    Pipeline:
      1. Document Categorizer Agent → classifies each bill
      2. Batch Extractor Agent      → extracts batch details
      3. P&L Calculator Agent       → computes P&L in Python (never LLM)
      4. Anomaly Detector Agent     → flags damage control issues
      5. Reinvestment Proposer Agent → ranks reinvestment options (PROPOSED)
    """
    ensure_db_initialized()
    import production_tools as pt

    payload = await request.json()
    documents = payload.get("documents", [])
    batch_id = payload.get("batch_id") or f"PB-AI-{uuid.uuid4().hex[:6].upper()}"
    units_defective = int(payload.get("units_defective", 0) or 0)

    # ========================================================================
    # AGENT 1: Document Categorizer — classify each uploaded bill
    # ========================================================================
    categorized = []
    for doc in documents:
        cat_result = DocumentCategorizerAgent.categorize(doc.get("text", ""))
        categorized.append({
            **doc,
            "category": cat_result["category"],
            "confidence": cat_result["confidence"],
            "categorization_reason": cat_result["reason"],
            "agent": cat_result["agent"],
        })

    # ========================================================================
    # AGENT 2: Batch Extractor — extract batch details from document text
    # ========================================================================
    all_text = " ".join(doc.get("text", "") for doc in documents)
    batch_details = BatchExtractorAgent.extract(all_text)

    # ========================================================================
    # AGENT 3: P&L Calculator — compute all figures in Python (never LLM)
    # ========================================================================
    pnl = PnLCalculatorAgent.calculate(categorized, {
        "units_produced": batch_details.get("units_produced") or payload.get("units_produced", 0),
        "units_defective": units_defective,
    })

    # ========================================================================
    # AGENT 4: Anomaly Detector — flag damage control issues
    # ========================================================================
    all_entries = []
    for e in categorized:
        cat = e.get("category", "").lower()
        amount = float(e.get("amount", 0))
        units = float(e.get("units", 0))
        rate = float(e.get("rate", 0))
        reg_h = float(e.get("regular_hours", 0))
        ot_h = float(e.get("overtime_hours", 0))
        fixed = float(e.get("fixed_charge", 0))

        if cat == "material":
            all_entries.append({"category": cat, "type": "material", "amount": amount})
        elif cat == "labour":
            all_entries.append({
                "category": cat,
                "type": "labour",
                "amount": reg_h * rate + ot_h * rate * 1.5,
                "regular_hours": reg_h,
                "overtime_hours": ot_h,
            })
        elif cat == "utility":
            all_entries.append({
                "category": cat,
                "type": "utility",
                "amount": units * rate + fixed,
                "units": units,
                "rate": rate,
            })
        elif cat == "sales":
            sales_units = e.get("units_sold", units)
            sales_rate = e.get("price", rate)
            all_entries.append({
                "category": cat,
                "type": "sales",
                "amount": sales_units * sales_rate,
                "units": sales_units,
                "rate": sales_rate,
            })
        elif cat == "overhead":
            all_entries.append({"category": cat, "type": "overhead", "amount": amount})

    anomalies = AnomalyDetectorAgent.detect(all_entries, {
        "net_profit": float(pnl["net_profit"]),
        "margin_percent": float(pnl["margin_percent"]),
    })

    # ========================================================================
    # AGENT 5: Reinvestment Proposer — rank options (PROPOSED only)
    # ========================================================================
    reinvestment = ReinvestmentProposerAgent.propose(anomalies, {
        "net_profit": float(pnl["net_profit"]),
        "margin_percent": float(pnl["margin_percent"]),
    })

    return JSONResponse({
        "batch_id": batch_id,
        "agents": [
            {"name": DocumentCategorizerAgent.name, "role": DocumentCategorizerAgent.role},
            {"name": BatchExtractorAgent.name, "role": BatchExtractorAgent.role},
            {"name": PnLCalculatorAgent.name, "role": PnLCalculatorAgent.role},
            {"name": AnomalyDetectorAgent.name, "role": AnomalyDetectorAgent.role},
            {"name": ReinvestmentProposerAgent.name, "role": ReinvestmentProposerAgent.role},
        ],
        "batch_details": batch_details,
        "categorized_documents": categorized,
        "categorization_summary": {
            "total": len(categorized),
            "by_category": dict(Counter(c["category"] for c in categorized)),
        },
        "pnl": pnl,
        "anomalies": anomalies,
        "anomaly_count": len(anomalies),
        "reinvestment_options": reinvestment,
        "disclaimer": "Decision aid only. Not a guaranteed return. All figures computed in Python.",
        "message": "AI analysis complete. Human approval required for any action.",
    })


# ---------------------------------------------------------------------------
# Chat endpoint
# ---------------------------------------------------------------------------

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


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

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
    # Production / P&L / reinvestment endpoints
    Route("/api/pnl/summary", api_pnl_summary, methods=["GET"]),
    Route("/api/pnl/{batch_id}", api_pnl_batch, methods=["GET"]),
    Route("/api/production/audit", api_production_audit, methods=["POST"]),
    Route("/api/feedback/analyze", api_feedback_analyze, methods=["POST"]),
    Route("/api/invest/options", api_invest_options, methods=["GET"]),
    # Production lifecycle endpoints (upload -> audit -> approve -> report)
    Route("/api/production/upload", api_production_upload, methods=["POST"]),
    Route("/api/production/approve", api_production_approve, methods=["POST"]),
    # AI Agent endpoints
    Route("/api/ai/categorize", api_ai_categorize, methods=["POST"]),
    Route("/api/ai/extract-batch", api_ai_extract_batch, methods=["POST"]),
    Route("/api/ai/analyze-production", api_ai_analyze_production, methods=["POST"]),
    # NOTE: Frontend is served separately on Vercel. Do not mount static files here.
    # If you need to serve frontend from backend, mount at /static instead:
    # Mount("/static", app=StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend"),
]

app = Starlette(routes=routes)

# Add CORS middleware for cross-origin requests (frontend on Vercel, backend on Render)
app = CORSMiddleware(
    app,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    allow_credentials=True,
)

if __name__ == "__main__":
    import uvicorn
    import os

    ensure_db_initialized()
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)