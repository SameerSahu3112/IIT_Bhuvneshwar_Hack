"""Production costing, P&L, feedback analysis and investment ranking.

All money computation uses Decimal (never float) per project rules.
The LLM never calculates anything; it only explains numbers returned here.
"""

import os
import uuid
from collections import Counter
from datetime import date, datetime
from decimal import Decimal, ROUND_HALF_UP

from db import get_connection, execute_query, fetch_all, fetch_one, commit

# Overtime multiplier config (default documented here). Change only in code,
# never silently, and show the chosen value on every P&L report.
OVERTIME_MULTIPLIER = Decimal("1.5")

# Default shared-overhead allocation rule. Alternatives: "machine_hours",
# "labour_hours". The chosen rule is shown on every P&L report.
OVERHEAD_ALLOCATION_RULE = "units_produced"

TWOPLACES = Decimal("0.01")


def _dec(value):
    """Convert any numeric value to Decimal, safely."""
    if value is None:
        return Decimal("0")
    return Decimal(str(value))


def _money(value):
    """Quantize a Decimal to 2 decimal places (paise)."""
    return Decimal(str(value)).quantize(TWOPLACES, rounding=ROUND_HALF_UP)


def _inr(value):
    """Format a Decimal as INR with Indian digit grouping."""
    try:
        number = abs(_dec(value))
    except Exception:
        return "₹0"
    whole = int(number)
    paise = int(round((number - whole) * 100))
    digits = str(whole)
    if len(digits) > 3:
        tail = digits[-3:]
        head = digits[:-3]
        parts = []
        while len(head) > 2:
            parts.insert(0, head[-2:])
            head = head[:-2]
        if head:
            parts.insert(0, head)
        digits = ",".join(parts) + "," + tail
    text = f"₹{digits}"
    if paise:
        text += f".{paise:02d}"
    return text


def _new_id(prefix):
    return f"{prefix}-{uuid.uuid4().hex[:8].upper()}"


# ---------------------------------------------------------------------------
# Create / link operations
# ---------------------------------------------------------------------------

def create_production_batch(batch_id, product, units_produced, units_defective,
                            batch_date, status="COSTED"):
    """Insert a production batch. Returns the batch id."""
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT OR REPLACE INTO production_batches
                (batch_id, product, units_produced, units_defective, batch_date, status)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (batch_id, product, int(units_produced), int(units_defective),
             batch_date, status),
        )
        commit(conn)
    return batch_id


def link_material_lot(production_batch_id, invoice_id, amount):
    """Link an approved/paid invoice to a production batch as material cost.

    Only invoices already present in bank_ledger (settled/paid) may be
    linked. Returns the lot id or raises ValueError if the invoice is not
    approved/paid.
    """
    with get_connection() as conn:
        cur = conn.cursor()
        # Guard: only approved/paid invoices can be material cost.
        row = cur.execute(
            "SELECT invoice_id FROM bank_ledger WHERE invoice_id = ?",
            (invoice_id,),
        ).fetchone()
        if not row:
            raise ValueError(
                f"Invoice {invoice_id} is not approved/paid in bank_ledger. "
                "Only approved invoices can be linked as material cost."
            )
        lot_id = _new_id("LOT")
        cur.execute(
            """
            INSERT OR REPLACE INTO material_lots
                (lot_id, production_batch_id, invoice_id, amount)
            VALUES (?, ?, ?, ?)
            """,
            (lot_id, production_batch_id, invoice_id, float(_dec(amount))),
        )
        commit(conn)
    return lot_id


def add_labour_entry(production_batch_id, team, regular_hours, overtime_hours,
                     rate):
    """Add a labour entry for a batch."""
    entry_id = _new_id("LAB")
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT OR REPLACE INTO labour_entries
                (entry_id, production_batch_id, team, regular_hours,
                 overtime_hours, rate)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (entry_id, production_batch_id, team, float(_dec(regular_hours)),
             float(_dec(overtime_hours)), float(_dec(rate))),
        )
        commit(conn)
    return entry_id


def add_utility_bill(production_batch_id, utility_type, units, rate,
                     fixed_charge, period):
    """Add a utility bill for a batch."""
    bill_id = _new_id("UTL")
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT OR REPLACE INTO utility_bills
                (bill_id, production_batch_id, utility_type, units, rate,
                 fixed_charge, period)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (bill_id, production_batch_id, utility_type, float(_dec(units)),
             float(_dec(rate)), float(_dec(fixed_charge)), period),
        )
        commit(conn)
    return bill_id


