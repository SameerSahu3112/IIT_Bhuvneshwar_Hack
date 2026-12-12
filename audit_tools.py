import os
import sqlite3
import uuid
from datetime import datetime

import pandas as pd

DB_PATH = os.getenv("LEDGERLENS_DB", "data/bank_ledger.db")


def make_batch_id():
    """Create a sortable, human-readable batch id for one audit run."""
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    return f"LL-{stamp}-{uuid.uuid4().hex[:4].upper()}"


def save_findings(results, batch_id, db_path=None):
    """Persist one audit snapshot for the read-only chat tools.

    This only stores results that the audit already computed. It does not
    change any audit decision, reason, or status.
    """
    batch_id = batch_id or make_batch_id()
    created_at = datetime.now().isoformat(timespec="microseconds")
    conn = sqlite3.connect(db_path or DB_PATH)
    cur = conn.cursor()
    cur.executemany(
        """
        INSERT OR REPLACE INTO audit_findings
            (batch_id, invoice_id, vendor, claimed_total, expected_total,
             status, reasons, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [
            (
                batch_id,
                r["invoice_id"],
                r["vendor"],
                r["claimed_total"],
                r["expected_total"],
                r["status"],
                r["reasons"],
                created_at,
            )
            for r in results
        ],
    )
    conn.commit()
    conn.close()
    return batch_id


def run_audit(csv_path="data/invoices.csv", batch_id=None):
    df = pd.read_csv(csv_path)
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    results = []
    for _, row in df.iterrows():
        inv_id = row["invoice_id"]
        vendor = row["vendor_name"]
        claimed = float(row["claimed_total"])

        # 1. Deterministic math check
        expected = round(row["qty"] * row["unit_price"] * (1 + row["gst_rate"]), 2)
        math_ok = abs(claimed - expected) < 0.01

        # 2. Duplicate check in SQLite bank_ledger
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

    conn.close()

    # Store the snapshot for the chat tools. Audit logic above is unchanged.
    save_findings(results, batch_id or make_batch_id())
    return results


def release_payout(invoice_id, vendor, amount, paid_date="2026-12-12"):
    """Irreversible action: only run after Human Tool Approval."""
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute(
        "INSERT OR REPLACE INTO bank_ledger VALUES (?, ?, ?, ?)",
        (invoice_id, vendor, amount, paid_date),
    )
    conn.commit()
    conn.close()
    return f"Payout of ₹{amount} released for {invoice_id} ({vendor})."


if __name__ == "__main__":
    for r in run_audit():
        print(f"{r['invoice_id']} | {r['vendor']} | {r['status']} | {r['reasons']}")
