from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn

from sample_data import generate_transactions, get_summary_stats
from ml_model import AnomalyDetector

app = FastAPI(title="Expense Anomaly Detection API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize ML model and data
detector = AnomalyDetector()
transactions = generate_transactions()
transactions = detector.fit_predict(transactions)


class TransactionFilter(BaseModel):
    department: Optional[str] = None
    risk_level: Optional[str] = None
    employee_id: Optional[str] = None
    vendor: Optional[str] = None


@app.get("/")
def root():
    return {"message": "Expense Anomaly Detection API", "version": "1.0.0"}


@app.get("/api/transactions")
def get_transactions(
    department: Optional[str] = None,
    risk_level: Optional[str] = None,
    employee_id: Optional[str] = None,
    vendor: Optional[str] = None,
    limit: int = 100,
    offset: int = 0,
):
    filtered = transactions.copy()

    if department:
        filtered = [t for t in filtered if t["department"] == department]
    if risk_level:
        filtered = [t for t in filtered if t["risk_level"] == risk_level]
    if employee_id:
        filtered = [t for t in filtered if t["employee_id"] == employee_id]
    if vendor:
        filtered = [t for t in filtered if t["vendor"] == vendor]

    total = len(filtered)
    filtered = filtered[offset : offset + limit]

    return {"transactions": filtered, "total": total, "limit": limit, "offset": offset}


@app.get("/api/transactions/{transaction_id}")
def get_transaction(transaction_id: str):
    for t in transactions:
        if t["id"] == transaction_id:
            return t
    raise HTTPException(status_code=404, detail="Transaction not found")


@app.get("/api/summary")
def get_summary():
    return get_summary_stats(transactions)


@app.get("/api/anomalies")
def get_anomalies(min_score: float = 0.6):
    anomalies = [t for t in transactions if t["anomaly_score"] >= min_score]
    anomalies.sort(key=lambda x: x["anomaly_score"], reverse=True)
    return {
        "anomalies": anomalies,
        "total": len(anomalies),
        "high_risk": len([a for a in anomalies if a["risk_level"] == "High"]),
        "medium_risk": len([a for a in anomalies if a["risk_level"] == "Medium"]),
    }


@app.get("/api/departments")
def get_departments():
    deps = {}
    for t in transactions:
        dep = t["department"]
        if dep not in deps:
            deps[dep] = {"name": dep, "total_amount": 0, "count": 0, "anomalies": 0}
        deps[dep]["total_amount"] += t["amount"]
        deps[dep]["count"] += 1
        if t["risk_level"] in ["Medium", "High"]:
            deps[dep]["anomalies"] += 1
    return list(deps.values())


@app.get("/api/risk-distribution")
def get_risk_distribution():
    dist = {"Low": 0, "Medium": 0, "High": 0}
    for t in transactions:
        dist[t["risk_level"]] = dist.get(t["risk_level"], 0) + 1
    return dist


@app.get("/api/daily-expenses")
def get_daily_expenses():
    daily = {}
    for t in transactions:
        date = t["date"]
        if date not in daily:
            daily[date] = {"date": date, "total": 0, "count": 0, "anomalies": 0}
        daily[date]["total"] += t["amount"]
        daily[date]["count"] += 1
        if t["risk_level"] in ["Medium", "High"]:
            daily[date]["anomalies"] += 1

    result = sorted(daily.values(), key=lambda x: x["date"])
    return result


@app.get("/api/category-breakdown")
def get_category_breakdown():
    cats = {}
    for t in transactions:
        cat = t["expense_type"]
        if cat not in cats:
            cats[cat] = {"name": cat, "total": 0, "count": 0}
        cats[cat]["total"] += t["amount"]
        cats[cat]["count"] += 1

    result = sorted(cats.values(), key=lambda x: x["total"], reverse=True)
    return result


@app.get("/api/report/{transaction_id}")
def generate_report(transaction_id: str):
    transaction = None
    for t in transactions:
        if t["id"] == transaction_id:
            transaction = t
            break

    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")

    risk = transaction["risk_level"]
    score = transaction["anomaly_score"]
    explanation = transaction.get("explanation", [])

    report = {
        "transaction_id": transaction_id,
        "summary": f"Transaction by {transaction['employee_id']} in {transaction['department']} "
        f"for ${transaction['amount']:,.2f} to {transaction['vendor']}.",
        "risk_assessment": f"Risk Level: {risk} (Score: {score:.2f})",
        "flags": explanation,
        "recommendation": (
            "Immediate investigation required. Escalate to compliance team."
            if risk == "High"
            else (
                "Review recommended. Flag for next audit cycle."
                if risk == "Medium"
                else "No action required. Transaction appears normal."
            )
        ),
        "transaction": transaction,
    }
    return report


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
