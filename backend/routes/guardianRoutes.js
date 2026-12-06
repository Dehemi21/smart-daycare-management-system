const express = require("express");
const { randomUUID } = require("crypto");
const Guardian = require("../models/Guardian");

const router = express.Router();

// GET ALL AUTHORIZED GUARDIANS
router.get("/", async (req, res) => {
    try {
        const guardians = await Guardian.find({})
            .sort({ created_at: -1 })
            .lean();

        res.json({
            guardians: guardians.map(item => ({
                id: item.legacy_id || item._id.toString(),
                name: item.name,
                relationship: item.relationship,
                phone: item.phone
            }))
        });
    } catch (error) {
        console.error("Guardian loading error:", error);
        res.status(500).json({
            message: "Failed to load guardians."
        });
    }
});

// ADD AUTHORIZED GUARDIAN
router.post("/", async (req, res) => {
    try {
        const { name, relationship, phone } = req.body;

        if (!name || !relationship || !phone) {
            return res.status(400).json({
                message: "Please provide guardian name, relationship and phone."
            });
        }

        const guardian = await Guardian.create({
            legacy_id: randomUUID(),
            name: String(name).trim(),
            relationship: String(relationship).trim(),
            phone: String(phone).trim()
        });

        res.status(201).json({
            message: "Guardian added successfully!",
            guardian: {
                id: guardian.legacy_id,
                name: guardian.name,
                relationship: guardian.relationship,
                phone: guardian.phone
            }
        });
    } catch (error) {
        console.error("Guardian add error:", error);
        res.status(500).json({
            message: "Failed to add guardian."
        });
    }
});

// UPDATE AUTHORIZED GUARDIAN
router.put("/:id", async (req, res) => {
    try {
        const { name, relationship, phone } = req.body;

        if (!name || !relationship || !phone) {
            return res.status(400).json({
                message: "Please provide guardian name, relationship and phone."
            });
        }

        const guardian = await Guardian.findOneAndUpdate(
            {
                $or: [
                    { legacy_id: req.params.id },
                    { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }
                ]
            },
            {
                name: String(name).trim(),
                relationship: String(relationship).trim(),
                phone: String(phone).trim()
            },
            { new: true, runValidators: true }
        );

        if (!guardian) {
            return res.status(404).json({
                message: "Guardian not found."
            });
        }

        res.json({
            message: "Guardian updated successfully!",
            guardian: {
                id: guardian.legacy_id || guardian._id.toString(),
                name: guardian.name,
                relationship: guardian.relationship,
                phone: guardian.phone
            }
        });
    } catch (error) {
        console.error("Guardian update error:", error);
        res.status(500).json({
            message: "Failed to update guardian."
        });
    }
});

// DELETE AUTHORIZED GUARDIAN
router.delete("/:id", async (req, res) => {
    try {
        const guardian = await Guardian.findOneAndDelete({
            $or: [
                { legacy_id: req.params.id },
                { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }
            ]
        });

        if (!guardian) {
            return res.status(404).json({
                message: "Guardian not found."
            });
        }

        res.json({
            message: "Guardian deleted successfully!"
        });
    } catch (error) {
        console.error("Guardian delete error:", error);
        res.status(500).json({
            message: "Failed to delete guardian."
        });
    }
});

module.exports = router;