def add_overhead(production_batch_id, category, amount, shared=False):
    """Add an overhead entry for a batch."""
    overhead_id = _new_id("OH")
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT OR REPLACE INTO overheads
                (overhead_id, production_batch_id, category, amount, shared)
            VALUES (?, ?, ?, ?, ?)
            """,
            (overhead_id, production_batch_id, category, float(_dec(amount)),
             1 if shared else 0),
        )
        commit(conn)
    return overhead_id


def add_sale(production_batch_id, customer, units_sold, price, sale_date,
             channel):
    """Add a sale for a batch."""
    sale_id = _new_id("S")
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT OR REPLACE INTO sales
                (sale_id, production_batch_id, customer, units_sold, price,
                 sale_date, channel)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (sale_id, production_batch_id, customer, int(units_sold),
             float(_dec(price)), sale_date, channel),
        )
        commit(conn)
    return sale_id


def add_customer_feedback(sale_id, rating, text, theme):
    """Add customer feedback for a sale."""
    feedback_id = _new_id("FB")
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT OR REPLACE INTO customer_feedback
                (feedback_id, sale_id, rating, text, theme)
            VALUES (?, ?, ?, ?, ?)
            """,
            (feedback_id, sale_id, int(rating), text, theme),
        )
        commit(conn)
    return feedback_id


def create_investment_proposal(option, estimated_cost, expected_impact,
                               status="PROPOSED"):
    """Create an investment proposal (PROPOSED status only)."""
    proposal_id = _new_id("INV")
    created_at = datetime.now().isoformat(timespec="seconds")
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO investment_proposals
                (proposal_id, option, estimated_cost, expected_impact,
                 status, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (proposal_id, option, float(_dec(estimated_cost)), expected_impact,
             status, created_at),
        )
        commit(conn)
    return {
        "proposal_id": proposal_id,
        "option": option,
        "estimated_cost": str(_money(estimated_cost)),
        "expected_impact": expected_impact,
        "status": status,
        "created_at": created_at,
    }


# ---------------------------------------------------------------------------
# Cost computation (all Decimal)
# ---------------------------------------------------------------------------

def _get_batch(cur, batch_id):
    row = cur.execute(
        "SELECT * FROM production_batches WHERE batch_id = ?", (batch_id,)
    ).fetchone()
    if not row:
        return None
    # Handle both dict (psycopg2 RealDictCursor) and tuple (sqlite3) rows
    if isinstance(row, dict):
        return row
    columns = [desc[0] for desc in cur.description]
    return dict(zip(columns, row))


def _material_cost(cur, batch_id):
    """Sum of approved invoice amounts linked via material_lots."""
    rows = cur.execute(
        "SELECT amount FROM material_lots WHERE production_batch_id = ?",
        (batch_id,),
    ).fetchall()
    return sum((_dec(r[0]) for r in rows), Decimal("0"))


def _labour_cost(cur, batch_id, overtime_multiplier):
    """Regular hours × rate + OT hours × rate × multiplier."""
    rows = cur.execute(
        """
        SELECT regular_hours, overtime_hours, rate
        FROM labour_entries WHERE production_batch_id = ?
        """,
        (batch_id,),
    ).fetchall()
    total = Decimal("0")
    for reg_h, ot_h, rate in rows:
        reg_h = _dec(reg_h)
        ot_h = _dec(ot_h)
        rate = _dec(rate)
        total += reg_h * rate + ot_h * rate * overtime_multiplier
    return total


def _utility_cost(cur, batch_id):
    """Units × rate + fixed_charge per utility bill."""
    rows = cur.execute(
        "SELECT units, rate, fixed_charge FROM utility_bills WHERE production_batch_id = ?",
        (batch_id,),
    ).fetchall()
    return sum(
        (_dec(u) * _dec(r) + _dec(fc) for u, r, fc in rows), Decimal("0")
    )


def _overhead_cost(cur, batch_id, shared_only=False):
    """Sum of overhead amounts (optionally shared only)."""
    if shared_only:
        rows = cur.execute(
            "SELECT amount FROM overheads WHERE production_batch_id = ? AND shared = 1",
            (batch_id,),
        ).fetchall()
    else:
        rows = cur.execute(
            "SELECT amount FROM overheads WHERE production_batch_id = ?",
            (batch_id,),
        ).fetchall()
    return sum((_dec(r[0]) for r in rows), Decimal("0"))


