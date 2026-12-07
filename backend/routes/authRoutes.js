
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Parent = require("../models/Parent");
const Child = require("../models/Child");
const Admin = require("../models/Admin");
const Staff = require("../models/Staff");

const router = express.Router();

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validPassword(password) {
    return (
        typeof password === "string" &&
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[^A-Za-z0-9]/.test(password)
    );
}

function isDuplicateKey(error) {
    return error && error.code === 11000;
}

function getPublicId(document) {
    return document.legacy_id || document._id.toString();
}

// Link children to the matching Parent account using email
async function linkParentChildren(parent) {
    const normalizedEmail = parent.email.trim().toLowerCase();

    const result = await Child.updateMany(
        {
            parent_email: normalizedEmail
        },
        {
            $set: {
                parent_id: parent._id,
                legacy_parent_id: parent.legacy_id || null
            }
        }
    );

    console.log(
        `Parent-child linking completed for ${normalizedEmail}. Matched: ${result.matchedCount}, Updated: ${result.modifiedCount}`
    );

    return result;
}

// ===============================
// PARENT REGISTRATION
// ===============================

router.post("/register", async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (
            typeof fullName !== "string" ||
            !fullName.trim() ||
            typeof email !== "string" ||
            !emailPattern.test(email.trim()) ||
            !validPassword(password)
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid name and email. Password must have at least 8 characters, uppercase, lowercase, a number and a special character."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingParent = await Parent.findOne({
            email: normalizedEmail
        });

        if (existingParent) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const newParent = await Parent.create({
            full_name: fullName.trim(),
            email: normalizedEmail,
            password_hash: passwordHash
        });

        // Automatically link children created by Admin
        await linkParentChildren(newParent);

        return res.status(201).json({
            success: true,
            message: "Parent account created successfully!"
        });

    } catch (error) {
        if (isDuplicateKey(error)) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        console.error("Parent registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
});

// ===============================
// PARENT LOGIN
// ===============================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            !emailPattern.test(email.trim()) ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const parent = await Parent.findOne({
            email: normalizedEmail
        });

        if (!parent) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            parent.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Also link children for parents who registered before this update
        await linkParentChildren(parent);

        const parentId = getPublicId(parent);

        const token = jwt.sign(
            {
                id: parentId,
                mongoId: parent._id.toString(),
                role: "parent"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.json({
            success: true,
            message: "Login successful!",
            token,
            parent: {
                id: parentId,
                fullName: parent.full_name,
                email: parent.email
            }
        });

    } catch (error) {
        console.error("Parent login error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});

// ===============================
// TEACHER LOGIN
// ===============================

router.post("/teacher/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            !emailPattern.test(email.trim()) ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const teacher = await Staff.findOne({
            email: normalizedEmail
        });

        if (!teacher) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (teacher.employment_status !== "Active") {
            return res.status(403).json({
                success: false,
                message: "Your staff account is inactive. Please contact the administrator."
            });
        }

        if (!teacher.password_hash) {
            return res.status(401).json({
                success: false,
                message: "Teacher login account is not configured. Please contact the administrator."
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            teacher.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const teacherId = teacher.staff_id || teacher._id.toString();

        const token = jwt.sign(
            {
                id: teacherId,
                mongoId: teacher._id.toString(),
                staffId: teacher.staff_id,
                role: "teacher"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.json({
            success: true,
            message: "Teacher login successful!",
            token,
            teacher: {
                id: teacherId,
                name: teacher.name,
                email: teacher.email,
                employeeId: teacher.employee_id,
                position: teacher.position
            }
        });

    } catch (error) {
        console.error("Teacher login error:", error);

        return res.status(500).json({
            success: false,
            message: "Teacher login failed."
        });
    }
});

// ===============================
// ADMIN REGISTRATION
// ===============================

// Restrict this endpoint before public production deployment.

router.post("/admin/register", async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (
            typeof fullName !== "string" ||
            !fullName.trim() ||
            typeof email !== "string" ||
            !emailPattern.test(email.trim()) ||
            !validPassword(password)
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid name and email. Password must have at least 8 characters, uppercase, lowercase, a number and a special character."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingAdmin = await Admin.findOne({
            email: normalizedEmail
        });

        if (existingAdmin) {
            return res.status(409).json({
                success: false,
                message: "This admin email is already registered."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await Admin.create({
            full_name: fullName.trim(),
            email: normalizedEmail,
            password_hash: passwordHash
        });

        return res.status(201).json({
            success: true,
            message: "Admin account created successfully!"
        });

    } catch (error) {
        if (isDuplicateKey(error)) {
            return res.status(409).json({
                success: false,
                message: "This admin email is already registered."
            });
        }

        console.error("Admin registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Admin registration failed."
        });
    }
});

// ===============================
// ADMIN LOGIN
// ===============================

router.post("/admin/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            !emailPattern.test(email.trim()) ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const admin = await Admin.findOne({
            email: normalizedEmail
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            admin.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const adminId = getPublicId(admin);

        const token = jwt.sign(
            {
                id: adminId,
                mongoId: admin._id.toString(),
                role: "admin"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.json({
            success: true,
            message: "Admin login successful!",
            token,
            admin: {
                id: adminId,
                fullName: admin.full_name,
                email: admin.email
            }
        });

    } catch (error) {
        console.error("Admin login error:", error);

        return res.status(500).json({
            success: false,
            message: "Admin login failed."
        });
    }
});

module.exports = router;
