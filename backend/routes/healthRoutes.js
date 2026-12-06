
const express = require("express");
const router = express.Router();

const HealthRecord = require("../models/HealthRecord");
const Child = require("../models/Child");
const Staff = require("../models/Staff");
const { verifyToken } = require("../middleware/authMiddleware");

// Allow Teacher and Admin
function teacherOrAdmin(req, res, next) {
    if (!req.user || !["teacher", "admin"].includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: "Teacher or Admin access only."
        });
    }

    next();
}

// GET ALL HEALTH RECORDS
router.get("/", verifyToken, teacherOrAdmin, async (req, res) => {
    try {
        const records = await HealthRecord.find({})
            .sort({ updated_at: -1 });

        res.json({
            success: true,
            count: records.length,
            data: records
        });

    } catch (error) {
        console.error("Get health records error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load health records."
        });
    }
});

// GET HEALTH RECORDS BY CHILD ID
router.get("/child/:childId", verifyToken, teacherOrAdmin, async (req, res) => {
    try {
        const records = await HealthRecord.find({
            child_id: req.params.childId
        }).sort({ updated_at: -1 });

        res.json({
            success: true,
            count: records.length,
            data: records
        });

    } catch (error) {
        console.error("Get child health records error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load child health records."
        });
    }
});

// ADD HEALTH RECORD
router.post("/", verifyToken, teacherOrAdmin, async (req, res) => {
    try {
        const {
            child_id,
            blood_group,
            allergies,
            medical_conditions,
            current_medications,
            emergency_contact,
            special_notes
        } = req.body;

        if (!child_id) {
            return res.status(400).json({
                success: false,
                message: "Child ID is required."
            });
        }

        const child = await Child.findOne({ child_id });

        if (!child) {
            return res.status(404).json({
                success: false,
                message: "Child not found."
            });
        }

        let recordedByName = "Admin";

        if (req.user.role === "teacher") {
            const teacher = await Staff.findById(req.user.mongoId);

            if (!teacher) {
                return res.status(404).json({
                    success: false,
                    message: "Teacher profile not found."
                });
            }

            recordedByName = teacher.name;
        }

        const record = await HealthRecord.create({
            child_id: child.child_id,
            child_name: child.child_name,
            blood_group: blood_group || "",
            allergies: allergies || "",
            medical_conditions: medical_conditions || "",
            current_medications: current_medications || "",
            emergency_contact: emergency_contact || "",
            special_notes: special_notes || "",
            recorded_by: req.user.mongoId,
            recorded_by_name: recordedByName,
            recorded_by_role: req.user.role
        });

        res.status(201).json({
            success: true,
            message: "Health record added successfully.",
            data: record
        });

    } catch (error) {
        console.error("Add health record error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to add health record."
        });
    }
});

// UPDATE HEALTH RECORD
router.put("/:id", verifyToken, teacherOrAdmin, async (req, res) => {
    try {
        const allowedFields = [
            "blood_group",
            "allergies",
            "medical_conditions",
            "current_medications",
            "emergency_contact",
            "special_notes"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const record = await HealthRecord.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Health record not found."
            });
        }

        res.json({
            success: true,
            message: "Health record updated successfully.",
            data: record
        });

    } catch (error) {
        console.error("Update health record error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update health record."
        });
    }
});

// DELETE HEALTH RECORD - ADMIN ONLY
router.delete("/:id", verifyToken, async (req, res) => {
    try {
        if (!req.user || req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access only."
            });
        }

        const record = await HealthRecord.findByIdAndDelete(req.params.id);

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Health record not found."
            });
        }

        res.json({
            success: true,
            message: "Health record deleted successfully."
        });

    } catch (error) {
        console.error("Delete health record error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete health record."
        });
    }
});

module.exports = router;
