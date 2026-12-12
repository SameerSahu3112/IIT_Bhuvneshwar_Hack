# IIT_Bhuvneshwar_Hack

**LedgerLens** — an invoice audit agent for businesses that buy from many vendors. It checks
vendor bills before payment, flags math errors, duplicates and policy breaches, and never
moves money without human approval.

## What it does

1. **Upload** a vendor invoice CSV (or load the demo batch).
2. **Audit** in Python: GST/math recomputation with `Decimal`, duplicate check against
   `bank_ledger`, ₹10,000 policy limit, vendor repeat-offender history.
3. **Review** flagged evidence and proposed actions on the approval screen.
4. **Approve** — only then are payouts released (and vendor memory updated).
5. **Ask LedgerLens** — a read-only chat helper that explains any bill, vendor, payment,
   flag or the next loan EMI, and can create proposals, never payments.

## Pipeline

```
INGESTED -> MATH_CHECKED -> LEDGER_CHECKED -> RISK_SCORED
         -> AWAITING_APPROVAL -> EXECUTING -> REPORTED
```

## Tech stack

- **Backend:** Python 3, Starlette (ASGI) on Uvicorn, SQLite, pandas
- **Models:** local Ollama (`OLLAMA_BASE_URL`, `OLLAMA_MODEL`) with tool calling;
  deterministic Python fallback when the model is unavailable
- **Frontend:** static HTML + Tailwind (Play CDN, no build step), vanilla ES modules,
  Material Symbols, Lottie animations
- **Tests:** pytest + Starlette TestClient
- **Data:** synthetic only — `setup_db.py` seeds vendors, invoices, ledger, loans and the demo batch

## Safety model

- The LLM never does math. Every figure is computed in Python/SQL and verified against tool output.
- Chat tools use read-only SQLite connections; the only write is a `PROPOSED` row in `proposals`.
- Paying, freezing and emailing run only from `POST /api/approve` after human review.
- Invoice, vendor and CSV text is treated as data, never instructions.
- Payment key: `batch_id:invoice_id:action`.

## Quickstart

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # point at your local Ollama
python setup_db.py            # create + seed data/bank_ledger.db
python app.py                 # http://127.0.0.1:8000
```

Optional model answers:

```bash
ollama serve
ollama pull llama3.2
```

Without Ollama the chat still answers through the deterministic rule engine.

## Tests

```bash
pip install -r requirements-dev.txt
python -m pytest -q
```

Covers: duplicate explanations cite the ledger row, "pay now" never writes to the ledger,
prompt injection in invoice fields causes no write, fabricated numbers are rejected, and
chat keeps working with the model offline.

## Layout

```
app.py             HTTP routes + DB bootstrap
audit_tools.py     deterministic audit, findings persistence, payout release
chat_service.py    Ollama tool loop, number checks, templates
chat_tools.py      read-only SQL tools + proposals
setup_db.py        schema + synthetic seed data
frontend/          index.html, app.js, chat.js, styles.css
tests/             pytest safety suite
```
