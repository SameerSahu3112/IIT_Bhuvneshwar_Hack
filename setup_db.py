import os
import sqlite3

os.makedirs("data", exist_ok=True)
conn = sqlite3.connect("data/bank_ledger.db")
cur = conn.cursor()

cur.execute("""
CREATE TABLE IF NOT EXISTS bank_ledger (
    invoice_id TEXT PRIMARY KEY,
    vendor_name TEXT,
    amount_paid REAL,
    paid_date TEXT
)
""")

cur.execute("""
CREATE TABLE IF NOT EXISTS vendor_memory (
    vendor_name TEXT PRIMARY KEY,
    past_flags INTEGER,
    last_issue TEXT
)
""")

cur.executemany(
    "INSERT OR REPLACE INTO bank_ledger VALUES (?, ?, ?, ?)",
    [
        ("INV-100", "PrintHub", 11800.0, "2026-11-28"),
        ("INV-102", "CloudHost", 4720.0, "2026-12-08"),
    ],
)

cur.executemany(
    "INSERT OR REPLACE INTO vendor_memory VALUES (?, ?, ?)",
    [
        ("FastLogistics", 2, "Repeated GST overcharge in Nov 2026"),
    ],
)

conn.commit()
conn.close()
print("Created data/bank_ledger.db successfully!")