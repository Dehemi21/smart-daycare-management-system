const express = require("express");
const { randomUUID } = require("crypto");
const bcrypt = require("bcryptjs");
const Staff = require("../models/Staff");

const router = express.Router();

const validateStaff = (
    name,
    employeeId,
    nic,
    position,
    phone,
    address,
    workStartDate,
    employmentStatus
) => {
    if (
        !name || !employeeId || !nic || !position ||
        !phone || !address || !workStartDate || !employmentStatus
    ) {
        return "All staff fields are required.";
    }

    if (!/^EMP[0-9]{3,}$/i.test(employeeId)) {
        return "Employee ID must be like EMP001.";
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        return "Phone number must contain exactly 10 digits.";
    }

    if (!/^([0-9]{9}[vVxX]|[0-9]{12})$/.test(nic)) {
        return "Invalid NIC number.";
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(workStartDate)) {
        return "Work start date must be YYYY-MM-DD.";
    }

    if (!["Active", "Inactive"].includes(employmentStatus)) {
        return "Employment status must be Active or Inactive.";
    }

    return null;
};

const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const validatePassword = (password) => {
    return (
        typeof password === "string" &&
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[^A-Za-z0-9]/.test(password)
    );
};

const checkDuplicates = async (employeeId, nic, email, excludeId = null) => {
    const conditions = [
        { employee_id: employeeId },
        { nic: nic }
    ];

    if (email) {
        conditions.push({ email: email });
    }

    const query = {
        $or: conditions
    };

    if (excludeId) {
        query.staff_id = { $ne: excludeId };
    }

    return await Staff.findOne(query);
};

// GET all staff
router.get("/", async (req, res) => {
    try {
        const staff = await Staff.find()
            .sort({ created_at: -1 })
            .lean();

        const formattedStaff = staff.map((item) => ({
            id: item.staff_id,
            name: item.name,
            employeeId: item.employee_id || item.employee_number || "",
            nic: item.nic || "",
            position: item.position,
            phone: item.phone || "",
            address: item.address || "",
            workStartDate: item.work_start_date || "",
            employmentStatus: item.employment_status || "Active",
            email: item.email || "",
            createdAt: item.created_at
        }));

        return res.json({
            success: true,
            count: formattedStaff.length,
            data: formattedStaff
        });
    } catch (error) {
        console.error("Get staff error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve staff records."
        });
    }
});

// POST create staff
router.post("/", async (req, res) => {
    try {
        const {
            name,
            employeeId,
            nic,
            position,
            phone,
            address,
            workStartDate,
            employmentStatus,
            email,
            password
        } = req.body;

        const cleanName = typeof name === "string" ? name.trim() : "";
        const cleanEmployeeId = typeof employeeId === "string"
            ? employeeId.trim().toUpperCase()
            : "";
        const cleanNic = typeof nic === "string" ? nic.trim() : "";
        const cleanPosition = typeof position === "string" ? position.trim() : "";
        const cleanPhone = typeof phone === "string" ? phone.trim() : "";
        const cleanAddress = typeof address === "string" ? address.trim() : "";
        const cleanEmail = typeof email === "string"
            ? email.trim().toLowerCase()
            : "";

        const validationError = validateStaff(
            cleanName,
            cleanEmployeeId,
            cleanNic,
            cleanPosition,
            cleanPhone,
            cleanAddress,
            workStartDate,
            employmentStatus
        );

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        if (cleanEmail && !validateEmail(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address."
            });
        }

        if (cleanEmail && !password) {
            return res.status(400).json({
                success: false,
                message: "Password is required when email is provided."
            });
        }

        if (password && !validatePassword(password)) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters, uppercase, lowercase, number and special character."
            });
        }

        const duplicate = await checkDuplicates(
            cleanEmployeeId,
            cleanNic,
            cleanEmail
        );

        if (duplicate) {
            return res.status(409).json({
                success: false,
                message: "Employee ID, NIC or email already exists."
            });
        }

        const passwordHash = password
            ? await bcrypt.hash(password, 12)
            : undefined;

        const newStaff = await Staff.create({
            staff_id: randomUUID(),
            name: cleanName,
            employee_id: cleanEmployeeId,
            employee_number: cleanEmployeeId,
            nic: cleanNic,
            position: cleanPosition,
            phone: cleanPhone,
            address: cleanAddress,
            work_start_date: workStartDate,
            employment_status: employmentStatus,
            ...(cleanEmail ? { email: cleanEmail } : {}),
            ...(passwordHash ? { password_hash: passwordHash } : {})
        });

        return res.status(201).json({
            success: true,
            message: "Staff member added successfully.",
            data: {
                id: newStaff.staff_id,
                name: newStaff.name,
                employeeId: newStaff.employee_id,
                nic: newStaff.nic,
                position: newStaff.position,
                phone: newStaff.phone,
                address: newStaff.address,
                workStartDate: newStaff.work_start_date,
                employmentStatus: newStaff.employment_status,
                email: newStaff.email || ""
            }
        });
    } catch (error) {
        console.error("Create staff error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Employee ID, NIC or email already exists."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to add staff member."
        });
    }
});

