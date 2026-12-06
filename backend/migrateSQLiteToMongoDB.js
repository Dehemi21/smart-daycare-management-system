
require("dotenv").config();

const path = require("path");
const { DatabaseSync } = require("node:sqlite");
const mongoose = require("mongoose");

const Parent = require("./models/Parent");
const Admin = require("./models/Admin");
const Child = require("./models/Child");
const Staff = require("./models/Staff");
const Schedule = require("./models/Schedule");
const Attendance = require("./models/Attendance");
const DailyActivity = require("./models/DailyActivity");
const PickupRequest = require("./models/PickupRequest");
const Guardian = require("./models/Guardian");
const TeacherPayment = require("./models/TeacherPayment");
const ParentPayment = require("./models/ParentPayment");
const PaymentTransaction = require("./models/PaymentTransaction");

const models = {
    parents: Parent,
    admins: Admin,
    children: Child,
    staff: Staff,
    schedules: Schedule,
    attendance: Attendance,
    daily_activities: DailyActivity,
    pickup_requests: PickupRequest,
    guardians: Guardian,
    teacher_payments: TeacherPayment,
    parent_payments: ParentPayment,
    payment_transactions: PaymentTransaction
};

function valueOrDefault(value, fallback = "") {
    return value === null || value === undefined
        ? fallback
        : value;
}

function dateValue(value) {
    return value === null || value === undefined || value === ""
        ? undefined
        : value;
}

async function insertRecords(Model, documents, session) {
    if (documents.length === 0) {
        return;
    }

    await Model.insertMany(documents, {
        session,
        ordered: true,
        timestamps: false
    });
}

