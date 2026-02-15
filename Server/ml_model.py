import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler, LabelEncoder


class AnomalyDetector:
    """Anomaly detection engine using Isolation Forest."""

    def __init__(self, contamination=0.12):
        self.model = IsolationForest(
            contamination=contamination,
            random_state=42,
            n_estimators=200,
            max_samples="auto",
        )
        self.scaler = StandardScaler()
        self.label_encoders = {}

    def _engineer_features(self, transactions):
        """Create features from transaction data."""
        df = pd.DataFrame(transactions)

        # Encode categorical features
        categorical_cols = ["department", "expense_type", "vendor", "payment_method", "location"]
        for col in categorical_cols:
            le = LabelEncoder()
            df[f"{col}_encoded"] = le.fit_transform(df[col])
            self.label_encoders[col] = le

        # Date features
        df["date_dt"] = pd.to_datetime(df["date"])
        df["day_of_week"] = df["date_dt"].dt.dayofweek
        df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)
        df["day_of_month"] = df["date_dt"].dt.day

        # Amount features
        df["log_amount"] = np.log1p(df["amount"])

        # Employee average deviation
        emp_avg = df.groupby("employee_id")["amount"].transform("mean")
        df["amount_vs_emp_avg"] = df["amount"] / emp_avg

        # Department average deviation
        dept_avg = df.groupby("department")["amount"].transform("mean")
        df["amount_vs_dept_avg"] = df["amount"] / dept_avg

        # Vendor frequency (rare vendor = more suspicious)
        vendor_freq = df.groupby("vendor")["vendor"].transform("count")
        df["vendor_frequency"] = vendor_freq

        # Expense type average deviation
        type_avg = df.groupby("expense_type")["amount"].transform("mean")
        df["amount_vs_type_avg"] = df["amount"] / type_avg

        feature_cols = [
            "amount", "log_amount", "department_encoded", "expense_type_encoded",
            "vendor_encoded", "payment_method_encoded", "location_encoded",
            "day_of_week", "is_weekend", "day_of_month",
            "amount_vs_emp_avg", "amount_vs_dept_avg",
            "vendor_frequency", "amount_vs_type_avg",
        ]

        return df, df[feature_cols].values

    def _generate_explanation(self, row):
        """Generate human-readable explanations for anomaly flags."""
        explanations = []

        if row.get("amount_vs_emp_avg", 1) > 2.5:
            explanations.append(
                f"Amount is {row['amount_vs_emp_avg']:.1f}x the employee's average spending"
            )
        if row.get("amount_vs_dept_avg", 1) > 2.5:
            explanations.append(
                f"Amount is {row['amount_vs_dept_avg']:.1f}x the department average"
            )
        if row.get("amount_vs_type_avg", 1) > 2.5:
            explanations.append(
                f"Amount is {row['amount_vs_type_avg']:.1f}x the average for this expense type"
            )
        if row.get("is_weekend", 0) == 1:
            explanations.append("Transaction occurred on a weekend")
        if row.get("vendor_frequency", 10) <= 2:
            explanations.append("Vendor has very few transactions (possibly unusual vendor)")

        if not explanations and row.get("anomaly_score", 0) > 0.5:
            explanations.append("Unusual combination of transaction attributes detected")

        return explanations

    def fit_predict(self, transactions):
        """Fit the model and predict anomalies."""
        df, features = self._engineer_features(transactions)

        # Scale features
        features_scaled = self.scaler.fit_transform(features)

        # Fit and predict
        predictions = self.model.fit_predict(features_scaled)
        scores = self.model.decision_function(features_scaled)

        # Normalize scores to 0-1 range (higher = more anomalous)
        scores_normalized = 1 - (scores - scores.min()) / (scores.max() - scores.min())

        # Assign scores and risk levels
        for i, t in enumerate(transactions):
            score = float(scores_normalized[i])
            t["anomaly_score"] = round(score, 3)

            if score >= 0.75:
                t["risk_level"] = "High"
            elif score >= 0.5:
                t["risk_level"] = "Medium"
            else:
                t["risk_level"] = "Low"

            # Generate explanations for flagged transactions
            row_data = {
                "amount_vs_emp_avg": float(df.iloc[i].get("amount_vs_emp_avg", 1)),
                "amount_vs_dept_avg": float(df.iloc[i].get("amount_vs_dept_avg", 1)),
                "amount_vs_type_avg": float(df.iloc[i].get("amount_vs_type_avg", 1)),
                "is_weekend": int(df.iloc[i].get("is_weekend", 0)),
                "vendor_frequency": int(df.iloc[i].get("vendor_frequency", 10)),
                "anomaly_score": score,
            }
            t["explanation"] = self._generate_explanation(row_data)

        return transactions
