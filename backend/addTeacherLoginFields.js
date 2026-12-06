
const db = require("./database");

try {
    const columns = db.prepare("PRAGMA table_info(staff)").all();

    const hasEmail = columns.some(
        column => column.name === "email"
    );

    const hasPasswordHash = columns.some(
        column => column.name === "password_hash"
    );

    if (!hasEmail) {
        db.exec("ALTER TABLE staff ADD COLUMN email TEXT");
        console.log("Teacher email column added.");
    } else {
        console.log("Teacher email column already exists.");
    }

    if (!hasPasswordHash) {
        db.exec("ALTER TABLE staff ADD COLUMN password_hash TEXT");
        console.log("Teacher password_hash column added.");
    } else {
        console.log("Teacher password_hash column already exists.");
    }

    db.exec(`
        CREATE UNIQUE INDEX IF NOT EXISTS
        idx_staff_teacher_email
        ON staff(email)
        WHERE email IS NOT NULL AND email != ''
    `);

    console.log("Teacher login database setup completed!");

} catch (error) {
    console.error("Database migration failed:", error.message);
    process.exitCode = 1;
} finally {
    db.close();
}
