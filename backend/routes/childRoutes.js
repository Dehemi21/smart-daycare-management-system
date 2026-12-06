
const express = require("express");
const { randomUUID } = require("crypto");

const Child = require("../models/Child");
const Parent = require("../models/Parent");

const {
    verifyToken,
    adminOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[0-9]{10}$/;
const nicPattern = /^(?:[0-9]{9}[vVxX]|[0-9]{12})$/;

// REGISTER CHILD - ADMIN ONLY
router.post("/", verifyToken, adminOnly, async (req, res) => {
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

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth.trim()) ||
            Number.isNaN(Date.parse(dateOfBirth.trim()))
        ) {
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

        const normalizedEmail = parentEmail.trim().toLowerCase();

        const parent = await Parent.findOne({
            email: normalizedEmail
        });

        const childId = "DC-" + randomUUID()
            .replace(/-/g, "")
            .slice(0, 8)
            .toUpperCase();

        const child = await Child.create({
            child_id: childId,
            child_name: childName.trim(),
            date_of_birth: dateOfBirth.trim(),
            gender,
            classroom: classroom.trim(),
            guardian_name: guardianName.trim(),
            parent_email: normalizedEmail,
            parent_id: parent ? parent._id : null,
            legacy_parent_id: parent ? parent.legacy_id || null : null,
            mother_name: motherName.trim(),
            mother_phone: motherPhone.trim(),
            mother_nic: motherNic.trim().toUpperCase(),
            father_name: fatherName.trim(),
            father_phone: fatherPhone.trim(),
            father_nic: fatherNic.trim().toUpperCase(),
            address: address.trim()
        });

        return res.status(201).json({
            success: true,
            message: "Child registered successfully!",
            child: {
                childId: child.child_id,
                childName: child.child_name,
                dateOfBirth: child.date_of_birth,
                gender: child.gender,
                classroom: child.classroom,
                guardianName: child.guardian_name,
                parentEmail: child.parent_email,
                motherName: child.mother_name,
                motherPhone: child.mother_phone,
                motherNic: child.mother_nic,
                fatherName: child.father_name,
                fatherPhone: child.father_phone,
                fatherNic: child.father_nic,
                address: child.address
            }
        });

    } catch (error) {
        console.error("Child registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Child registration failed."
        });
    }
});


// GET ALL CHILDREN - ADMIN ONLY
router.get("/", verifyToken, adminOnly, async (req, res) => {
    try {
        const children = await Child.find({})
            .sort({ created_at: -1 })
            .lean();

        const formattedChildren = children.map(child => ({
            childId: child.child_id,
            childName: child.child_name,
            dateOfBirth: child.date_of_birth,
            gender: child.gender,
            classroom: child.classroom,
            guardianName: child.guardian_name,
            parentEmail: child.parent_email,
            motherName: child.mother_name,
            motherPhone: child.mother_phone,
            motherNic: child.mother_nic,
            fatherName: child.father_name,
            fatherPhone: child.father_phone,
            fatherNic: child.father_nic,
            address: child.address,
            createdAt: child.created_at
        }));

        return res.json({
            success: true,
            children: formattedChildren
        });

    } catch (error) {
        console.error("Get children error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve children."
        });
    }
});


// UPDATE CHILD DETAILS - ADMIN ONLY
router.put("/:childId", verifyToken, adminOnly, async (req, res) => {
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

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth.trim()) ||
            Number.isNaN(Date.parse(dateOfBirth.trim()))
        ) {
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

        const normalizedEmail = parentEmail.trim().toLowerCase();

        const parent = await Parent.findOne({
            email: normalizedEmail
        });

        const updatedChild = await Child.findOneAndUpdate(
            { child_id: childId },
            {
                $set: {
                    child_name: childName.trim(),
                    date_of_birth: dateOfBirth.trim(),
                    gender,
                    classroom: classroom.trim(),
                    guardian_name: motherName.trim(),
                    parent_email: normalizedEmail,
                    parent_id: parent ? parent._id : null,
                    legacy_parent_id: parent ? parent.legacy_id || null : null,
                    mother_name: motherName.trim(),
                    mother_phone: motherPhone.trim(),
                    mother_nic: motherNic.trim().toUpperCase(),
                    father_name: fatherName.trim(),
                    father_phone: fatherPhone.trim(),
                    father_nic: fatherNic.trim().toUpperCase(),
                    address: address.trim()
                }
            },
            { new: true, runValidators: true }
        );

        if (!updatedChild) {
            return res.status(404).json({
                success: false,
                message: "Child registration not found."
            });
        }

        return res.json({
            success: true,
            message: "Child details updated successfully!",
            childId: updatedChild.child_id
        });

    } catch (error) {
        console.error("Update child error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update child details."
        });
    }
});


// DELETE CHILD REGISTRATION - ADMIN ONLY
router.delete("/:childId", verifyToken, adminOnly, async (req, res) => {
    try {
        const child = await Child.findOneAndDelete({
            child_id: req.params.childId
        });

        if (!child) {
            return res.status(404).json({
                success: false,
                message: "Child registration not found."
            });
        }

        return res.json({
            success: true,
            message: "Child registration deleted successfully!",
            childId: child.child_id,
            childName: child.child_name
        });

    } catch (error) {
        console.error("Delete child error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete child registration."
        });
    }
});

module.exports = router;
