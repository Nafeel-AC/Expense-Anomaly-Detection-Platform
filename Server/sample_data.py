import random
import uuid
from datetime import datetime, timedelta

random.seed(42)

DEPARTMENTS = ["Marketing", "Engineering", "Sales", "Finance", "HR", "Operations"]
EXPENSE_TYPES = ["Travel", "Office Supplies", "Software", "Consulting", "Meals", "Equipment", "Training", "Advertising"]
VENDORS = [
    "Acme Corp", "GlobalTech", "OfficeMax", "TravelPro", "CloudSoft",
    "DataStream", "QuickServe", "PrimeParts", "NetWorks Inc", "BrightIdeas",
    "XYZ Consulting", "MegaTravel", "TechSupply Co", "FoodExpress",
    "PrintWorks", "SecureIT", "GreenEnergy", "UrbanLogistics"
]
EMPLOYEES = [f"EMP-{str(i).zfill(4)}" for i in range(1, 51)]
PAYMENT_METHODS = ["Corporate Card", "Reimbursement", "Wire Transfer", "Petty Cash"]
LOCATIONS = ["New York", "London", "Dubai", "Singapore", "San Francisco", "Tokyo", "Berlin", "Sydney", "Mumbai", "Toronto"]

EMPLOYEE_NAMES = {
    "EMP-0001": "Sarah Johnson", "EMP-0002": "Michael Chen", "EMP-0003": "Emily Rodriguez",
    "EMP-0004": "James Wilson", "EMP-0005": "Priya Patel", "EMP-0006": "David Kim",
    "EMP-0007": "Laura Martinez", "EMP-0008": "Robert Taylor", "EMP-0009": "Anna Schmidt",
    "EMP-0010": "Thomas Brown", "EMP-0011": "Jessica Lee", "EMP-0012": "Daniel Garcia",
    "EMP-0013": "Maria Hernandez", "EMP-0014": "Christopher Davis", "EMP-0015": "Sophie Miller",
    "EMP-0016": "Andrew Thompson", "EMP-0017": "Rachel White", "EMP-0018": "Kevin Anderson",
    "EMP-0019": "Olivia Moore", "EMP-0020": "Brian Jackson",
}


def generate_transactions(n=300):
    """Generate sample transaction data with some intentional anomalies."""
    transactions = []
    base_date = datetime(2025, 2, 1)

    for i in range(n):
        emp_id = random.choice(EMPLOYEES)
        dept = random.choice(DEPARTMENTS)
        expense_type = random.choice(EXPENSE_TYPES)
        vendor = random.choice(VENDORS)
        payment = random.choice(PAYMENT_METHODS)
        location = random.choice(LOCATIONS)
        date = base_date + timedelta(days=random.randint(0, 45))

        # Normal transaction amounts by type
        amount_ranges = {
            "Travel": (200, 3000),
            "Office Supplies": (20, 500),
            "Software": (50, 2000),
            "Consulting": (500, 5000),
            "Meals": (15, 200),
            "Equipment": (100, 3000),
            "Training": (200, 2500),
            "Advertising": (300, 5000),
        }

        low, high = amount_ranges.get(expense_type, (50, 2000))
        amount = round(random.uniform(low, high), 2)

        # Inject anomalies (~10% of transactions)
        is_anomaly = random.random() < 0.10
        if is_anomaly:
            anomaly_type = random.choice(["high_amount", "unusual_vendor", "weekend", "duplicate_pattern"])
            if anomaly_type == "high_amount":
                amount = round(amount * random.uniform(3, 8), 2)
            elif anomaly_type == "weekend":
                # Force weekend date
                while date.weekday() < 5:
                    date += timedelta(days=1)
                amount = round(amount * random.uniform(1.5, 3), 2)
            elif anomaly_type == "duplicate_pattern":
                amount = round(amount * random.uniform(2, 4), 2)

        transaction = {
            "id": str(uuid.uuid4()),
            "employee_id": emp_id,
            "employee_name": EMPLOYEE_NAMES.get(emp_id, f"Employee {emp_id}"),
            "department": dept,
            "amount": amount,
            "vendor": vendor,
            "expense_type": expense_type,
            "date": date.strftime("%Y-%m-%d"),
            "time": f"{random.randint(8, 18):02d}:{random.randint(0, 59):02d}",
            "payment_method": payment,
            "location": location,
            "description": f"{expense_type} - {vendor}",
            "anomaly_score": 0.0,
            "risk_level": "Low",
            "explanation": [],
        }
        transactions.append(transaction)

    # Sort by date descending
    transactions.sort(key=lambda x: x["date"], reverse=True)
    return transactions


def get_summary_stats(transactions):
    """Calculate summary statistics for transactions."""
    total_amount = sum(t["amount"] for t in transactions)
    avg_amount = total_amount / len(transactions) if transactions else 0
    high_risk = len([t for t in transactions if t["risk_level"] == "High"])
    medium_risk = len([t for t in transactions if t["risk_level"] == "Medium"])
    low_risk = len([t for t in transactions if t["risk_level"] == "Low"])

    # Monthly trend
    monthly = {}
    for t in transactions:
        month = t["date"][:7]
        if month not in monthly:
            monthly[month] = {"month": month, "total": 0, "count": 0, "anomalies": 0}
        monthly[month]["total"] += t["amount"]
        monthly[month]["count"] += 1
        if t["risk_level"] in ["Medium", "High"]:
            monthly[month]["anomalies"] += 1

    # Top vendors
    vendor_totals = {}
    for t in transactions:
        v = t["vendor"]
        if v not in vendor_totals:
            vendor_totals[v] = 0
        vendor_totals[v] += t["amount"]
    top_vendors = sorted(vendor_totals.items(), key=lambda x: x[1], reverse=True)[:10]

    return {
        "total_transactions": len(transactions),
        "total_amount": round(total_amount, 2),
        "average_amount": round(avg_amount, 2),
        "high_risk_count": high_risk,
        "medium_risk_count": medium_risk,
        "low_risk_count": low_risk,
        "anomaly_rate": round((high_risk + medium_risk) / len(transactions) * 100, 1) if transactions else 0,
        "monthly_trend": sorted(monthly.values(), key=lambda x: x["month"]),
        "top_vendors": [{"vendor": v, "total": round(t, 2)} for v, t in top_vendors],
    }
