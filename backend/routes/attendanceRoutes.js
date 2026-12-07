
const express = require("express");
const { randomUUID } = require("crypto");
const Attendance = require("../models/Attendance");

const router = express.Router();

const allowedStatuses = ["Present", "Absent", "Late"];

const isValidDate = (date) => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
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
router.post("/save", async (req, res) => {
    try {
        const { records } = req.body;

        // Accept both date and attendanceDate
        const attendanceDate = req.body.attendanceDate || req.body.date;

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

        const childIds = validRecords.map(record => String(record.childId));

        if (new Set(childIds).size !== childIds.length) {
            return res.status(400).json({
                message: "Duplicate child records are not allowed."
            });
        }

        const markedAt = getLocalTimestamp(attendanceDate);

        const operations = validRecords.map(record => {
            const childId = String(record.childId);

            return {
                updateOne: {
                    filter: {
                        child_id: childId,
                        marked_at: {
                            $gte: `${attendanceDate}T00:00:00`,
                            $lt: `${attendanceDate}T24:00:00`
                        }
                    },
                    update: {
                        $set: {
                            child_name: String(record.childName),
                            status: record.status,
                            marked_at: markedAt
                        },
                        $setOnInsert: {
                            attendance_id: randomUUID()
                        }
                    },
                    upsert: true
                }
            };
        });

        await Attendance.bulkWrite(operations);

        return res.status(201).json({
            success: true,
            message: "Attendance saved successfully!",
            date: attendanceDate,
            records: validRecords.length
        });

    } catch (error) {
        console.error("Attendance save error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to save attendance."
        });
    }
});

// GET ATTENDANCE FOR A SPECIFIC DATE
router.get("/date/:date", async (req, res) => {
    try {
        const attendanceDate = req.params.date;

        if (!isValidDate(attendanceDate)) {
            return res.status(400).json({
                message: "Invalid attendance date."
            });
        }

        const records = await Attendance.find({
            marked_at: {
                $gte: `${attendanceDate}T00:00:00`,
                $lt: `${attendanceDate}T24:00:00`
            }
        })
            .sort({ child_name: 1 })
            .lean();

        const formattedRecords = records.map(item => ({
            id: item.attendance_id,
            childId: item.child_id,
            childName: item.child_name,
            status: item.status,
            markedAt: item.marked_at
        }));

        return res.json({
            date: attendanceDate,
            attendance: formattedRecords
        });

    } catch (error) {
        console.error("Attendance date loading error:", error);

        return res.status(500).json({
            message: "Failed to load attendance for this date."
        });
    }
});

// GET ATTENDANCE HISTORY FOR A CHILD
router.get("/child/:childId", async (req, res) => {
    try {
        const childRecords = await Attendance.find({
            child_id: String(req.params.childId)
        })
            .sort({ marked_at: -1 })
            .lean();

        const formattedRecords = childRecords.map(item => ({
            id: item.attendance_id,
            childId: item.child_id,
            childName: item.child_name,
            status: item.status,
            markedAt: item.marked_at
        }));

        return res.json({
            attendance: formattedRecords
        });

    } catch (error) {
        console.error("Attendance history error:", error);

        return res.status(500).json({
            message: "Failed to load attendance history."
        });
    }
});

module.exports = router;
