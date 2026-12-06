const express = require("express");
const { randomUUID } = require("crypto");
const db = require("../database");

const router = express.Router();

// CREATE PICKUP REQUEST
router.post("/request", (req, res) => {
    try {
        const {
            childName,
            guardianName,
            relationship,
            phone,
            nic,
            pickupDate,
            pickupTime,
            notes
        } = req.body;

        if (
            !childName ||
            !guardianName ||
            !relationship ||
            !phone ||
            !nic ||
            !pickupDate ||
            !pickupTime
        ) {
            return res.status(400).json({
                success: false,
                message: "All required pickup details must be provided."
            });
        }

        const newRequest = {
            id: randomUUID(),
            childName: childName.trim(),
            guardianName: guardianName.trim(),
            relationship: relationship.trim(),
            phone: phone.trim(),
            nic: nic.trim(),
            pickupDate,
            pickupTime,
            notes: notes || "",
            status: "Pending"
        };

        db.prepare(`
            INSERT INTO pickup_requests (
                id,
                child_name,
                guardian_name,
                relationship,
                phone,
                nic,
                pickup_date,
                pickup_time,
                notes,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            newRequest.id,
            newRequest.childName,
            newRequest.guardianName,
            newRequest.relationship,
            newRequest.phone,
            newRequest.nic,
            newRequest.pickupDate,
            newRequest.pickupTime,
            newRequest.notes,
            newRequest.status
        );

        return res.status(201).json({
            success: true,
            message: "Pickup request submitted successfully.",
            data: newRequest
        });

    } catch (error) {
        console.error("Pickup request error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit pickup request."
        });
    }
});

// GET ALL PICKUP REQUESTS
router.get("/requests", (req, res) => {
    try {
        const requests = db.prepare(`
            SELECT
                id,
                child_name AS childName,
                guardian_name AS guardianName,
                relationship,
                phone,
                nic,
                pickup_date AS pickupDate,
                pickup_time AS pickupTime,
                notes,
                status,
                created_at AS createdAt
            FROM pickup_requests
            ORDER BY created_at DESC
        `).all();

        return res.status(200).json({
            success: true,
            count: requests.length,
            data: requests
        });

    } catch (error) {
        console.error("Get pickup requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load pickup requests."
        });
    }
});

module.exports = router;