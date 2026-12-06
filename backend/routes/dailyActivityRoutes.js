const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

const DailyActivity = require("../models/DailyActivity");
const Child = require("../models/Child");

const router = express.Router();

// Create uploads folder
const uploadDirectory = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Configure image storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + "-" + Math.round(Math.random() * 1E9);

        cb(null, uniqueName + path.extname(file.originalname));
    }
});

// Allow image files only
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed!"));
    }
};

// Configure Multer
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Upload Daily Activity
router.post("/upload", upload.single("photo"), async (req, res) => {
    try {
        const { childId, activityType, description } = req.body;

        if (!childId || !activityType || !description) {
            if (req.file) {
                fs.unlinkSync(req.file.path);
            }

            return res.status(400).json({
                message: "Please provide all activity details."
            });
        }

        const child = await Child.findOne({
            child_id: String(childId).trim()
        });

        if (!child) {
            if (req.file) {
                fs.unlinkSync(req.file.path);
            }

            return res.status(404).json({
                message: "Selected child was not found."
            });
        }

        const activity = await DailyActivity.create({
            legacy_id: randomUUID(),
            child_id: String(childId).trim(),
            activity_type: activityType.trim(),
            description: description.trim(),
            photo: req.file
                ? `/uploads/${req.file.filename}`
                : ""
        });

        return res.status(201).json({
            message: "Daily activity uploaded successfully!",
            activity: {
                id: activity.legacy_id,
                childId: activity.child_id,
                activityType: activity.activity_type,
                description: activity.description,
                photo: activity.photo || null,
                createdAt: activity.created_at
            }
        });

    } catch (error) {
        console.error("Activity upload error:", error);

        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        return res.status(500).json({
            message: "Activity upload failed."
        });
    }
});

// Get activities for a child
router.get("/child/:childId", async (req, res) => {
    try {
        const childActivities = await DailyActivity.find({
            child_id: String(req.params.childId)
        })
            .sort({ created_at: -1 })
            .lean();

        const formattedActivities = childActivities.map((item) => ({
            id: item.legacy_id || item._id.toString(),
            childId: item.child_id,
            activityType: item.activity_type,
            description: item.description,
            photo: item.photo || null,
            createdAt: item.created_at
        }));

        return res.json({
            activities: formattedActivities
        });

    } catch (error) {
        console.error("Get activities error:", error);

        return res.status(500).json({
            message: "Failed to retrieve daily activities."
        });
    }
});

module.exports = router;