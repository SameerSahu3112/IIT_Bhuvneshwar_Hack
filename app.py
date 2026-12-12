import os
import pandas as pd
import streamlit as st
from dotenv import load_dotenv
from google import genai
from audit_tools import run_audit, release_payout

load_dotenv()
st.set_page_config(page_title="LedgerLens AI Agent", layout="wide")
st.title("LedgerLens — Autonomous Invoice & Fraud Audit Agent")

with open("skills/expense_audit_SKILL.md", "r", encoding="utf-8") as f:
    skill_rules = f.read()

uploaded = st.file_uploader("Upload vendor bills (CSV)", type=["csv"])
if st.button("Run Agent Audit", type="primary"):
    csv_path = "data/invoices.csv"
    if uploaded:
        csv_path = "data/uploaded_invoices.csv"
        with open(csv_path, "wb") as f:
            f.write(uploaded.getbuffer())

    results = run_audit(csv_path)
    st.session_state["audit_results"] = results

    clean = [r for r in results if r["status"] == "READY_FOR_APPROVAL"]
    flagged = [r for r in results if r["status"] == "FLAGGED"]
    saved = sum(r["claimed_total"] for r in flagged)

    prompt = (
        f"Follow these rules:\n{skill_rules}\n\n"
        f"Audit Results:\n{results}\n\n"
        f"Write a crisp, <2-minute CFO Audit Brief: total bills, clean payout total (₹), "
        f"flagged bills with exact reasons, and ₹{saved} prevented from risky payout."
    )

    api_key = os.getenv("GEMINI_API_KEY")
    if api_key and api_key != "your_free_key_here":
        client = genai.Client(api_key=api_key)
        resp = client.models.generate_content(model="gemini-2.5-flash", contents=prompt)
        st.session_state["brief"] = resp.text
    else:
        st.session_state["brief"] = (
            f"**CFO Audit Brief:** Checked {len(results)} bills. "
            f"{len(clean)} clean (₹{sum(r['claimed_total'] for r in clean):,.0f}), "
            f"{len(flagged)} flagged (₹{saved:,.0f} held for review)."
        )

if "audit_results" in st.session_state:
    st.subheader("2-Minute CFO Audit Brief")
    st.info(st.session_state["brief"])

    df_res = pd.DataFrame(st.session_state["audit_results"])
    st.dataframe(df_res, use_container_width=True)

    clean_bills = [r for r in st.session_state["audit_results"] if r["status"] == "READY_FOR_APPROVAL"]
    if clean_bills:
        st.warning("Tool Approval Gate: Agent paused before releasing irreversible payouts.")
        col1, col2 = st.columns(2)
        if col1.button("Approve & Release Safe Payouts"):
            for b in clean_bills:
                msg = release_payout(b["invoice_id"], b["vendor"], b["claimed_total"])
                st.success(msg)
        if col2.button("Reject / Hold All"):
            st.error("Payouts held by human reviewer. Nothing was written to bank_ledger.db.")