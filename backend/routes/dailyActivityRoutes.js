
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");
const db = require("../database");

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
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Upload Daily Activity
router.post(
    "/upload",
    upload.single("photo"),
    (req, res) => {
        try {
            const { childId, activityType, description } = req.body;

            if (!childId || !activityType || !description) {
                return res.status(400).json({
                    message: "Please provide all activity details."
                });
            }

            const activity = {
                id: randomUUID(),
                childId,
                activityType,
                description,
                photo: req.file
                    ? `/uploads/${req.file.filename}`
                    : null,
                createdAt: new Date().toISOString()
            };

            const insertActivity = db.prepare(`
                INSERT INTO daily_activities
                (id, child_id, activity_type, description, photo, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
            `);

            insertActivity.run(
                activity.id,
                activity.childId,
                activity.activityType,
                activity.description,
                activity.photo,
                activity.createdAt
            );

            res.status(201).json({
                message: "Daily activity uploaded successfully!",
                activity
            });

        } catch (error) {
            console.error("Activity upload error:", error);

            res.status(500).json({
                message: "Activity upload failed."
            });
        }
    }
);

// Get activities for a child
router.get("/child/:childId", (req, res) => {
    try {
        const childActivities = db.prepare(`
            SELECT
                id,
                child_id AS childId,
                activity_type AS activityType,
                description,
                photo,
                created_at AS createdAt
            FROM daily_activities
            WHERE child_id = ?
            ORDER BY created_at DESC
        `).all(req.params.childId);

        res.json({
            activities: childActivities
        });

    } catch (error) {
        console.error("Get activities error:", error);

        res.status(500).json({
            message: "Failed to retrieve daily activities."
        });
    }
});

module.exports = router;
