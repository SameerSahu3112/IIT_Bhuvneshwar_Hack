"""AI Agent for Production Costing & P&L.

The AI agent does NOT do math. It only:
1. Categorizes uploaded documents (material/labour/utility/overhead/sales)
2. Extracts batch details (product name, units, dates) from document text
3. Flags anomalies for human review
4. Proposes reinvestment options

All money computation is done in Python (production_tools.py) - never by the LLM.
"""

import os
import re
import json
import uuid
from datetime import datetime
from decimal import Decimal
from collections import Counter

DB_PATH = os.getenv("LEDGERLENS_DB", "data/bank_ledger.db")

# Keywords for auto-categorization (deterministic, not LLM)
CATEGORY_KEYWORDS = {
    "material": [
        "invoice", "bill", "supply", "raw", "material", "paper", "fabric",
        "steel", "plastic", "wood", "glass", "chemical", "ingredient",
        "vendor", "supplier", "purchase", "procurement", "sku", "part",
    ],
    "labour": [
        "labour", "labor", "wages", "salary", "payroll", "worker", "employee",
        "staff", "overtime", "shift", "contract", "manpower", "hr", "human resource",
    ],
    "utility": [
        "electricity", "power", "water", "gas", "fuel", "diesel", "petrol",
        "utility", "energy", "consumption", "meter", "tariff", "heating",
        "cooling", "lighting",
    ],
    "overhead": [
        "rent", "maintenance", "transport", "packaging", "insurance",
        "tax", "license", "permit", "office", "repair", "service charge",
        "miscellaneous", "admin", "administrative",
    ],
    "sales": [
        "sales", "revenue", "customer", "client", "order", "purchase order",
        "po", "delivery", "shipment", "invoice to", "sold", "selling",
        "receipt", "payment received",
    ],
}


def categorize_document(text: str) -> dict:
    """Auto-categorize a document based on its text content.

    Returns the most likely category and confidence score.
    Purely keyword-based - no LLM, no math.
    """
    text_lower = (text or "").lower()
    scores = {}

    for category, keywords in CATEGORY_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        if score > 0:
            scores[category] = score

    if not scores:
        return {
            "category": "overhead",
            "confidence": 0.0,
            "reason": "No matching keywords found, defaulting to overhead",
        }

    best_category = max(scores, key=scores.get)
    total_matches = sum(scores.values())
    confidence = scores[best_category] / total_matches

    return {
        "category": best_category,
        "confidence": round(confidence, 2),
        "reason": f"Matched {scores[best_category]} keyword(s) for {best_category}",
    }


def extract_batch_details(text: str, existing_data: dict = None) -> dict:
    """Extract batch details from document text.

    Looks for product names, quantities, dates, batch numbers.
    Returns extracted info - does NOT compute any money figures.
    """
    text_lower = (text or "").lower()
    existing_data = existing_data or {}

    # Extract potential product names (look for common product indicators)
    product_patterns = [
        r"(?:product|item|sku|part|model)\s*[:=]\s*([^\n,;]+)",
        r"(?:manufactur|produc|make)\s+([a-z0-9\s\-]+?)(?:\s|,|\.|$)",
    ]

    extracted_product = None
    for pattern in product_patterns:
        match = re.search(pattern, text_lower)
        if match:
            candidate = match.group(1).strip().title()
            if len(candidate) > 2 and len(candidate) < 50:
                extracted_product = candidate
                break

    # Extract quantity indicators
    qty_patterns = [
        r"(?:qty|quantity|units|pcs|pieces)\s*[:=]\s*(\d+)",
        r"(\d+)\s*(?:units|pcs|pieces|units produced)",
    ]

    extracted_qty = None
    for pattern in qty_patterns:
        match = re.search(pattern, text_lower)
        if match:
            extracted_qty = int(match.group(1))
            break

    # Extract batch number
    batch_match = re.search(
        r"(?:batch|lot)\s*(?:no|number|#)?\s*[:=]?\s*([a-z0-9\-]+)",
        text_lower,
    )
    extracted_batch = batch_match.group(1).upper() if batch_match else None

    # Extract date
    date_match = re.search(
        r"(\d{4}[-/]\d{2}[-/]\d{2})", text
    )
    extracted_date = date_match.group(1) if date_match else None

    return {
        "product": extracted_product or existing_data.get("product"),
        "units_produced": extracted_qty or existing_data.get("units_produced"),
        "batch_id": extracted_batch or existing_data.get("batch_id"),
        "batch_date": extracted_date or existing_data.get("batch_date"),
        "confidence": 0.7 if extracted_product else 0.3,
    }


