import mimetypes
import os
import sqlite3
import uuid
from collections import Counter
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
from production_tools import (
    compute_pnl,
    get_pnl_summary,
    analyze_feedback,
    rank_investment_options,
    OVERTIME_MULTIPLIER,
    OVERHEAD_ALLOCATION_RULE,
)
from ai_agent import categorize_document, extract_batch_details, detect_anomalies, propose_reinvestment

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
    from collections import defaultdict
    from decimal import Decimal

    def _dec_val(value):
        if value is None:
            return Decimal("0")
        return Decimal(str(value))

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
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
        reg = _dec_val(r["regular_hours"])
        ot = _dec_val(r["overtime_hours"])
        rate = _dec_val(r["rate"])
        if ot > reg and reg > 0:
            flags.append({
                "source": "labour_entries",
                "entry_id": r["entry_id"],
                "batch_id": r["production_batch_id"],
                "product": r["product"],
                "team": r["team"],
                "flag": "Overtime hours exceed regular hours",
                "evidence": f"regular={reg}, overtime={ot}, rate={rate}",
            })
        if reg == 0 and ot > 0:
            flags.append({
                "source": "labour_entries",
                "entry_id": r["entry_id"],
                "batch_id": r["production_batch_id"],
                "product": r["product"],
                "team": r["team"],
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

    util_by_type = defaultdict(list)
    for r in util_rows:
        util_by_type[r["utility_type"]].append(_dec_val(r["units"]))
    util_avg = {
        utype: sum(vals) / len(vals) if vals else Decimal("0")
        for utype, vals in util_by_type.items()
    }

    for r in util_rows:
        units = _dec_val(r["units"])
        utype = r["utility_type"]
        avg = util_avg.get(utype, Decimal("0"))
        if avg > 0 and units > avg * Decimal("1.5"):
            flags.append({
                "source": "utility_bills",
                "bill_id": r["bill_id"],
                "batch_id": r["production_batch_id"],
                "product": r["product"],
                "flag": f"High {utype} consumption vs norm",
                "evidence": f"units={units}, avg_for_type={avg:.2f}, period={r['period']}",
            })
        if units == int(units) and units > 100:
            flags.append({
                "source": "utility_bills",
                "bill_id": r["bill_id"],
                "batch_id": r["production_batch_id"],
                "product": r["product"],
                "flag": f"Round-number {utype} units (possible estimate)",
                "evidence": f"units={units}, period={r['period']}",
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

    seen_amounts = defaultdict(list)
    for r in oh_rows:
        seen_amounts[_dec_val(r["amount"])].append(r)

    for amount, rows in seen_amounts.items():
        if len(rows) > 1:
            for r in rows:
                flags.append({
                    "source": "overheads",
                    "overhead_id": r["overhead_id"],
                    "batch_id": r["production_batch_id"],
                    "product": r["product"],
                    "flag": "Duplicate overhead amount across entries",
                    "evidence": f"category={r['category']}, amount={amount}",
                })

    conn.close()

    flags.sort(key=lambda f: (f["source"], f["batch_id"],
                              f.get("entry_id") or f.get("bill_id") or f.get("overhead_id") or ""))

    return JSONResponse({
        "flags": flags,
        "count": len(flags),
        "overtime_multiplier": str(pt.OVERTIME_MULTIPLIER),
        "overhead_allocation_rule": pt.OVERHEAD_ALLOCATION_RULE,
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


async def api_production_upload(request):
    """Create or update a production batch with cost entries.

    Body can include batch fields plus arrays of material_lots, labour_entries,
    utility_bills, overheads, sales, and customer_feedback.
    """
    ensure_db_initialized()
    import production_tools as pt
    from datetime import date

    payload = await request.json()
    batch_id = payload.get("batch_id")
    product = payload.get("product", "Production Batch")
    units_produced = int(payload.get("units_produced", 0) or 0)
    units_defective = int(payload.get("units_defective", 0) or 0)
    batch_date = payload.get("batch_date") or date.today().isoformat()
    status = payload.get("status", "COSTED")

    if not batch_id:
        return JSONResponse({"error": "batch_id required"}, status_code=400)

    pt.create_production_batch(
        batch_id, product, units_produced, units_defective, batch_date, status
    )

    results = {"batch_id": batch_id, "created": {}}

    # Material lots: link approved invoices
    for lot in payload.get("material_lots", []):
        try:
            pt.link_material_lot(batch_id, lot["invoice_id"], lot["amount"])
        except ValueError as exc:
            results["created"]["material_lots"] = results["created"].get(
                "material_lots", []
            )
            results["created"]["material_lots"].append(
                {"invoice_id": lot["invoice_id"], "error": str(exc)}
            )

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
        pt.add_overhead(batch_id, o.get("category", "Other"), o.get("amount", 0), o.get("shared", False))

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

    Mirrors /api/approve: only changes batch status after human review.
    Only batches in COSTED status can be approved/rejected.
    """
    ensure_db_initialized()
    import sqlite3

    payload = await request.json()
    batch_id = payload.get("batch_id")
    approve_costs = bool(payload.get("approve_costs", True))

    if not batch_id:
        return JSONResponse({"error": "batch_id required"}, status_code=400)

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    row = cur.execute(
        "SELECT status FROM production_batches WHERE batch_id = ?", (batch_id,)
    ).fetchone()

    if not row:
        conn.close()
        return JSONResponse({"error": f"Batch {batch_id} not found"}, status_code=404)

    current_status = row[0]
    if current_status not in ("COSTED", "PENDING_APPROVAL"):
        conn.close()
        return JSONResponse({
            "error": f"Batch {batch_id} is in '{current_status}' status, cannot approve.",
        }, status_code=400)

    new_status = "APPROVED" if approve_costs else "REJECTED"
    cur.execute(
        "UPDATE production_batches SET status = ? WHERE batch_id = ?",
        (new_status, batch_id),
    )
    conn.commit()
    conn.close()

    return JSONResponse({
        "batch_id": batch_id,
        "previous_status": current_status,
        "status": new_status,
        "message": f"Production costs {'approved' if approve_costs else 'rejected'} for batch {batch_id}.",
    })


# ---------------------------------------------------------------------------
# AI Agent endpoints (categorization, batch extraction, P&L, damage control)
# ---------------------------------------------------------------------------

async def api_ai_categorize(request):
    """AI agent categorizes a document into material/labour/utility/overhead/sales."""
    ensure_db_initialized()
    payload = await request.json()
    text = payload.get("text", "")
    result = categorize_document(text)
    return JSONResponse(result)


async def api_ai_extract_batch(request):
    """AI agent extracts batch details from document text."""
    ensure_db_initialized()
    payload = await request.json()
    text = payload.get("text", "")
    existing = payload.get("existing_data", {})
    result = extract_batch_details(text, existing)
    return JSONResponse(result)


async def api_ai_analyze_production(request):
    """AI agent full analysis: categorize entries, detect anomalies, compute P&L, propose reinvestment.

    The AI agent:
    1. Categorizes each uploaded document
    2. Extracts batch details
    3. Computes P&L using Python (never LLM)
    4. Detects anomalies for damage control
    5. Proposes reinvestment options (PROPOSED status only)
    """
    ensure_db_initialized()
    import production_tools as pt

    payload = await request.json()
    documents = payload.get("documents", [])  # List of {text, amount, units, ...}
    batch_id = payload.get("batch_id") or f"PB-AI-{uuid.uuid4().hex[:6].upper()}"

    # Step 1: Categorize each document
    categorized = []
    for doc in documents:
        cat_result = categorize_document(doc.get("text", ""))
        categorized.append({
            **doc,
            "category": cat_result["category"],
            "confidence": cat_result["confidence"],
            "categorization_reason": cat_result["reason"],
        })

    # Step 2: Extract batch details from all document text
    all_text = " ".join(doc.get("text", "") for doc in documents)
    batch_details = extract_batch_details(all_text)

    # Step 3: Build production data from categorized entries
    material_lots = []
    labour_entries = []
    utility_bills = []
    overheads = []
    sales = []

    for entry in categorized:
        cat = entry["category"]
        amount = entry.get("amount", 0)
        units = entry.get("units", 0)
        rate = entry.get("rate", 0)

        if cat == "material":
            material_lots.append({
                "invoice_id": entry.get("invoice_id", f"AI-{uuid.uuid4().hex[:6]}"),
                "amount": amount,
                "vendor": entry.get("vendor", "AI Categorized"),
            })
        elif cat == "labour":
            labour_entries.append({
                "team": entry.get("team", "AI Team"),
                "regular_hours": entry.get("regular_hours", 0),
                "overtime_hours": entry.get("overtime_hours", 0),
                "rate": rate,
            })
        elif cat == "utility":
            utility_bills.append({
                "utility_type": entry.get("utility_type", "Utility"),
                "units": units,
                "rate": rate,
                "fixed_charge": entry.get("fixed_charge", 0),
                "period": entry.get("period", "AI Period"),
            })
        elif cat == "overhead":
            overheads.append({
                "category": entry.get("category_name", "Overhead"),
                "amount": amount,
                "shared": entry.get("shared", False),
            })
        elif cat == "sales":
            sales.append({
                "customer": entry.get("customer", "AI Customer"),
                "units_sold": units,
                "price": rate,
                "sale_date": entry.get("sale_date", "2026-12-12"),
                "channel": entry.get("channel", "B2B"),
            })

    # Step 4: Compute P&L using Python (never LLM)
    units_produced = batch_details.get("units_produced") or sum(
        s.get("units_sold", 0) for s in sales
    ) or len(material_lots) * 100
    units_defective = payload.get("units_defective", 0)

    # Create a temporary batch for P&L computation
    temp_batch_id = f"TEMP-{batch_id}"
    pt.create_production_batch(
        temp_batch_id,
        batch_details.get("product") or "AI Product",
        units_produced,
        units_defective,
        batch_details.get("batch_date") or "2026-12-12",
        status="COSTED",
    )

    # Link material lots
    for lot in material_lots:
        try:
            pt.link_material_lot(temp_batch_id, lot["invoice_id"], lot["amount"])
        except ValueError:
            pass  # Invoice not in bank_ledger, skip

    # Add labour entries
    for lab in labour_entries:
        pt.add_labour_entry(temp_batch_id, lab["team"], lab["regular_hours"],
                           lab["overtime_hours"], lab["rate"])

    # Add utility bills
    for u in utility_bills:
        pt.add_utility_bill(temp_batch_id, u["utility_type"], u["units"],
                           u["rate"], u["fixed_charge"], u["period"])

    # Add overheads
    for o in overheads:
        pt.add_overhead(temp_batch_id, o["category"], o["amount"], o["shared"])

    # Add sales
    for s in sales:
        pt.add_sale(temp_batch_id, s["customer"], s["units_sold"], s["price"],
                   s["sale_date"], s["channel"])

    # Compute P&L
    pnl = pt.compute_pnl(temp_batch_id)

    # Step 5: Detect anomalies (damage control)
    all_entries = (
        [{"type": "material", "amount": l["amount"]} for l in material_lots] +
        [{"type": "labour", "amount": l.get("regular_hours", 0) * l.get("rate", 0),
          "regular_hours": l.get("regular_hours", 0), "overtime_hours": l.get("overtime_hours", 0)}
         for l in labour_entries] +
        [{"type": "utility", "amount": u.get("units", 0) * u.get("rate", 0) + u.get("fixed_charge", 0),
          "units": u.get("units", 0)} for u in utility_bills] +
        [{"type": "overhead", "amount": o.get("amount", 0)} for o in overheads]
    )
    anomalies = detect_anomalies(all_entries, {
        "net_profit": float(pnl.get("net_profit", 0)),
        "margin_percent": float(pnl.get("margin_percent", 0)),
    })

    # Step 6: Propose reinvestment options (PROPOSED only)
    reinvestment = propose_reinvestment(anomalies, {
        "net_profit": float(pnl.get("net_profit", 0)),
        "margin_percent": float(pnl.get("margin_percent", 0)),
    })

    return JSONResponse({
        "batch_id": batch_id,
        "temp_batch_id": temp_batch_id,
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
    # Production / P&L / reinvestment endpoints
    # Static routes must come before parameterized /api/pnl/{batch_id}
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
    Mount("/", app=StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend"),
]

app = Starlette(routes=routes)

if __name__ == "__main__":
    import uvicorn

    ensure_db_initialized()
    uvicorn.run(app, host="127.0.0.1", port=8000)
