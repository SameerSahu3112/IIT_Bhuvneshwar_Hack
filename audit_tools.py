import sqlite3
import pandas as pd

DB_PATH = "data/bank_ledger.db"


def run_audit(csv_path="data/invoices.csv"):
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