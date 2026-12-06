const express = require("express");
const Schedule = require("../models/Schedule");
const Staff = require("../models/Staff");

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
    return (
        typeof value === "string" &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(value.trim())
    );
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
const hasScheduleConflict = async (
    staffId,
    scheduleDate,
    startTime,
    endTime,
    currentId = null
) => {
    const query = {
        staff_id: staffId,
        schedule_date: scheduleDate,
        start_time: { $lt: endTime },
        end_time: { $gt: startTime }
    };

    if (currentId) {
        query._id = { $ne: currentId };
    }

    return await Schedule.findOne(query);
};

// GET REGISTERED STAFF
router.get("/staff", async (req, res) => {
    try {
        const staff = await Staff.find()
            .sort({ name: 1 })
            .lean();

        const formattedStaff = staff.map((item) => ({
            id: item.staff_id,
            name: item.name,
            employeeNumber: item.employee_number || item.employee_id || "",
            position: item.position
        }));

        return res.json({
            success: true,
            data: formattedStaff
        });

    } catch (error) {
        console.error("Get schedule staff error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load staff members."
        });
    }
});

// GET ALL SCHEDULES
router.get("/", async (req, res) => {
    try {
        const schedules = await Schedule.find()
            .sort({ schedule_date: -1, start_time: 1 })
            .lean();

        const formattedSchedules = schedules.map((item) => ({
            id: item._id.toString(),
            staffId: item.staff_id,
            staffName: item.staff_name,
            classroom: item.classroom,
            schedule: item.schedule,
            scheduleDate: item.schedule_date,
            startTime: item.start_time,
            endTime: item.end_time,
            createdAt: item.created_at
        }));

        return res.json({
            success: true,
            count: formattedSchedules.length,
            data: formattedSchedules
        });

    } catch (error) {
        console.error("Get schedules error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load schedules."
        });
    }
});

// ADD NEW SCHEDULE
router.post("/", async (req, res) => {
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

        const staff = await Staff.findOne({
            staff_id: cleanStaffId
        });

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: "Selected staff member was not found."
            });
        }

        const conflict = await hasScheduleConflict(
            staff.staff_id,
            cleanDate,
            cleanStartTime,
            cleanEndTime
        );

        if (conflict) {
            return res.status(409).json({
                success: false,
                message: "This staff member already has an overlapping schedule."
            });
        }

        const newSchedule = await Schedule.create({
            staff_id: staff.staff_id,
            staff_name: staff.name,
            classroom: cleanClassroom,
            schedule: `${cleanStartTime} - ${cleanEndTime}`,
            schedule_date: cleanDate,
            start_time: cleanStartTime,
            end_time: cleanEndTime
        });

        return res.status(201).json({
            success: true,
            message: "Staff schedule saved successfully.",
            data: {
                id: newSchedule._id.toString()
            }
        });

    } catch (error) {
        console.error("Schedule save error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to save schedule."
        });
    }
});

// UPDATE SCHEDULE
router.put("/:id", async (req, res) => {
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

        const current = await Schedule.findById(req.params.id);

        if (!current) {
            return res.status(404).json({
                success: false,
                message: "Schedule not found."
            });
        }

        const staff = await Staff.findOne({
            staff_id: cleanStaffId
        });

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: "Selected staff member was not found."
            });
        }

        const conflict = await hasScheduleConflict(
            staff.staff_id,
            cleanDate,
            cleanStartTime,
            cleanEndTime,
            current._id
        );

        if (conflict) {
            return res.status(409).json({
                success: false,
                message: "This staff member already has an overlapping schedule."
            });
        }

        current.staff_id = staff.staff_id;
        current.staff_name = staff.name;
        current.classroom = cleanClassroom;
        current.schedule = `${cleanStartTime} - ${cleanEndTime}`;
        current.schedule_date = cleanDate;
        current.start_time = cleanStartTime;
        current.end_time = cleanEndTime;

        await current.save();

        return res.json({
            success: true,
            message: "Schedule updated successfully."
        });

    } catch (error) {
        console.error("Schedule update error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update schedule."
        });
    }
});

// DELETE SCHEDULE
router.delete("/:id", async (req, res) => {
    try {
        const deletedSchedule = await Schedule.findByIdAndDelete(
            req.params.id
        );

        if (!deletedSchedule) {
            return res.status(404).json({
                success: false,
                message: "Schedule not found."
            });
        }

        return res.json({
            success: true,
            message: "Schedule deleted successfully."
        });

    } catch (error) {
        console.error("Schedule delete error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete schedule."
        });
    }
});

module.exports = router;