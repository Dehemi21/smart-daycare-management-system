const express = require("express");
const { randomUUID } = require("crypto");
const db = require("../database");

const router = express.Router();

// GET ALL GUARDIANS
router.get("/", (req, res) => {
    try {
        const guardians = db.prepare(`
            SELECT
                id,
                name,
                relationship,
                phone,
                created_at AS createdAt
            FROM guardians
            ORDER BY created_at DESC
        `).all();

        res.json({
            success: true,
            count: guardians.length,
            data: guardians
        });

    } catch (error) {
        console.error("Get guardians error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load guardians."
        });
    }
});

// ADD NEW GUARDIAN
router.post("/", (req, res) => {
    try {
        const { name, relationship, phone } = req.body;

        if (!name || !relationship || !phone) {
            return res.status(400).json({
                success: false,
                message: "All guardian details are required."
            });
        }

        const newGuardian = {
            id: randomUUID(),
            name: name.trim(),
            relationship: relationship.trim(),
            phone: phone.trim()
        };

        db.prepare(`
            INSERT INTO guardians (
                id,
                name,
                relationship,
                phone
            )
            VALUES (?, ?, ?, ?)
        `).run(
            newGuardian.id,
            newGuardian.name,
            newGuardian.relationship,
            newGuardian.phone
        );

        res.status(201).json({
            success: true,
            message: "Guardian added successfully.",
            data: newGuardian
        });

    } catch (error) {
        console.error("Guardian add error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to add guardian."
        });
    }
});

// DELETE GUARDIAN
router.delete("/:id", (req, res) => {
    try {
        const result = db.prepare(`
            DELETE FROM guardians WHERE id = ?
        `).run(req.params.id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Guardian not found."
            });
        }

        res.json({
            success: true,
            message: "Guardian removed successfully."
        });

    } catch (error) {
        console.error("Guardian delete error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to remove guardian."
        });
    }
});

module.exports = router;