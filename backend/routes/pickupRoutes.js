
const express = require("express");
const { randomUUID } = require("crypto");

const PickupRequest = require("../models/PickupRequest");
const Staff = require("../models/Staff");

const { verifyToken } = require("../middleware/authMiddleware");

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

// GET ALL PICKUP REQUESTS - TEACHER / ADMIN
router.get("/requests", verifyToken, async (req, res) => {
    try {
        if (!["teacher", "admin"].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Teacher or admin access only."
            });
        }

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
            verifiedBy: item.verified_by || "",
            verifiedTeacherName: item.verified_teacher_name || "",
            verifiedAt: item.verified_at || null,
            verificationNotes: item.verification_notes || "",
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

// VERIFY PICKUP REQUEST - TEACHER / ADMIN
router.put("/verify/:id", verifyToken, async (req, res) => {
    try {
        if (!["teacher", "admin"].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Teacher or admin access only."
            });
        }

        const { status, verificationNotes } = req.body;

        if (!["Verified", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Verified or Rejected."
            });
        }

        const requestId = req.params.id;

        const conditions = [
            { legacy_id: requestId }
        ];

        if (/^[0-9a-fA-F]{24}$/.test(requestId)) {
            conditions.push({ _id: requestId });
        }

        const pickupRequest = await PickupRequest.findOne({
            $or: conditions
        });

        if (!pickupRequest) {
            return res.status(404).json({
                success: false,
                message: "Pickup request not found."
            });
        }

        let teacherName = "Administrator";
        let verifierId = req.user.mongoId || req.user.id || "";

        if (req.user.role === "teacher") {
            const teacher = await Staff.findOne({
                $or: [
                    ...(req.user.mongoId
                        ? [{ _id: req.user.mongoId }]
                        : []),
                    ...(req.user.staffId
                        ? [{ staff_id: req.user.staffId }]
                        : []),
                    ...(req.user.id
                        ? [{ staff_id: req.user.id }]
                        : [])
                ]
            });

            if (!teacher) {
                return res.status(404).json({
                    success: false,
                    message: "Teacher account not found."
                });
            }

            teacherName = teacher.name;
            verifierId = teacher.staff_id || teacher._id.toString();
        }

        pickupRequest.status = status;
        pickupRequest.verified_by = verifierId;
        pickupRequest.verified_teacher_name = teacherName;
        pickupRequest.verified_at = new Date();
        pickupRequest.verification_notes =
            verificationNotes
                ? String(verificationNotes).trim()
                : "";

        await pickupRequest.save();

        return res.status(200).json({
            success: true,
            message: `Pickup request ${status.toLowerCase()} successfully.`,
            data: {
                id: pickupRequest.legacy_id || pickupRequest._id.toString(),
                status: pickupRequest.status,
                verifiedBy: pickupRequest.verified_by,
                verifiedTeacherName: pickupRequest.verified_teacher_name,
                verifiedAt: pickupRequest.verified_at,
                verificationNotes: pickupRequest.verification_notes
            }
        });

    } catch (error) {
        console.error("Pickup verification error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to verify pickup request."
        });
    }
});

module.exports = router;
