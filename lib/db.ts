import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'payroll.db');
const db = new Database(dbPath);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    designation TEXT,
    department TEXT,
    joining_date TEXT,
    bank_name TEXT,
    account_number TEXT,
    ifsc_code TEXT,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS salary_structures (
    employee_id INTEGER PRIMARY KEY,
    basic_salary REAL DEFAULT 0,
    hra REAL DEFAULT 0,
    special_allowance REAL DEFAULT 0,
    other_allowances REAL DEFAULT 0,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER,
    month INTEGER,
    year INTEGER,
    present_days INTEGER,
    total_working_days INTEGER,
    UNIQUE(employee_id, month, year),
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS payroll (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER,
    month INTEGER,
    year INTEGER,
    gross_salary REAL,
    epf_employee REAL,
    epf_employer REAL,
    esi_employee REAL,
    esi_employer REAL,
    professional_tax REAL,
    tds REAL,
    bonus REAL DEFAULT 0,
    deductions REAL DEFAULT 0,
    net_pay REAL,
    status TEXT DEFAULT 'draft',
    processed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(employee_id, month, year),
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
  );
`);

export default db;
