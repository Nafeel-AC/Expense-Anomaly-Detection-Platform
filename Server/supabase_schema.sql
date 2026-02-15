-- ============================================
-- Expense Anomaly Detection Platform
-- Supabase Database Setup Script
-- ============================================
-- Run this in: Supabase Dashboard > SQL Editor
-- ============================================


-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- ============================================
-- 2. TRANSACTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS transactions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id     TEXT NOT NULL,
  employee_name   TEXT,
  department      TEXT NOT NULL,
  amount          FLOAT NOT NULL,
  vendor          TEXT NOT NULL,
  expense_type    TEXT NOT NULL,
  date            DATE NOT NULL,
  time            TEXT,
  payment_method  TEXT,
  location        TEXT,
  description     TEXT,
  anomaly_score   FLOAT DEFAULT 0.0,
  risk_level      TEXT DEFAULT 'Low' CHECK (risk_level IN ('Low', 'Medium', 'High')),
  explanation     JSONB DEFAULT '[]'::jsonb,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for fast filtering
CREATE INDEX idx_transactions_department   ON transactions(department);
CREATE INDEX idx_transactions_risk_level   ON transactions(risk_level);
CREATE INDEX idx_transactions_employee_id  ON transactions(employee_id);
CREATE INDEX idx_transactions_date         ON transactions(date);
CREATE INDEX idx_transactions_anomaly      ON transactions(anomaly_score);
CREATE INDEX idx_transactions_vendor       ON transactions(vendor);


-- ============================================
-- 3. REPORTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS reports (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transaction_id  UUID REFERENCES transactions(id) ON DELETE CASCADE,
  ai_report       TEXT,
  summary         TEXT,
  risk_assessment TEXT,
  flags           JSONB DEFAULT '[]'::jsonb,
  recommendation  TEXT,
  status          TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'escalated', 'resolved')),
  reviewed_by     TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reports_transaction ON reports(transaction_id);
CREATE INDEX idx_reports_status      ON reports(status);


