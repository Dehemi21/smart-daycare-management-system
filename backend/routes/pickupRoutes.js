const express = require("express");
const { randomUUID } = require("crypto");
const PickupRequest = require("../models/PickupRequest");

const router = express.Router();

// CREATE PICKUP REQUEST
router.post("/request", async (req, res) => {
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

        const newRequest = await PickupRequest.create({
            legacy_id: randomUUID(),
            child_name: childName.trim(),
            guardian_name: guardianName.trim(),
            relationship: relationship.trim(),
            phone: phone.trim(),
            nic: nic.trim(),
            pickup_date: pickupDate,
            pickup_time: pickupTime,
            notes: notes ? String(notes).trim() : "",
            status: "Pending"
        });

        return res.status(201).json({
            success: true,
            message: "Pickup request submitted successfully.",
            data: {
                id: newRequest.legacy_id,
                childName: newRequest.child_name,
                guardianName: newRequest.guardian_name,
                relationship: newRequest.relationship,
                phone: newRequest.phone,
                nic: newRequest.nic,
                pickupDate: newRequest.pickup_date,
                pickupTime: newRequest.pickup_time,
                notes: newRequest.notes,
                status: newRequest.status
            }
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
router.get("/requests", async (req, res) => {
    try {
        const requests = await PickupRequest.find()
            .sort({ created_at: -1 })
            .lean();

        const formattedRequests = requests.map((item) => ({
            id: item.legacy_id || item._id.toString(),
            childName: item.child_name,
            guardianName: item.guardian_name,
            relationship: item.relationship,
            phone: item.phone,
            nic: item.nic,
            pickupDate: item.pickup_date,
            pickupTime: item.pickup_time,
            notes: item.notes,
            status: item.status,
            createdAt: item.created_at
        }));

        return res.status(200).json({
            success: true,
            count: formattedRequests.length,
            data: formattedRequests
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