def _total_overhead_all_batches(cur):
    """Total shared overhead across all batches (for allocation)."""
    rows = cur.execute(
        "SELECT amount FROM overheads WHERE shared = 1"
    ).fetchall()
    return sum((_dec(r[0]) for r in rows), Decimal("0"))


def _units_produced_all_batches(cur):
    rows = cur.execute(
        "SELECT units_produced FROM production_batches"
    ).fetchall()
    return sum((_dec(r[0]) for r in rows), Decimal("0"))


def _revenue(cur, batch_id):
    """Sum of units_sold × price across the batch's sales."""
    rows = cur.execute(
        "SELECT units_sold, price FROM sales WHERE production_batch_id = ?",
        (batch_id,),
    ).fetchall()
    return sum(
        (_dec(u) * _dec(p) for u, p in rows), Decimal("0")
    )


# ---------------------------------------------------------------------------
# P&L
# ---------------------------------------------------------------------------

def compute_pnl(batch_id):
    """Full cost breakdown and profit/loss for one batch.

    All figures are Decimal-derived and returned as strings for JSON safety.
    Includes inputs used, allocation rule and batch ID for traceability.
    """
    with get_connection() as conn:
        conn.row_factory = None  # use plain tuples for speed
        cur = conn.cursor()

        batch = _get_batch(cur, batch_id)
        if not batch:
            return {"found": False, "batch_id": batch_id,
                    "message": "Production batch not found."}

        units_produced = int(batch["units_produced"])
        units_defective = int(batch["units_defective"])
        good_units = units_produced - units_defective

        material_cost = _material_cost(cur, batch_id)
        labour_cost = _labour_cost(cur, batch_id, OVERTIME_MULTIPLIER)
        utility_cost = _utility_cost(cur, batch_id)
        overhead_cost = _overhead_cost(cur, batch_id, shared_only=False)

        total_cost = material_cost + labour_cost + utility_cost + overhead_cost
        cost_per_good_unit = (
            total_cost / Decimal(str(good_units)) if good_units > 0
            else Decimal("0")
        )

        revenue = _revenue(cur, batch_id)
        gross_profit = revenue - material_cost
        net_profit = revenue - total_cost  # negative = loss, never clamped
        margin_pct = (
            net_profit / revenue * Decimal("100") if revenue > 0
            else Decimal("0")
        )

        # Loss flag
        is_loss = net_profit < 0

    result = {
        "found": True,
        "batch_id": batch_id,
        "product": batch["product"],
        "batch_date": batch["batch_date"],
        "status": batch["status"],
        "units_produced": units_produced,
        "units_defective": units_defective,
        "good_units": good_units,
        "overtime_multiplier": str(OVERTIME_MULTIPLIER),
        "overhead_allocation_rule": OVERHEAD_ALLOCATION_RULE,
        # Costs
        "material_cost": str(_money(material_cost)),
        "labour_cost": str(_money(labour_cost)),
        "utility_cost": str(_money(utility_cost)),
        "overhead_cost": str(_money(overhead_cost)),
        "total_cost": str(_money(total_cost)),
        "cost_per_good_unit": str(_money(cost_per_good_unit)),
        # Revenue & profit
        "revenue": str(_money(revenue)),
        "gross_profit": str(_money(gross_profit)),
        "net_profit": str(_money(net_profit)),
        "is_loss": is_loss,
        "margin_percent": str(_money(margin_pct)),
        # Inputs for traceability
        "inputs": {
            "material_cost": str(_money(material_cost)),
            "labour_cost": str(_money(labour_cost)),
            "utility_cost": str(_money(utility_cost)),
            "overhead_cost": str(_money(overhead_cost)),
            "revenue": str(_money(revenue)),
        },
    }
    return result


def get_pnl_summary():
    """All batches; profit by product, customer and channel."""
    with get_connection() as conn:
        cur = conn.cursor()

        batches = cur.execute(
            "SELECT * FROM production_batches ORDER BY batch_id"
        ).fetchall()

    summary = []
    for batch in batches:
        batch_id = batch["batch_id"]
        pnl = compute_pnl(batch_id)
        if not pnl["found"]:
            continue
        summary.append({
            "batch_id": batch_id,
            "product": pnl["product"],
            "revenue": pnl["revenue"],
            "total_cost": pnl["total_cost"],
            "net_profit": pnl["net_profit"],
            "margin_percent": pnl["margin_percent"],
            "is_loss": pnl["is_loss"],
            "good_units": pnl["good_units"],
        })
    return {"batches": summary, "count": len(summary)}


