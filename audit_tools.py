import os
import uuid
from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP

import pandas as pd

from db import get_connection, execute_query, fetch_all, fetch_one, commit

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


def make_batch_id():
    """Create a sortable, human-readable batch id for one audit run."""
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    return f"LL-{stamp}-{uuid.uuid4().hex[:4].upper()}"


def save_findings(results, batch_id=None):
    """Persist one audit snapshot for the read-only chat tools.

    This only stores results that the audit already computed. It does not
    change any audit decision, reason, or status.
    """
    batch_id = batch_id or make_batch_id()
    created_at = datetime.now().isoformat(timespec="microseconds")

    with get_connection() as conn:
        for r in results:
            execute_query(
                conn,
                """
                INSERT OR REPLACE INTO audit_findings
                    (batch_id, invoice_id, vendor, claimed_total, expected_total,
                     status, reasons, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    batch_id,
                    r["invoice_id"],
                    r["vendor"],
                    float(r["claimed_total"]),
                    float(r["expected_total"]),
                    r["status"],
                    r["reasons"],
                    created_at,
                ),
            )
        commit(conn)
    return batch_id


def run_audit(csv_path="data/invoices.csv", batch_id=None):
    df = pd.read_csv(csv_path)

    with get_connection() as conn:
        cur = conn.cursor()

        results = []
        for _, row in df.iterrows():
            inv_id = row["invoice_id"]
            vendor = row["vendor_name"]
            claimed = float(row["claimed_total"])

            # 1. Deterministic math check
            expected = round(float(row["qty"]) * float(row["unit_price"]) * (1 + float(row["gst_rate"])), 2)
            math_ok = abs(claimed - expected) < 0.01

            # 2. Duplicate check in bank_ledger
            cur.execute("SELECT paid_date FROM bank_ledger WHERE invoice_id = ?", (inv_id,))
            dup = cur.fetchone()

            # 3. Cross-run Memory check
            cur.execute("SELECT past_flags, last_issue FROM vendor_memory WHERE vendor_name = ?", (vendor,))
            mem = cur.fetchone()

            reasons = []
            if dup:
                reasons.append(f"Duplicate (already paid on {dup[0]})")
            if not math_ok:
                reasons.append(f"Math error (expected ₹{expected}, billed ₹{claimed})")
            if claimed > 10000:
                reasons.append("Over ₹10,000 policy limit")
            if mem:
                reasons.append(f"Repeat offender ({mem[0]} past flags: {mem[1]})")

            status = "FLAGGED" if reasons else "READY_FOR_APPROVAL"
            results.append({
                "invoice_id": inv_id,
                "vendor": vendor,
                "claimed_total": claimed,
                "expected_total": expected,
                "status": status,
                "reasons": "; ".join(reasons) if reasons else "All checks passed",
            })

    # Store the snapshot for the chat tools. Audit logic above is unchanged.
    save_findings(results, batch_id or make_batch_id())
    return results


def release_payout(invoice_id, vendor, amount, paid_date="2026-12-12"):
    """Irreversible action: only run after Human Tool Approval."""
    with get_connection() as conn:
        execute_query(
            conn,
            "INSERT OR REPLACE INTO bank_ledger VALUES (?, ?, ?, ?)",
            (invoice_id, vendor, float(amount), paid_date),
        )
        commit(conn)
    return f"Payout of ₹{amount} released for {invoice_id} ({vendor})."


if __name__ == "__main__":
    for r in run_audit():
        print(f"{r['invoice_id']} | {r['vendor']} | {r['status']} | {r['reasons']}")
