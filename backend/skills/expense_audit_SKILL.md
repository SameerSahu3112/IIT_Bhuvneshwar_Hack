# Expense Audit Skill

## Rules
1. Verify every invoice's math in Python: expected = qty * unit_price * (1 + gst_rate).
2. Check `bank_ledger` in SQLite for duplicate `invoice_id` entries.
3. Check `vendor_memory` in SQLite for past vendor flags.
4. Clean bills <= ₹10,000 are marked READY_FOR_APPROVAL.
5. Any duplicate, math mismatch, or bill > ₹10,000 is FLAGGED.
6. NEVER release payouts or freeze a vendor without Human Tool Approval.