# ---------------------------------------------------------------------------
# Feedback analysis (theme counts computed in Python; LLM only explains)
# ---------------------------------------------------------------------------

def analyze_feedback():
    """Count feedback themes in Python. Returns theme counts and ratings."""
    with get_connection() as conn:
        cur = conn.cursor()

        feedback = cur.execute(
            "SELECT rating, text, theme FROM customer_feedback"
        ).fetchall()

    total = len(feedback)
    theme_counts = Counter()
    rating_sum = 0
    for row in feedback:
        theme_counts[row["theme"]] += 1
        rating_sum += int(row["rating"])

    avg_rating = (rating_sum / total) if total > 0 else Decimal("0")
    themes = [
        {"theme": theme, "count": count, "share_percent": str(_money(count / total * 100)) if total > 0 else "0"}
        for theme, count in theme_counts.most_common()
    ]

    return {
        "tool": "analyze_feedback",
        "total_feedback": total,
        "average_rating": str(_money(avg_rating)),
        "themes": themes,
        "dominant_theme": themes[0]["theme"] if themes else None,
    }


# ---------------------------------------------------------------------------
# Investment option ranking (Python ranks; LLM explains)
# ---------------------------------------------------------------------------

def rank_investment_options():
    """Rank reinvestment options by theme share, cost and expected impact.

    Returns proposals ranked deterministically for the same input.
    """
    with get_connection() as conn:
        cur = conn.cursor()

        proposals = cur.execute(
            "SELECT * FROM investment_proposals WHERE status = 'PROPOSED'"
        ).fetchall()

        feedback = cur.execute(
            "SELECT theme FROM customer_feedback"
        ).fetchall()

    total_feedback = len(feedback)
    theme_counts = Counter(row["theme"] for row in feedback)

    # Map option keywords to themes for scoring.
    theme_keywords = {
        "quality": ["quality", "defect", "inconsistent"],
        "packaging": ["packaging", "damage", "pack"],
        "logistics": ["delivery", "late", "shipping", "logistics"],
        "supplier": ["supplier", "material", "raw"],
        "maintenance": ["maintenance", "machine", "equipment"],
    }

    ranked = []
    for prop in proposals:
        option_lower = prop["option"].lower()
        impact_lower = prop["expected_impact"].lower()
        combined = option_lower + " " + impact_lower

        # Theme share score: how much of feedback maps to this option's theme.
        theme_score = 0
        matched_theme = None
        for theme, keywords in theme_keywords.items():
            if any(k in combined for k in keywords):
                theme_score = theme_counts.get(theme, 0)
                matched_theme = theme
                break

        share = (
            Decimal(str(theme_score)) / Decimal(str(total_feedback)) * Decimal("100")
            if total_feedback > 0
            else Decimal("0")
        )
        cost = _dec(prop["estimated_cost"])

        # Rank score: higher theme share = higher rank; lower cost = slight boost.
        # Deterministic formula: score = share * 1000 - cost / 100
        score = share * Decimal("1000") - cost / Decimal("100")

        ranked.append({
            "proposal_id": prop["proposal_id"],
            "option": prop["option"],
            "estimated_cost": str(_money(cost)),
            "expected_impact": prop["expected_impact"],
            "status": prop["status"],
            "matched_theme": matched_theme,
            "theme_share_percent": str(_money(share)),
            "rank_score": str(_money(score)),
        })

    ranked.sort(key=lambda x: _dec(x["rank_score"]), reverse=True)
    for idx, item in enumerate(ranked, start=1):
        item["rank"] = idx

    return {
        "tool": "rank_investment_options",
        "options": ranked,
        "count": len(ranked),
        "disclaimer": "Decision aid only. Not a guaranteed return.",
    }


if __name__ == "__main__":
    import json
    for bid in ["PB-2026-001", "PB-2026-002", "PB-2026-003"]:
        print(json.dumps(compute_pnl(bid), indent=2, ensure_ascii=False))
        print("-" * 60)
    print(json.dumps(get_pnl_summary(), indent=2, ensure_ascii=False))
    print("-" * 60)
    print(json.dumps(analyze_feedback(), indent=2, ensure_ascii=False))
    print("-" * 60)
    print(json.dumps(rank_investment_options(), indent=2, ensure_ascii=False))
