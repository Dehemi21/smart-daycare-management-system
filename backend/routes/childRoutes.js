
const express = require("express");
const { randomUUID } = require("crypto");
const db = require("../database");

const {
    verifyToken,
    adminOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[0-9]{10}$/;
const nicPattern = /^(?:[0-9]{9}[vVxX]|[0-9]{12})$/;

// REGISTER CHILD - ADMIN ONLY
router.post("/", verifyToken, adminOnly, (req, res) => {
    try {
        const {
            childName,
            dateOfBirth,
            gender,
            classroom,
            guardianName,
            parentEmail,
            motherName,
            motherPhone,
            motherNic,
            fatherName,
            fatherPhone,
            fatherNic,
            address
        } = req.body;

        const requiredFields = [
            childName, dateOfBirth, gender, classroom,
            guardianName, parentEmail, motherName,
            motherPhone, motherNic, fatherName,
            fatherPhone, fatherNic, address
        ];

        if (requiredFields.some(
            value => typeof value !== "string" || !value.trim()
        )) {
            return res.status(400).json({
                success: false,
                message: "Please provide all child and family details."
            });
        }

        if (!["Male", "Female", "Other"].includes(gender)) {
            return res.status(400).json({
                success: false,
                message: "Invalid gender."
            });
        }

        if (!emailPattern.test(parentEmail.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid parent email."
            });
        }

        if (
            !phonePattern.test(motherPhone.trim()) ||
            !phonePattern.test(fatherPhone.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid 10-digit phone numbers."
            });
        }

        if (
            !nicPattern.test(motherNic.trim()) ||
            !nicPattern.test(fatherNic.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid NIC numbers."
            });
        }

        const childId = "DC-" + randomUUID()
            .replace(/-/g, "")
            .slice(0, 8)
            .toUpperCase();

        const normalizedEmail = parentEmail.trim().toLowerCase();

        const parent = db.prepare(`
            SELECT id FROM parents WHERE email = ?
        `).get(normalizedEmail);

        db.prepare(`
            INSERT INTO children (
                child_id, child_name, date_of_birth, gender,
                classroom, guardian_name, parent_email, parent_id,
                mother_name, mother_phone, mother_nic,
                father_name, father_phone, father_nic, address
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            childId,
            childName.trim(),
            dateOfBirth.trim(),
            gender,
            classroom.trim(),
            guardianName.trim(),
            normalizedEmail,
            parent ? parent.id : null,
            motherName.trim(),
            motherPhone.trim(),
            motherNic.trim().toUpperCase(),
            fatherName.trim(),
            fatherPhone.trim(),
            fatherNic.trim().toUpperCase(),
            address.trim()
        );

        res.status(201).json({
            success: true,
            message: "Child registered successfully!",
            child: {
                childId,
                childName: childName.trim(),
                dateOfBirth: dateOfBirth.trim(),
                gender,
                classroom: classroom.trim(),
                guardianName: guardianName.trim(),
                parentEmail: normalizedEmail,
                motherName: motherName.trim(),
                motherPhone: motherPhone.trim(),
                motherNic: motherNic.trim().toUpperCase(),
                fatherName: fatherName.trim(),
                fatherPhone: fatherPhone.trim(),
                fatherNic: fatherNic.trim().toUpperCase(),
                address: address.trim()
            }
        });

    } catch (error) {
        console.error("Child registration error:", error);

        res.status(500).json({
            success: false,
            message: "Child registration failed."
        });
    }
});


// GET ALL CHILDREN - ADMIN ONLY
router.get("/", verifyToken, adminOnly, (req, res) => {
    try {
        const children = db.prepare(`
            SELECT
                child_id AS childId,
                child_name AS childName,
                date_of_birth AS dateOfBirth,
                gender,
                classroom,
                guardian_name AS guardianName,
                parent_email AS parentEmail,
                mother_name AS motherName,
                mother_phone AS motherPhone,
                mother_nic AS motherNic,
                father_name AS fatherName,
                father_phone AS fatherPhone,
                father_nic AS fatherNic,
                address,
                created_at AS createdAt
            FROM children
            ORDER BY created_at DESC
        `).all();

        res.json({
            success: true,
            children
        });

    } catch (error) {
        console.error("Get children error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve children."
        });
    }
});


// UPDATE CHILD DETAILS - ADMIN ONLY
router.put("/:childId", verifyToken, adminOnly, (req, res) => {
    try {
        const childId = req.params.childId;

        const {
            childName,
            dateOfBirth,
            gender,
            classroom,
            motherName,
            motherPhone,
            motherNic,
            fatherName,
            fatherPhone,
            fatherNic,
            address,
            parentEmail
        } = req.body;

        const requiredFields = [
            childName, dateOfBirth, gender, classroom,
            motherName, motherPhone, motherNic,
            fatherName, fatherPhone, fatherNic,
            address, parentEmail
        ];

        if (requiredFields.some(
            value => typeof value !== "string" || !value.trim()
        )) {
            return res.status(400).json({
                success: false,
                message: "Please provide all child and family details."
            });
        }

        if (!["Male", "Female", "Other"].includes(gender)) {
            return res.status(400).json({
                success: false,
                message: "Invalid gender."
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth.trim())) {
            return res.status(400).json({
                success: false,
                message: "Date of birth must use YYYY-MM-DD format."
            });
        }

        if (!emailPattern.test(parentEmail.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid parent email."
            });
        }

        if (
            !phonePattern.test(motherPhone.trim()) ||
            !phonePattern.test(fatherPhone.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid 10-digit phone numbers."
            });
        }

        if (
            !nicPattern.test(motherNic.trim()) ||
            !nicPattern.test(fatherNic.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid NIC numbers."
            });
        }

        const existingChild = db.prepare(`
            SELECT child_id FROM children WHERE child_id = ?
        `).get(childId);

        if (!existingChild) {
            return res.status(404).json({
                success: false,
                message: "Child registration not found."
            });
        }

        const normalizedEmail = parentEmail.trim().toLowerCase();

        const parent = db.prepare(`
            SELECT id FROM parents WHERE email = ?
        `).get(normalizedEmail);

        db.prepare(`
            UPDATE children SET
                child_name = ?,
                date_of_birth = ?,
                gender = ?,
                classroom = ?,
                guardian_name = ?,
                parent_email = ?,
                parent_id = ?,
                mother_name = ?,
                mother_phone = ?,
                mother_nic = ?,
                father_name = ?,
                father_phone = ?,
                father_nic = ?,
                address = ?
            WHERE child_id = ?
        `).run(
            childName.trim(),
            dateOfBirth.trim(),
            gender,
            classroom.trim(),
            motherName.trim(),
            normalizedEmail,
            parent ? parent.id : null,
            motherName.trim(),
            motherPhone.trim(),
            motherNic.trim().toUpperCase(),
            fatherName.trim(),
            fatherPhone.trim(),
            fatherNic.trim().toUpperCase(),
            address.trim(),
            childId
        );

        res.json({
            success: true,
            message: "Child details updated successfully!",
            childId
        });

    } catch (error) {
        console.error("Update child error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update child details."
        });
    }
});


// DELETE CHILD REGISTRATION - ADMIN ONLY
router.delete("/:childId", verifyToken, adminOnly, (req, res) => {
    try {
        const childId = req.params.childId;

        const child = db.prepare(`
            SELECT child_id, child_name
            FROM children
            WHERE child_id = ?
        `).get(childId);

        if (!child) {
            return res.status(404).json({
                success: false,
                message: "Child registration not found."
            });
        }

        db.prepare(`
            DELETE FROM children WHERE child_id = ?
        `).run(childId);

        res.json({
            success: true,
            message: "Child registration deleted successfully!",
            childId: child.child_id,
            childName: child.child_name
        });

    } catch (error) {
        console.error("Delete child error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete child registration."
        });
    }
});

module.exports = router;