async function migrate() {
    let sqliteDB;
    let session;

    try {
        console.log("\n======================================");
        console.log(" SMART DAYCARE DATA MIGRATION");
        console.log("======================================\n");

        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing from .env");
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing from .env");
        }

        // Connect to MongoDB Atlas
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Atlas connected successfully.");

        // Initialize model collections and indexes
        console.log("\nChecking MongoDB models and indexes...");

        for (const Model of Object.values(models)) {
            await Model.init();
        }

        console.log("All MongoDB collections and indexes are ready.");

        // Check that every target collection is empty
        console.log("\nChecking existing MongoDB documents...");

        let existingDocuments = 0;

        for (const [table, Model] of Object.entries(models)) {
            const count = await Model.countDocuments();

            console.log(`${table}: ${count}`);

            existingDocuments += count;
        }

        if (existingDocuments !== 0) {
            throw new Error(
                "MongoDB already contains documents. Migration stopped to protect existing data."
            );
        }

        console.log("\nMongoDB is empty. Safety check passed.");

        // Open SQLite in read-only mode
        const dbPath = path.join(__dirname, "daycare.db");

        sqliteDB = new DatabaseSync(dbPath, {
            readOnly: true
        });

        console.log("\nSQLite opened in READ-ONLY mode.");

        // Read all existing SQLite records
        const records = {};
        let totalRecords = 0;

        console.log("\n----- SQLITE RECORD COUNTS -----");

        for (const table of Object.keys(models)) {
            records[table] = sqliteDB
                .prepare(`SELECT * FROM "${table}"`)
                .all();

            console.log(`${table}: ${records[table].length}`);

            totalRecords += records[table].length;
        }

        console.log("--------------------------------");
        console.log("Total records:", totalRecords);

        if (totalRecords !== 26) {
            throw new Error(
                `Expected 26 SQLite records, but found ${totalRecords}. Migration stopped.`
            );
        }

        // Start MongoDB transaction
        session = await mongoose.startSession();

        let migrationCompleted = false;

        await session.withTransaction(async () => {
            console.log("\n----- MIGRATION STARTED -----");

            // 1. Parents
            const parentDocuments = records.parents.map(row => ({
                legacy_id: Number(row.id),
                full_name: row.full_name,
                email: row.email,
                password_hash: row.password_hash,
                created_at: dateValue(row.created_at)
            }));

            await insertRecords(Parent, parentDocuments, session);

            console.log("Parents migrated:", parentDocuments.length);

            // 2. Admins
            const adminDocuments = records.admins.map(row => ({
                legacy_id: Number(row.id),
                full_name: row.full_name,
                email: row.email,
                password_hash: row.password_hash,
                created_at: dateValue(row.created_at)
            }));

            await insertRecords(Admin, adminDocuments, session);

            console.log("Admins migrated:", adminDocuments.length);

            // 3. Staff
            const staffDocuments = records.staff.map(row => ({
                staff_id: String(row.id),
                name: row.name,
                position: row.position,
                phone: row.phone,
                employee_number: row.employee_number,
                nic: row.nic,
                address: row.address,
                employee_id: row.employee_id,
                work_start_date: row.work_start_date,
                employment_status: row.employment_status,
                email: row.email,
                password_hash: row.password_hash,
                created_at: dateValue(row.created_at)
            }));

            await insertRecords(Staff, staffDocuments, session);

            console.log("Staff migrated:", staffDocuments.length);

            // Create old Parent ID -> new MongoDB ObjectId map
            const parentRows = await Parent.find({})
                .session(session)
                .lean();

            const parentIdMap = new Map(
                parentRows.map(parent => [
                    Number(parent.legacy_id),
                    parent._id
                ])
            );

            // 4. Children
            const childDocuments = records.children.map(row => {
                const parentId =
                    row.parent_id === null ||
                    row.parent_id === undefined
                        ? null
                        : parentIdMap.get(Number(row.parent_id));

                if (
                    row.parent_id !== null &&
                    row.parent_id !== undefined &&
                    !parentId
                ) {
                    throw new Error(
                        `Parent mapping missing for child ${row.child_id}`
                    );
                }

                return {
                    child_id: String(row.child_id),
                    child_name: row.child_name,
                    date_of_birth: row.date_of_birth,
                    gender: row.gender,
                    classroom: row.classroom,
                    guardian_name: row.guardian_name,
                    parent_email: row.parent_email,
                    parent_id: parentId,
                    legacy_parent_id:
                        row.parent_id === null ||
                        row.parent_id === undefined
                            ? null
                            : Number(row.parent_id),
                    mother_name: row.mother_name,
                    mother_phone: row.mother_phone,
                    mother_nic: row.mother_nic,
                    father_name: row.father_name,
                    father_phone: row.father_phone,
                    father_nic: row.father_nic,
                    address: row.address,
                    created_at: dateValue(row.created_at)
                };
            });

            await insertRecords(Child, childDocuments, session);

            console.log("Children migrated:", childDocuments.length);

            // 5. Schedules
            const scheduleDocuments = records.schedules.map(row => ({
                legacy_id: String(row.id),
                staff_id: valueOrDefault(row.staff_id),
                staff_name: row.staff_name,
                classroom: row.classroom,
                schedule: valueOrDefault(row.schedule),
                schedule_date: valueOrDefault(row.schedule_date),
                start_time: valueOrDefault(row.start_time),
                end_time: valueOrDefault(row.end_time),
                created_at: dateValue(row.created_at)
            }));

            await insertRecords(Schedule, scheduleDocuments, session);

            console.log("Schedules migrated:", scheduleDocuments.length);

            // 6. Attendance
            const attendanceDocuments = records.attendance.map(row => ({
                attendance_id: String(row.id),
                child_id: row.child_id,
                child_name: row.child_name,
                status: row.status,
                marked_at: valueOrDefault(row.marked_at),
                created_at: dateValue(row.created_at)
            }));

            await insertRecords(Attendance, attendanceDocuments, session);

            console.log("Attendance migrated:", attendanceDocuments.length);

            // 7. Daily Activities
            const activityDocuments = records.daily_activities.map(row => ({
                legacy_id: String(row.id),
                child_id: row.child_id,
                activity_type: row.activity_type,
                description: row.description,
                photo: row.photo,
                created_at: dateValue(row.created_at)
            }));

            await insertRecords(
                DailyActivity,
                activityDocuments,
                session
            );

            console.log("Daily activities migrated:", activityDocuments.length);

            // 8. Pickup Requests
            const pickupDocuments = records.pickup_requests.map(row => ({
                legacy_id: String(row.id),
                child_name: row.child_name,
                guardian_name: row.guardian_name,
                relationship: row.relationship,
                phone: row.phone,
                nic: row.nic,
                pickup_date: row.pickup_date,
                pickup_time: row.pickup_time,
                notes: row.notes,
                status: row.status,
                created_at: dateValue(row.created_at)
            }));

            await insertRecords(
                PickupRequest,
                pickupDocuments,
                session
            );

            console.log("Pickup requests migrated:", pickupDocuments.length);

            // 9. Guardians
            const guardianDocuments = records.guardians.map(row => ({
                legacy_id: String(row.id),
                name: row.name,
                relationship: row.relationship,
                phone: row.phone,
                created_at: dateValue(row.created_at)
            }));

            await insertRecords(
                Guardian,
                guardianDocuments,
                session
            );

            console.log("Guardians migrated:", guardianDocuments.length);

            // 10. Teacher Payments
            const teacherPaymentDocuments =
                records.teacher_payments.map(row => ({
                    legacy_id: String(row.id),
                    staff_id: valueOrDefault(row.staff_id, null),
                    employee_id: row.employee_id,
                    teacher_name: row.teacher_name,
                    salary_amount: row.salary_amount,
                    payment_month: row.payment_month,
                    payment_date: row.payment_date,
                    status: valueOrDefault(row.status, "Pending"),
                    notes: valueOrDefault(row.notes),
                    created_at: dateValue(row.created_at)
                }));

            await insertRecords(
                TeacherPayment,
                teacherPaymentDocuments,
                session
            );

            console.log(
                "Teacher payments migrated:",
                teacherPaymentDocuments.length
            );

            // 11. Parent Payments
            const parentPaymentDocuments =
                records.parent_payments.map(row => {
                    const parentId =
                        row.parent_id === null ||
                        row.parent_id === undefined
                            ? null
                            : parentIdMap.get(Number(row.parent_id));

                    if (
                        row.parent_id !== null &&
                        row.parent_id !== undefined &&
                        !parentId
                    ) {
                        throw new Error(
                            `Parent mapping missing for payment ${row.id}`
                        );
                    }

                    return {
                        legacy_id: String(row.id),
                        child_id: row.child_id,
                        child_name: row.child_name,
                        parent_id: parentId,
                        legacy_parent_id:
                            row.parent_id === null ||
                            row.parent_id === undefined
                                ? null
                                : Number(row.parent_id),
                        parent_email: row.parent_email,
                        fee_amount: row.fee_amount,
                        fee_month: row.fee_month,
                        due_date: row.due_date,
                        status: row.status,
                        paid_at: row.paid_at,
                        payment_method: row.payment_method,
                        transaction_id: row.transaction_id,
                        created_at: dateValue(row.created_at)
                    };
                });

            await insertRecords(
                ParentPayment,
                parentPaymentDocuments,
                session
            );

            console.log(
                "Parent payments migrated:",
                parentPaymentDocuments.length
            );

            // Build old Parent Payment ID -> MongoDB ObjectId map
            const paymentRows = await ParentPayment.find({})
                .session(session)
                .lean();

            const paymentIdMap = new Map(
                paymentRows.map(payment => [
                    String(payment.legacy_id),
                    payment._id
                ])
            );

            // 12. Payment Transactions
            const transactionDocuments =
                records.payment_transactions.map(row => {
                    const parentId =
                        row.parent_id === null ||
                        row.parent_id === undefined
                            ? null
                            : parentIdMap.get(Number(row.parent_id));

                    const parentPaymentId =
                        row.parent_payment_id === null ||
                        row.parent_payment_id === undefined
                            ? null
                            : paymentIdMap.get(
                                String(row.parent_payment_id)
                            );

                    if (
                        row.parent_id !== null &&
                        row.parent_id !== undefined &&
                        !parentId
                    ) {
                        throw new Error(
                            `Parent mapping missing for transaction ${row.id}`
                        );
                    }

                    if (
                        row.parent_payment_id !== null &&
                        row.parent_payment_id !== undefined &&
                        !parentPaymentId
                    ) {
                        throw new Error(
                            `Payment mapping missing for transaction ${row.id}`
                        );
                    }

                    return {
                        legacy_id: String(row.id),
                        parent_payment_id: parentPaymentId,
                        legacy_parent_payment_id:
                            row.parent_payment_id === null ||
                            row.parent_payment_id === undefined
                                ? null
                                : String(row.parent_payment_id),
                        parent_id: parentId,
                        legacy_parent_id:
                            row.parent_id === null ||
                            row.parent_id === undefined
                                ? null
                                : Number(row.parent_id),
                        amount: row.amount,
                        payment_method: row.payment_method,
                        gateway_transaction_id: row.gateway_transaction_id,
                        status: row.status,
                        gateway_response: row.gateway_response,
                        created_at: dateValue(row.created_at)
                    };
                });

            await insertRecords(
                PaymentTransaction,
                transactionDocuments,
                session
            );

            console.log(
                "Payment transactions migrated:",
                transactionDocuments.length
            );

            // Verify all inserted record counts before commit
            console.log("\n----- VERIFYING MIGRATED RECORDS -----");

            for (const [table, Model] of Object.entries(models)) {
                const actualCount = await Model.countDocuments({})
                    .session(session);

                const expectedCount = records[table].length;

                console.log(
                    `${table}: ${actualCount}/${expectedCount}`
                );

                if (actualCount !== expectedCount) {
                    throw new Error(
                        `Record count mismatch in ${table}.`
                    );
                }
            }

            migrationCompleted = true;

            console.log("\nAll record counts verified.");
        }, {
            readConcern: { level: "snapshot" },
            writeConcern: { w: "majority" }
        });

        if (migrationCompleted) {
            console.log("\n======================================");
            console.log(" MIGRATION SUCCESSFUL");
            console.log("======================================");
            console.log("Total records migrated:", totalRecords);
            console.log("All 12 collections verified.");
            console.log("Original SQLite data remains unchanged.");
        }

    } catch (error) {
        console.error("\n======================================");
        console.error(" MIGRATION FAILED");
        console.error("======================================");
        console.error(error.message);
        console.error("\nIf the transaction started, MongoDB changes were rolled back.");
        process.exitCode = 1;

    } finally {
        if (sqliteDB) {
            sqliteDB.close();
        }

        if (session) {
            await session.endSession();
        }

        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }

        console.log("\nDatabase connections closed.");
    }
}

migrate();
