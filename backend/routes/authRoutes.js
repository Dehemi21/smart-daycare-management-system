const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../database");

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
        const passwordHash = await bcrypt.hash(password, 12);

        db.prepare(`
            INSERT INTO parents (full_name, email, password_hash)
            VALUES (?, ?, ?)
        `).run(fullName.trim(), normalizedEmail, passwordHash);

        res.status(201).json({
            success: true,
            message: "Parent account created successfully!"
        });

    } catch (error) {
        if (error.message.includes("UNIQUE constraint failed")) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        console.error("Parent registration error:", error);

        res.status(500).json({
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

        const parent = db.prepare(
            "SELECT * FROM parents WHERE email = ?"
        ).get(normalizedEmail);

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

        const token = jwt.sign(
            { id: parent.id, role: "parent" },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            success: true,
            message: "Login successful!",
            token,
            parent: {
                id: parent.id,
                fullName: parent.full_name,
                email: parent.email
            }
        });

    } catch (error) {
        console.error("Parent login error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});

// ===============================
// ADMIN REGISTRATION
// ===============================

// Registration is intended for initial admin setup.
// Do not expose this endpoint publicly in production.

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

        const passwordHash = await bcrypt.hash(password, 12);

        db.prepare(`
            INSERT INTO admins (full_name, email, password_hash)
            VALUES (?, ?, ?)
        `).run(fullName.trim(), normalizedEmail, passwordHash);

        res.status(201).json({
            success: true,
            message: "Admin account created successfully!"
        });

    } catch (error) {
        if (error.message.includes("UNIQUE constraint failed")) {
            return res.status(409).json({
                success: false,
                message: "This admin email is already registered."
            });
        }

        console.error("Admin registration error:", error);

        res.status(500).json({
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

        const admin = db.prepare(
            "SELECT * FROM admins WHERE email = ?"
        ).get(normalizedEmail);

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

        const token = jwt.sign(
            { id: admin.id, role: "admin" },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            success: true,
            message: "Admin login successful!",
            token,
            admin: {
                id: admin.id,
                fullName: admin.full_name,
                email: admin.email
            }
        });

    } catch (error) {
        console.error("Admin login error:", error);

        res.status(500).json({
            success: false,
            message: "Admin login failed."
        });
    }
});

module.exports = router;