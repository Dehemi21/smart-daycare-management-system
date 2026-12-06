
const express = require("express");
const { randomUUID } = require("crypto");
const db = require("../database");

const router = express.Router();

// VALIDATE DATE WITHOUT TIMEZONE CONVERSION
const isValidDate = (value) => {
    if (typeof value !== "string") return false;

    const date = value.trim();
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

    if (!match) return false;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const parsed = new Date(year, month - 1, day);

    return (
        parsed.getFullYear() === year &&
        parsed.getMonth() === month - 1 &&
        parsed.getDate() === day
    );
};

// VALIDATE TIME
const isValidTime = (value) => {
    return typeof value === "string" &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(value.trim());
};

// VALIDATE SCHEDULE DETAILS
const validateSchedule = ({
    staffId,
    classroom,
    scheduleDate,
    startTime,
    endTime
}) => {
    if (
        typeof staffId !== "string" ||
        typeof classroom !== "string" ||
        typeof scheduleDate !== "string" ||
        typeof startTime !== "string" ||
        typeof endTime !== "string" ||
        !staffId.trim() ||
        !classroom.trim() ||
        !scheduleDate.trim() ||
        !startTime.trim() ||
        !endTime.trim()
    ) {
        return "All schedule details are required.";
    }

    if (!isValidDate(scheduleDate)) {
        return "Please enter a valid schedule date.";
    }

    if (!isValidTime(startTime) || !isValidTime(endTime)) {
        return "Please enter valid times in HH:MM format.";
    }

    if (startTime.trim() >= endTime.trim()) {
        return "End time must be later than start time.";
    }

    return null;
};

// CHECK OVERLAPPING SCHEDULES
const hasScheduleConflict = (
    staffId,
    scheduleDate,
    startTime,
    endTime,
    currentId = null
) => {
    let query = `
        SELECT id FROM schedules
        WHERE staff_id = ?
        AND schedule_date = ?
        AND start_time < ?
        AND end_time > ?
    `;

    const params = [
        staffId,
        scheduleDate,
        endTime,
        startTime
    ];

    if (currentId) {
        query += " AND id != ?";
        params.push(currentId);
    }

    return db.prepare(query).get(...params);
};

// GET REGISTERED STAFF
router.get("/staff", (req, res) => {
    try {
        const staff = db.prepare(`
            SELECT
                id,
                name,
                employee_number AS employeeNumber,
                position
            FROM staff
            ORDER BY name ASC
        `).all();

        res.json({
            success: true,
            data: staff
        });

    } catch (error) {
        console.error("Get schedule staff error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load staff members."
        });
    }
});

// GET ALL SCHEDULES
router.get("/", (req, res) => {
    try {
        const schedules = db.prepare(`
            SELECT
                id,
                staff_id AS staffId,
                staff_name AS staffName,
                classroom,
                schedule,
                schedule_date AS scheduleDate,
                start_time AS startTime,
                end_time AS endTime,
                created_at AS createdAt
            FROM schedules
            ORDER BY schedule_date DESC, start_time ASC
        `).all();

        res.json({
            success: true,
            count: schedules.length,
            data: schedules
        });

    } catch (error) {
        console.error("Get schedules error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load schedules."
        });
    }
});

// ADD NEW SCHEDULE
router.post("/", (req, res) => {
    try {
        const {
            staffId,
            classroom,
            scheduleDate,
            startTime,
            endTime
        } = req.body;

        const validationError = validateSchedule({
            staffId,
            classroom,
            scheduleDate,
            startTime,
            endTime
        });

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        // CLEAN INPUT VALUES
        const cleanStaffId = staffId.trim();
        const cleanClassroom = classroom.trim();
        const cleanDate = scheduleDate.trim();
        const cleanStartTime = startTime.trim();
        const cleanEndTime = endTime.trim();

        const staff = db.prepare(`
            SELECT id, name FROM staff WHERE id = ?
        `).get(cleanStaffId);

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: "Selected staff member was not found."
            });
        }

        if (hasScheduleConflict(
            staff.id,
            cleanDate,
            cleanStartTime,
            cleanEndTime
        )) {
            return res.status(409).json({
                success: false,
                message: "This staff member already has an overlapping schedule."
            });
        }

        const id = randomUUID();

        db.prepare(`
            INSERT INTO schedules (
                id,
                staff_id,
                staff_name,
                classroom,
                schedule,
                schedule_date,
                start_time,
                end_time
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            id,
            staff.id,
            staff.name,
            cleanClassroom,
            `${cleanStartTime} - ${cleanEndTime}`,
            cleanDate,
            cleanStartTime,
            cleanEndTime
        );

        res.status(201).json({
            success: true,
            message: "Staff schedule saved successfully.",
            data: { id }
        });

    } catch (error) {
        console.error("Schedule save error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to save schedule."
        });
    }
});

// UPDATE SCHEDULE
router.put("/:id", (req, res) => {
    try {
        const {
            staffId,
            classroom,
            scheduleDate,
            startTime,
            endTime
        } = req.body;

        const validationError = validateSchedule({
            staffId,
            classroom,
            scheduleDate,
            startTime,
            endTime
        });

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const cleanStaffId = staffId.trim();
        const cleanClassroom = classroom.trim();
        const cleanDate = scheduleDate.trim();
        const cleanStartTime = startTime.trim();
        const cleanEndTime = endTime.trim();

        const current = db.prepare(`
            SELECT id FROM schedules WHERE id = ?
        `).get(req.params.id);

        if (!current) {
            return res.status(404).json({
                success: false,
                message: "Schedule not found."
            });
        }

        const staff = db.prepare(`
            SELECT id, name FROM staff WHERE id = ?
        `).get(cleanStaffId);

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: "Selected staff member was not found."
            });
        }

        if (hasScheduleConflict(
            staff.id,
            cleanDate,
            cleanStartTime,
            cleanEndTime,
            req.params.id
        )) {
            return res.status(409).json({
                success: false,
                message: "This staff member already has an overlapping schedule."
            });
        }

        db.prepare(`
            UPDATE schedules
            SET
                staff_id = ?,
                staff_name = ?,
                classroom = ?,
                schedule = ?,
                schedule_date = ?,
                start_time = ?,
                end_time = ?
            WHERE id = ?
        `).run(
            staff.id,
            staff.name,
            cleanClassroom,
            `${cleanStartTime} - ${cleanEndTime}`,
            cleanDate,
            cleanStartTime,
            cleanEndTime,
            req.params.id
        );

        res.json({
            success: true,
            message: "Schedule updated successfully."
        });

    } catch (error) {
        console.error("Schedule update error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update schedule."
        });
    }
});

// DELETE SCHEDULE
router.delete("/:id", (req, res) => {
    try {
        const result = db.prepare(`
            DELETE FROM schedules WHERE id = ?
        `).run(req.params.id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Schedule not found."
            });
        }

        res.json({
            success: true,
            message: "Schedule deleted successfully."
        });

    } catch (error) {
        console.error("Schedule delete error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete schedule."
        });
    }
});

module.exports = router;