-- ============================================
-- 4. EMPLOYEES TABLE (optional, for lookups)
-- ============================================
CREATE TABLE IF NOT EXISTS employees (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id     TEXT UNIQUE NOT NULL,
  name            TEXT NOT NULL,
  email           TEXT,
  department      TEXT,
  role            TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_employees_department ON employees(department);


-- ============================================
-- 5. SEED DATA — 50 sample transactions
-- ============================================
INSERT INTO transactions (employee_id, employee_name, department, amount, vendor, expense_type, date, time, payment_method, location, description, anomaly_score, risk_level, explanation)
VALUES
  ('EMP-0001', 'Sarah Johnson',    'Marketing',    4850.00,  'XYZ Consulting',    'Consulting',      '2025-02-10', '09:15', 'Corporate Card',  'Dubai',         'Consulting - XYZ Consulting',     0.82, 'High',   '["Amount is 4.2x the employee average", "Unusual vendor"]'),
  ('EMP-0002', 'Michael Chen',     'Engineering',  320.50,   'OfficeMax',         'Office Supplies', '2025-02-11', '10:30', 'Reimbursement',   'San Francisco', 'Office Supplies - OfficeMax',     0.12, 'Low',    '[]'),
  ('EMP-0003', 'Emily Rodriguez',  'Sales',        1250.00,  'TravelPro',         'Travel',          '2025-02-12', '14:22', 'Corporate Card',  'New York',      'Travel - TravelPro',             0.15, 'Low',    '[]'),
  ('EMP-0004', 'James Wilson',     'Finance',      89.99,    'FoodExpress',       'Meals',           '2025-02-12', '12:45', 'Petty Cash',      'London',        'Meals - FoodExpress',            0.08, 'Low',    '[]'),
  ('EMP-0005', 'Priya Patel',      'HR',           12500.00, 'MegaTravel',        'Travel',          '2025-02-13', '08:00', 'Wire Transfer',   'Singapore',     'Travel - MegaTravel',            0.91, 'High',   '["Amount is 6.1x the department average", "Weekend transaction"]'),
  ('EMP-0006', 'David Kim',        'Engineering',  499.00,   'CloudSoft',         'Software',        '2025-02-13', '11:15', 'Corporate Card',  'Tokyo',         'Software - CloudSoft',           0.20, 'Low',    '[]'),
  ('EMP-0007', 'Laura Martinez',   'Operations',   2100.00,  'PrimeParts',        'Equipment',       '2025-02-14', '15:30', 'Corporate Card',  'Berlin',        'Equipment - PrimeParts',         0.35, 'Low',    '[]'),
  ('EMP-0008', 'Robert Taylor',    'Sales',        8750.00,  'BrightIdeas',       'Advertising',     '2025-02-14', '09:45', 'Wire Transfer',   'Dubai',         'Advertising - BrightIdeas',      0.78, 'High',   '["Amount is 3.8x the employee average"]'),
  ('EMP-0009', 'Anna Schmidt',     'Marketing',    175.00,   'QuickServe',        'Meals',           '2025-02-15', '13:00', 'Petty Cash',      'Berlin',        'Meals - QuickServe',             0.10, 'Low',    '[]'),
  ('EMP-0010', 'Thomas Brown',     'Finance',      3200.00,  'SecureIT',          'Software',        '2025-02-15', '10:00', 'Corporate Card',  'London',        'Software - SecureIT',            0.55, 'Medium', '["Amount is 2.8x the department average"]'),
  ('EMP-0001', 'Sarah Johnson',    'Marketing',    450.00,   'PrintWorks',        'Advertising',     '2025-02-16', '16:20', 'Reimbursement',   'New York',      'Advertising - PrintWorks',       0.18, 'Low',    '[]'),
  ('EMP-0011', 'Jessica Lee',      'Engineering',  950.00,   'DataStream',        'Software',        '2025-02-16', '11:00', 'Corporate Card',  'San Francisco', 'Software - DataStream',          0.22, 'Low',    '[]'),
  ('EMP-0003', 'Emily Rodriguez',  'Sales',        6800.00,  'Acme Corp',         'Consulting',      '2025-02-17', '09:30', 'Wire Transfer',   'Sydney',        'Consulting - Acme Corp',         0.72, 'Medium', '["Amount is 3.1x the employee average"]'),
  ('EMP-0012', 'Daniel Garcia',    'HR',           280.00,   'TechSupply Co',     'Office Supplies', '2025-02-17', '14:15', 'Reimbursement',   'Mumbai',        'Office Supplies - TechSupply',   0.09, 'Low',    '[]'),
  ('EMP-0002', 'Michael Chen',     'Engineering',  1800.00,  'NetWorks Inc',      'Training',        '2025-02-18', '10:45', 'Corporate Card',  'Tokyo',         'Training - NetWorks Inc',        0.28, 'Low',    '[]'),
  ('EMP-0013', 'Maria Hernandez',  'Operations',   15200.00, 'GlobalTech',        'Equipment',       '2025-02-18', '08:30', 'Wire Transfer',   'Dubai',         'Equipment - GlobalTech',         0.88, 'High',   '["Amount is 5.5x the department average", "Rare vendor"]'),
  ('EMP-0014', 'Christopher Davis','Sales',        125.00,   'FoodExpress',       'Meals',           '2025-02-19', '12:30', 'Petty Cash',      'New York',      'Meals - FoodExpress',            0.07, 'Low',    '[]'),
  ('EMP-0015', 'Sophie Miller',    'Marketing',    3400.00,  'BrightIdeas',       'Advertising',     '2025-02-19', '15:00', 'Corporate Card',  'London',        'Advertising - BrightIdeas',      0.45, 'Low',    '[]'),
  ('EMP-0004', 'James Wilson',     'Finance',      7200.00,  'XYZ Consulting',    'Consulting',      '2025-02-20', '09:00', 'Wire Transfer',   'Singapore',     'Consulting - XYZ Consulting',    0.68, 'Medium', '["Amount is 2.9x the employee average"]'),
  ('EMP-0006', 'David Kim',        'Engineering',  22000.00, 'GreenEnergy',       'Equipment',       '2025-02-20', '11:30', 'Wire Transfer',   'Berlin',        'Equipment - GreenEnergy',        0.95, 'High',   '["Amount is 7.2x the employee average", "Amount is 5.1x the department average", "Rare vendor"]'),
  ('EMP-0007', 'Laura Martinez',   'Operations',   550.00,   'UrbanLogistics',    'Travel',          '2025-02-21', '14:00', 'Reimbursement',   'Mumbai',        'Travel - UrbanLogistics',        0.14, 'Low',    '[]'),
  ('EMP-0008', 'Robert Taylor',    'Sales',        199.00,   'OfficeMax',         'Office Supplies', '2025-02-21', '10:15', 'Petty Cash',      'San Francisco', 'Office Supplies - OfficeMax',    0.11, 'Low',    '[]'),
  ('EMP-0009', 'Anna Schmidt',     'Marketing',    2750.00,  'TravelPro',         'Travel',          '2025-02-22', '08:45', 'Corporate Card',  'Tokyo',         'Travel - TravelPro',             0.52, 'Medium', '["Weekend transaction"]'),
  ('EMP-0010', 'Thomas Brown',     'Finance',      410.00,   'QuickServe',        'Training',        '2025-02-22', '13:30', 'Reimbursement',   'London',        'Training - QuickServe',          0.16, 'Low',    '[]'),
  ('EMP-0005', 'Priya Patel',      'HR',           680.00,   'PrintWorks',        'Office Supplies', '2025-02-23', '09:00', 'Corporate Card',  'New York',      'Office Supplies - PrintWorks',   0.19, 'Low',    '[]'),
  ('EMP-0011', 'Jessica Lee',      'Engineering',  4500.00,  'CloudSoft',         'Software',        '2025-02-23', '11:45', 'Corporate Card',  'San Francisco', 'Software - CloudSoft',           0.62, 'Medium', '["Amount is 2.6x the department average"]'),
  ('EMP-0012', 'Daniel Garcia',    'HR',           9800.00,  'MegaTravel',        'Travel',          '2025-02-24', '07:30', 'Wire Transfer',   'Dubai',         'Travel - MegaTravel',            0.85, 'High',   '["Amount is 4.8x the employee average", "Amount is 3.9x the department average"]'),
  ('EMP-0014', 'Christopher Davis','Sales',        1350.00,  'DataStream',        'Software',        '2025-02-24', '10:00', 'Corporate Card',  'Sydney',        'Software - DataStream',          0.25, 'Low',    '[]'),
  ('EMP-0015', 'Sophie Miller',    'Marketing',    88.50,    'FoodExpress',       'Meals',           '2025-02-25', '12:15', 'Petty Cash',      'Berlin',        'Meals - FoodExpress',            0.06, 'Low',    '[]'),
  ('EMP-0013', 'Maria Hernandez',  'Operations',   1600.00,  'PrimeParts',        'Equipment',       '2025-02-25', '15:45', 'Reimbursement',   'Mumbai',        'Equipment - PrimeParts',         0.30, 'Low',    '[]');


-- ============================================
-- 6. SEED EMPLOYEES
-- ============================================
INSERT INTO employees (employee_id, name, email, department, role)
VALUES
  ('EMP-0001', 'Sarah Johnson',     'sarah.johnson@company.com',     'Marketing',    'Marketing Manager'),
  ('EMP-0002', 'Michael Chen',      'michael.chen@company.com',      'Engineering',  'Senior Engineer'),
  ('EMP-0003', 'Emily Rodriguez',   'emily.rodriguez@company.com',   'Sales',        'Sales Director'),
  ('EMP-0004', 'James Wilson',      'james.wilson@company.com',      'Finance',      'Financial Analyst'),
  ('EMP-0005', 'Priya Patel',       'priya.patel@company.com',       'HR',           'HR Specialist'),
  ('EMP-0006', 'David Kim',         'david.kim@company.com',         'Engineering',  'Tech Lead'),
  ('EMP-0007', 'Laura Martinez',    'laura.martinez@company.com',    'Operations',   'Operations Manager'),
  ('EMP-0008', 'Robert Taylor',     'robert.taylor@company.com',     'Sales',        'Account Executive'),
  ('EMP-0009', 'Anna Schmidt',      'anna.schmidt@company.com',      'Marketing',    'Content Strategist'),
  ('EMP-0010', 'Thomas Brown',      'thomas.brown@company.com',      'Finance',      'Finance Manager'),
  ('EMP-0011', 'Jessica Lee',       'jessica.lee@company.com',       'Engineering',  'Software Engineer'),
  ('EMP-0012', 'Daniel Garcia',     'daniel.garcia@company.com',     'HR',           'HR Manager'),
  ('EMP-0013', 'Maria Hernandez',   'maria.hernandez@company.com',   'Operations',   'Logistics Lead'),
  ('EMP-0014', 'Christopher Davis', 'christopher.davis@company.com', 'Sales',        'Sales Representative'),
  ('EMP-0015', 'Sophie Miller',     'sophie.miller@company.com',     'Marketing',    'Brand Manager');


-- ============================================
-- 7. USEFUL VIEWS
-- ============================================

-- View: High-risk transactions
CREATE OR REPLACE VIEW high_risk_transactions AS
SELECT
  t.id,
  t.employee_name,
  t.department,
  t.amount,
  t.vendor,
  t.expense_type,
  t.date,
  t.anomaly_score,
  t.risk_level,
  t.explanation
FROM transactions t
WHERE t.risk_level = 'High'
ORDER BY t.anomaly_score DESC;


-- View: Department summary
CREATE OR REPLACE VIEW department_summary AS
SELECT
  department,
  COUNT(*)                                          AS total_transactions,
  ROUND(SUM(amount)::numeric, 2)                    AS total_spending,
  ROUND(AVG(amount)::numeric, 2)                    AS avg_amount,
  COUNT(*) FILTER (WHERE risk_level = 'High')       AS high_risk_count,
  COUNT(*) FILTER (WHERE risk_level = 'Medium')     AS medium_risk_count,
  ROUND(AVG(anomaly_score)::numeric, 3)             AS avg_anomaly_score
FROM transactions
GROUP BY department
ORDER BY total_spending DESC;


-- View: Daily expense totals
CREATE OR REPLACE VIEW daily_expenses AS
SELECT
  date,
  COUNT(*)                                          AS transaction_count,
  ROUND(SUM(amount)::numeric, 2)                    AS total_amount,
  COUNT(*) FILTER (WHERE risk_level IN ('Medium','High')) AS anomaly_count
FROM transactions
GROUP BY date
ORDER BY date;


-- ============================================
-- 8. ROW LEVEL SECURITY (optional)
-- ============================================
-- Enable RLS on tables
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports      ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees    ENABLE ROW LEVEL SECURITY;

-- Allow public read access (adjust for your auth setup)
CREATE POLICY "Allow public read transactions"
  ON transactions FOR SELECT
  USING (true);

CREATE POLICY "Allow public read reports"
  ON reports FOR SELECT
  USING (true);

CREATE POLICY "Allow public read employees"
  ON employees FOR SELECT
  USING (true);

-- Allow authenticated inserts
CREATE POLICY "Allow authenticated insert transactions"
  ON transactions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow authenticated insert reports"
  ON reports FOR INSERT
  WITH CHECK (true);


-- ============================================
-- DONE! Your database is ready.
-- ============================================
