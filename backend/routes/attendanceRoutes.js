
const express = require("express");
const { randomUUID } = require("crypto");
const db = require("../database");

const router = express.Router();

const allowedStatuses = ["Present", "Absent", "Late"];

const isValidDate = (date) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) {
        return false;
    }

    const parsed = new Date(`${date}T00:00:00Z`);

    return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date;
};

const getLocalTimestamp = (date) => {
    const now = new Date();

    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    return `${date}T${hours}:${minutes}:${seconds}`;
};

// SAVE ATTENDANCE FOR A DATE
router.post("/save", (req, res) => {
    try {
        const { records } = req.body;

        const attendanceDate = req.body.attendanceDate;

        if (!isValidDate(attendanceDate)) {
            return res.status(400).json({
                message: "Please provide a valid attendance date (YYYY-MM-DD)."
            });
        }

        if (!Array.isArray(records) || records.length === 0) {
            return res.status(400).json({
                message: "Please provide attendance records."
            });
        }

        const validRecords = records.filter(record =>
            record &&
            record.childId &&
            record.childName &&
            allowedStatuses.includes(record.status)
        );

        if (validRecords.length !== records.length) {
            return res.status(400).json({
                message: "Some attendance records contain invalid information."
            });
        }

        // Prevent duplicate child IDs in the same request
        const childIds = validRecords.map(record => String(record.childId));

        if (new Set(childIds).size !== childIds.length) {
            return res.status(400).json({
                message: "Duplicate child records are not allowed."
            });
        }

        const markedAt = getLocalTimestamp(attendanceDate);

        const deleteExisting = db.prepare(`
            DELETE FROM attendance
            WHERE child_id = ?
            AND substr(marked_at, 1, 10) = ?
        `);

        const insertAttendance = db.prepare(`
            INSERT INTO attendance (
                id,
                child_id,
                child_name,
                status,
                marked_at
            )
            VALUES (?, ?, ?, ?, ?)
        `);

        db.exec("BEGIN TRANSACTION");

        try {
            for (const record of validRecords) {
                const childId = String(record.childId);

                // Replace an existing record for this child and date
                deleteExisting.run(childId, attendanceDate);

                insertAttendance.run(
                    randomUUID(),
                    childId,
                    record.childName,
                    record.status,
                    markedAt
                );
            }

            db.exec("COMMIT");

        } catch (error) {
            db.exec("ROLLBACK");
            throw error;
        }

        res.status(201).json({
            message: "Attendance saved successfully!",
            date: attendanceDate,
            records: validRecords.length
        });

    } catch (error) {
        console.error("Attendance save error:", error);

        res.status(500).json({
            message: "Failed to save attendance."
        });
    }
});

// GET ATTENDANCE FOR A SPECIFIC DATE
router.get("/date/:date", (req, res) => {
    try {
        const attendanceDate = req.params.date;

        if (!isValidDate(attendanceDate)) {
            return res.status(400).json({
                message: "Invalid attendance date."
            });
        }

        const records = db.prepare(`
            SELECT
                id,
                child_id AS childId,
                child_name AS childName,
                status,
                marked_at AS markedAt
            FROM attendance
            WHERE substr(marked_at, 1, 10) = ?
            ORDER BY child_name ASC
        `).all(attendanceDate);

        res.json({
            date: attendanceDate,
            attendance: records
        });

    } catch (error) {
        console.error("Attendance date loading error:", error);

        res.status(500).json({
            message: "Failed to load attendance for this date."
        });
    }
});

// GET ATTENDANCE HISTORY FOR A CHILD
router.get("/child/:childId", (req, res) => {
    try {
        const childRecords = db.prepare(`
            SELECT
                id,
                child_id AS childId,
                child_name AS childName,
                status,
                marked_at AS markedAt
            FROM attendance
            WHERE child_id = ?
            ORDER BY marked_at DESC
        `).all(String(req.params.childId));

        res.json({
            attendance: childRecords
        });

    } catch (error) {
        console.error("Attendance history error:", error);

        res.status(500).json({
            message: "Failed to load attendance history."
        });
    }
});

module.exports = router;