// PUT update staff
router.put("/:id", async (req, res) => {
    try {
        const existingStaff = await Staff.findOne({
            staff_id: req.params.id
        });

        if (!existingStaff) {
            return res.status(404).json({
                success: false,
                message: "Staff member not found."
            });
        }

        const {
            name,
            employeeId,
            nic,
            position,
            phone,
            address,
            workStartDate,
            employmentStatus,
            email,
            password
        } = req.body;

        const cleanName = typeof name === "string" ? name.trim() : "";
        const cleanEmployeeId = typeof employeeId === "string"
            ? employeeId.trim().toUpperCase()
            : "";
        const cleanNic = typeof nic === "string" ? nic.trim() : "";
        const cleanPosition = typeof position === "string" ? position.trim() : "";
        const cleanPhone = typeof phone === "string" ? phone.trim() : "";
        const cleanAddress = typeof address === "string" ? address.trim() : "";
        const cleanEmail = typeof email === "string"
            ? email.trim().toLowerCase()
            : "";

        const validationError = validateStaff(
            cleanName,
            cleanEmployeeId,
            cleanNic,
            cleanPosition,
            cleanPhone,
            cleanAddress,
            workStartDate,
            employmentStatus
        );

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        if (cleanEmail && !validateEmail(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address."
            });
        }

        if (password && !validatePassword(password)) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters, uppercase, lowercase, number and special character."
            });
        }

        const duplicate = await checkDuplicates(
            cleanEmployeeId,
            cleanNic,
            cleanEmail,
            req.params.id
        );

        if (duplicate) {
            return res.status(409).json({
                success: false,
                message: "Employee ID, NIC or email already exists."
            });
        }

        existingStaff.name = cleanName;
        existingStaff.employee_id = cleanEmployeeId;
        existingStaff.employee_number = cleanEmployeeId;
        existingStaff.nic = cleanNic;
        existingStaff.position = cleanPosition;
        existingStaff.phone = cleanPhone;
        existingStaff.address = cleanAddress;
        existingStaff.work_start_date = workStartDate;
        existingStaff.employment_status = employmentStatus;
        existingStaff.email = cleanEmail || undefined;

        if (password) {
            existingStaff.password_hash = await bcrypt.hash(password, 12);
        }

        await existingStaff.save();

        return res.json({
            success: true,
            message: "Staff member updated successfully.",
            data: {
                id: existingStaff.staff_id,
                name: existingStaff.name,
                employeeId: existingStaff.employee_id,
                nic: existingStaff.nic,
                position: existingStaff.position,
                phone: existingStaff.phone,
                address: existingStaff.address,
                workStartDate: existingStaff.work_start_date,
                employmentStatus: existingStaff.employment_status,
                email: existingStaff.email || ""
            }
        });
    } catch (error) {
        console.error("Update staff error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Employee ID, NIC or email already exists."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update staff member."
        });
    }
});

// DELETE staff
router.delete("/:id", async (req, res) => {
    try {
        const deletedStaff = await Staff.findOneAndDelete({
            staff_id: req.params.id
        });

        if (!deletedStaff) {
            return res.status(404).json({
                success: false,
                message: "Staff member not found."
            });
        }

        return res.json({
            success: true,
            message: "Staff member deleted successfully."
        });
    } catch (error) {
        console.error("Delete staff error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete staff member."
        });
    }
});

module.exports = router;