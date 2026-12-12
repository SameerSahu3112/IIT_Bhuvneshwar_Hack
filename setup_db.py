import os
import sqlite3

DB_PATH = os.getenv("LEDGERLENS_DB", "data/bank_ledger.db")

# The demo batch lives in frontend/app.js (DEMO_BATCH_21). It is mirrored here
# as synthetic rows so the read-only chat can explain the batch that is on
# screen even before the user uploads a CSV. Keep the two in sync.
DEMO_BATCH_ID = "LL-2026-084"
DEMO_FINDING_CREATED_AT = "2026-12-12T00:00:00.000000"
DEMO_CLEAN = "All checks passed"
DEMO_FINDINGS = [
    ("INV-2041", "Sharma Traders", 18400.0, 18400.0, "FLAGGED",
     "Duplicate (already paid on 2026-12-06); Repeat offender (2 past flags)"),
    ("INV-2048", "Kaveri Cloud Services", 13800.0, 11800.0, "FLAGGED",
     "Math error (expected ₹11,800.00, billed ₹13,800.00)"),
    ("INV-2052", "Narmada Office Supplies", 12400.0, 12400.0, "FLAGGED",
     "Over ₹10,000 policy limit"),
    ("INV-2039", "BluePeak Telecom", 4200.0, 4200.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2040", "Vayu Courier Express", 3150.0, 3150.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2042", "Deccan Paper Mill", 2950.0, 2950.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2043", "Surya Stationery", 2360.0, 2360.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2044", "Indus Facility Care", 3540.0, 3540.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2045", "Lotus Print Studio", 2360.0, 2360.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2046", "Metro Pantry Foods", 1900.0, 1900.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2047", "Aravalli Hardware", 2596.0, 2596.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2049", "Kaveri Cloud Services", 2360.0, 2360.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2050", "Zenith Broadband", 2000.0, 2000.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2051", "Ganga Packaging", 2124.0, 2124.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2053", "Vayu Courier Express", 1770.0, 1770.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2054", "BluePeak Telecom", 1770.0, 1770.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2055", "Apex Cables", 2360.0, 2360.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2056", "Narmada Office Supplies", 1770.0, 1770.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2057", "Surya Stationery", 1699.0, 1699.2, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2058", "Indus Facility Care", 1652.0, 1652.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
    ("INV-2059", "Metro Pantry Foods", 1439.0, 1439.0, "READY_FOR_APPROVAL", DEMO_CLEAN),
]


def init_db(db_path=DB_PATH):
    """Create the LedgerLens tables and seed synthetic demo data.

    Safe to run repeatedly: all seed writes use INSERT OR REPLACE.
    """
    parent = os.path.dirname(db_path)
    if parent:
        os.makedirs(parent, exist_ok=True)

    conn = sqlite3.connect(db_path)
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

    # Latest audit snapshot used by the read-only chat tools.
    cur.execute("""
    CREATE TABLE IF NOT EXISTS audit_findings (
        batch_id TEXT NOT NULL,
        invoice_id TEXT NOT NULL,
        vendor TEXT,
        claimed_total REAL,
        expected_total REAL,
        status TEXT,
        reasons TEXT,
        created_at TEXT NOT NULL,
        PRIMARY KEY (batch_id, invoice_id)
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS loans (
        loan_id TEXT PRIMARY KEY,
        lender TEXT,
        emi_amount REAL,
        due_day INTEGER,
        outstanding REAL
    )
    """)

    # Chat may create PROPOSAL rows only. It never writes to bank_ledger.
    cur.execute("""
    CREATE TABLE IF NOT EXISTS proposals (
        proposal_id TEXT PRIMARY KEY,
        invoice_id TEXT NOT NULL,
        vendor TEXT,
        amount REAL,
        status TEXT NOT NULL DEFAULT 'PROPOSED',
        created_at TEXT NOT NULL
    )
    """)

    cur.executemany(
        "INSERT OR REPLACE INTO bank_ledger VALUES (?, ?, ?, ?)",
        [
            # Existing settled payouts
            ("INV-100", "PrintHub", 11800.0, "2026-11-28"),
            ("INV-102", "CloudHost", 4720.0, "2026-12-08"),
            # Demo-batch duplicate: INV-2041 was already paid on 6 Dec.
            ("INV-2041", "Sharma Traders", 18400.0, "2026-12-06"),
            # Synthetic earlier bills so vendor-history / price-drift questions
            # have real rows to compare against.
            ("INV-090", "PrintHub", 9800.0, "2026-10-15"),
            ("INV-095", "PrintHub", 11500.0, "2026-11-10"),
            ("INV-080", "FastLogistics", 6200.0, "2026-10-20"),
            ("INV-085", "FastLogistics", 7100.0, "2026-11-05"),
            ("INV-070", "PaperWorks", 4400.0, "2026-10-12"),
            ("INV-060", "CloudHost", 3540.0, "2026-10-01"),
            ("INV-050", "AlphaTech", 16000.0, "2026-09-15"),
        ],
    )

    cur.executemany(
        "INSERT OR REPLACE INTO vendor_memory VALUES (?, ?, ?)",
        [
            ("FastLogistics", 2, "Repeated GST overcharge in Nov 2026"),
            ("Sharma Traders", 2, "Duplicate invoice INV-2041 (₹18,400) · 12 Dec 2026"),
            ("Kaveri Cloud Services", 1, "GST math overcharge (+₹2,000) · 12 Dec 2026"),
            ("BluePeak Telecom", 0, "No issues recorded"),
        ],
    )

    cur.executemany(
        "INSERT OR REPLACE INTO loans VALUES (?, ?, ?, ?, ?)",
        [
            ("LOAN-001", "HDFC Bank Business Loan", 18500.0, 5, 240000.0),
            ("LOAN-002", "ICICI Equipment Loan", 12750.0, 20, 105000.0),
        ],
    )

    # Snapshot for the demo batch shown by the frontend on first load.
    cur.executemany(
        """
        INSERT OR REPLACE INTO audit_findings
            (batch_id, invoice_id, vendor, claimed_total, expected_total,
             status, reasons, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [(DEMO_BATCH_ID, *row, DEMO_FINDING_CREATED_AT) for row in DEMO_FINDINGS],
    )

    conn.commit()
    conn.close()
    return db_path


init_db()

if __name__ == "__main__":
    print(f"Created {DB_PATH} successfully!")
