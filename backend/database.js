
const { DatabaseSync } = require("node:sqlite");
const path = require("path");

const dbPath = path.join(__dirname, "daycare.db");
const db = new DatabaseSync(dbPath);

db.exec("PRAGMA foreign_keys = ON;");

// Parent Accounts
db.exec(`
    CREATE TABLE IF NOT EXISTS parents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
`);

// Admin Accounts
db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
`);

// Children Records
db.exec(`
    CREATE TABLE IF NOT EXISTS children (
        child_id TEXT PRIMARY KEY,
        child_name TEXT NOT NULL,
        date_of_birth TEXT NOT NULL,
        gender TEXT NOT NULL,
        classroom TEXT NOT NULL,
        guardian_name TEXT NOT NULL,
        parent_email TEXT NOT NULL,
        parent_id INTEGER,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (parent_id) REFERENCES parents(id) ON DELETE SET NULL
    );
`);

// Add new family detail columns safely
const childColumns = [
    ["mother_name", "TEXT DEFAULT ''"],
    ["mother_phone", "TEXT DEFAULT ''"],
    ["mother_nic", "TEXT DEFAULT ''"],
    ["father_name", "TEXT DEFAULT ''"],
    ["father_phone", "TEXT DEFAULT ''"],
    ["father_nic", "TEXT DEFAULT ''"],
    ["address", "TEXT DEFAULT ''"]
];

const existingColumns = db.prepare(
    "PRAGMA table_info(children)"
).all().map(column => column.name);

for (const [columnName, columnType] of childColumns) {
    if (!existingColumns.includes(columnName)) {
        db.exec(`
            ALTER TABLE children
            ADD COLUMN ${columnName} ${columnType}
        `);
    }
}

db.exec(`
    CREATE INDEX IF NOT EXISTS idx_children_parent_email
    ON children(parent_email);
`);

// Staff Records
db.exec(`
    CREATE TABLE IF NOT EXISTS staff (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        position TEXT NOT NULL,
        phone TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
`);

// Add Staff columns safely
const staffColumns = [
    ["employee_number", "TEXT DEFAULT ''"],
    ["nic", "TEXT DEFAULT ''"],
    ["address", "TEXT DEFAULT ''"],
    ["employee_id", "TEXT DEFAULT ''"],
    ["work_start_date", "TEXT DEFAULT ''"],
    ["employment_status", "TEXT DEFAULT 'Active'"]
];

const existingStaffColumns = db.prepare(
    "PRAGMA table_info(staff)"
).all().map(column => column.name);

for (const [columnName, columnType] of staffColumns) {
    if (!existingStaffColumns.includes(columnName)) {
        db.exec(`
            ALTER TABLE staff
            ADD COLUMN ${columnName} ${columnType}
        `);
    }
}

db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_staff_employee_id
    ON staff(employee_id)
    WHERE employee_id IS NOT NULL AND employee_id != '';
`);

// Staff Schedules
db.exec(`
    CREATE TABLE IF NOT EXISTS schedules (
        id TEXT PRIMARY KEY,
        staff_name TEXT NOT NULL,
        classroom TEXT NOT NULL,
        schedule TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
`);

// Add Schedule columns safely
const scheduleColumns = [
    ["staff_id", "TEXT DEFAULT ''"],
    ["schedule_date", "TEXT DEFAULT ''"],
    ["start_time", "TEXT DEFAULT ''"],
    ["end_time", "TEXT DEFAULT ''"]
];

const existingScheduleColumns = db.prepare(
    "PRAGMA table_info(schedules)"
).all().map(column => column.name);

for (const [columnName, columnType] of scheduleColumns) {
    if (!existingScheduleColumns.includes(columnName)) {
        db.exec(`
            ALTER TABLE schedules
            ADD COLUMN ${columnName} ${columnType}
        `);
    }
}

// Attendance Records
db.exec(`
    CREATE TABLE IF NOT EXISTS attendance (
        id TEXT PRIMARY KEY,
        child_id TEXT NOT NULL,
        child_name TEXT NOT NULL,
        status TEXT NOT NULL,
        marked_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
`);

// Pickup Requests
db.exec(`
    CREATE TABLE IF NOT EXISTS pickup_requests (
        id TEXT PRIMARY KEY,
        child_name TEXT NOT NULL,
        guardian_name TEXT NOT NULL,
        relationship TEXT NOT NULL,
        phone TEXT NOT NULL,
        nic TEXT NOT NULL,
        pickup_date TEXT NOT NULL,
        pickup_time TEXT NOT NULL,
        notes TEXT DEFAULT '',
        status TEXT DEFAULT 'Pending',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
`);

// Authorized Guardians
db.exec(`
    CREATE TABLE IF NOT EXISTS guardians (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        relationship TEXT NOT NULL,
        phone TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
`);

// Daily Activities
db.exec(`
    CREATE TABLE IF NOT EXISTS daily_activities (
        id TEXT PRIMARY KEY,
        child_id TEXT NOT NULL,
        activity_type TEXT NOT NULL,
        description TEXT NOT NULL,
        photo TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
`);

// Teacher Salary Payments
db.exec(`
    CREATE TABLE IF NOT EXISTS teacher_payments (
        id TEXT PRIMARY KEY,
        staff_id TEXT,
        employee_id TEXT NOT NULL,
        teacher_name TEXT NOT NULL,
        salary_amount REAL NOT NULL,
        payment_month TEXT NOT NULL,
        payment_date TEXT,
        status TEXT NOT NULL DEFAULT 'Pending',
        notes TEXT DEFAULT '',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE SET NULL,
        UNIQUE(employee_id, payment_month)
    );
`);

// Parent Daycare Fee Payments
db.exec(`
    CREATE TABLE IF NOT EXISTS parent_payments (
        id TEXT PRIMARY KEY,
        child_id TEXT,
        child_name TEXT NOT NULL,
        parent_id INTEGER,
        parent_email TEXT NOT NULL,
        fee_amount REAL NOT NULL,
        fee_month TEXT NOT NULL,
        due_date TEXT,
        status TEXT NOT NULL DEFAULT 'Pending',
        paid_at TEXT,
        payment_method TEXT DEFAULT '',
        transaction_id TEXT DEFAULT '',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (child_id) REFERENCES children(child_id) ON DELETE SET NULL,
        FOREIGN KEY (parent_id) REFERENCES parents(id) ON DELETE SET NULL,
        UNIQUE(child_id, fee_month)
    );
`);

// Online Payment Transaction History
db.exec(`
    CREATE TABLE IF NOT EXISTS payment_transactions (
        id TEXT PRIMARY KEY,
        parent_payment_id TEXT NOT NULL,
        parent_id INTEGER,
        amount REAL NOT NULL,
        payment_method TEXT NOT NULL DEFAULT 'PayHere',
        gateway_transaction_id TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'Pending',
        gateway_response TEXT DEFAULT '',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (parent_payment_id)
            REFERENCES parent_payments(id) ON DELETE CASCADE,
        FOREIGN KEY (parent_id)
            REFERENCES parents(id) ON DELETE SET NULL
    );
`);

console.log("SQLite database connected successfully!");

module.exports = db;