def detect_anomalies(entries: list, pnl_data: dict = None) -> list:
    """Detect anomalies in production entries for damage control.

    Returns list of anomaly flags with evidence - purely rule-based.
    LLM only explains these flags; it does not create them.
    """
    anomalies = []

    for entry in entries:
        entry_type = entry.get("type", "").lower()
        amount = entry.get("amount", 0)
        units = entry.get("units", 0)

        # Round-number anomaly (possible estimate)
        if amount > 1000 and amount == int(amount):
            anomalies.append({
                "type": "round_number",
                "category": entry_type,
                "flag": f"Round-number {entry_type} amount (possible estimate)",
                "evidence": f"Amount: ₹{amount:,.0f}",
                "severity": "medium",
                "action": "Verify with actual meter reading or invoice",
            })

        # High utility consumption
        if entry_type == "utility" and units > 500:
            anomalies.append({
                "type": "high_consumption",
                "category": entry_type,
                "flag": "High utility consumption vs norm",
                "evidence": f"{units} units consumed",
                "severity": "high",
                "action": "Check for meter fault or wastage",
            })

        # Overtime exceeding regular hours
        if entry_type == "labour":
            ot = entry.get("overtime_hours", 0)
            reg = entry.get("regular_hours", 0)
            if ot > reg and reg > 0:
                anomalies.append({
                    "type": "overtime_anomaly",
                    "category": entry_type,
                    "flag": "Overtime hours exceed regular hours",
                    "evidence": f"Regular: {reg}h, Overtime: {ot}h",
                    "severity": "medium",
                    "action": "Review shift scheduling",
                })

    # Loss detection from P&L
    if pnl_data and pnl_data.get("net_profit", 0) < 0:
        anomalies.append({
            "type": "loss_detected",
            "category": "pnl",
            "flag": "Batch operating at a loss",
            "evidence": f"Net profit: ₹{pnl_data['net_profit']:,.2f}",
            "severity": "critical",
            "action": "Review pricing, material costs, or production efficiency",
        })

    # Low margin warning
    if pnl_data and pnl_data.get("margin_percent", 100) < 10:
        anomalies.append({
            "type": "low_margin",
            "category": "pnl",
            "flag": "Low profit margin",
            "evidence": f"Margin: {pnl_data['margin_percent']:.1f}%",
            "severity": "high",
            "action": "Consider price increase or cost reduction",
        })

    return anomalies


def propose_reinvestment(anomalies: list, pnl_data: dict = None) -> list:
    """Propose reinvestment options based on anomalies.

    Python ranks options; LLM only explains them.
    """
    options = []

    theme_counts = Counter()
    for a in anomalies:
        if a["type"] == "round_number":
            theme_counts["metering"] += 1
        elif a["type"] == "high_consumption":
            theme_counts["energy_efficiency"] += 1
        elif a["type"] == "overtime_anomaly":
            theme_counts["labour_efficiency"] += 1
        elif a["type"] == "loss_detected":
            theme_counts["profitability"] += 1
        elif a["type"] == "low_margin":
            theme_counts["profitability"] += 1

    # Map themes to investment options
    option_map = {
        "energy_efficiency": {
            "option": "Energy-efficient equipment upgrade",
            "estimated_cost": 50000,
            "expected_impact": "Reduce utility costs by ~30%",
        },
        "metering": {
            "option": "Smart metering system",
            "estimated_cost": 25000,
            "expected_impact": "Accurate utility billing, eliminate estimate errors",
        },
        "labour_efficiency": {
            "option": "Workforce management system",
            "estimated_cost": 40000,
            "expected_impact": "Optimize overtime, improve productivity",
        },
        "profitability": {
            "option": "Cost analysis & pricing review",
            "estimated_cost": 15000,
            "expected_impact": "Identify loss-making products, adjust pricing",
        },
    }

    for theme, count in theme_counts.most_common():
        if theme in option_map:
            opt = option_map[theme].copy()
            opt["theme"] = theme
            opt["theme_count"] = count
            opt["status"] = "PROPOSED"
            options.append(opt)

    return options


if __name__ == "__main__":
    # Test categorization
    print(categorize_document("Electricity bill for December 2026 - 500 units"))
    print(categorize_document("Labour wages for assembly team - 40 regular + 10 OT hours"))
    print(categorize_document("Raw material purchase invoice - Paper and ink"))

    # Test batch extraction
    print(extract_batch_details("Product: Eco Notebooks, Qty: 1000 units, Batch: PB-2026-001"))

    # Test anomaly detection
    entries = [
        {"type": "utility", "amount": 5000, "units": 500},
        {"type": "labour", "amount": 8000, "regular_hours": 40, "overtime_hours": 50},
    ]
    print(detect_anomalies(entries, {"net_profit": -5000, "margin_percent": -5.0}))
    print(propose_reinvestment(detect_anomalies(entries, {"net_profit": -5000, "margin_percent": -5.0})))