
const express = require("express");
const { randomUUID } = require("crypto");
const db = require("../database");

const router = express.Router();

// VALIDATE STAFF DETAILS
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
    const fields = [
        name,
        employeeId,
        nic,
        position,
        phone,
        address,
        workStartDate,
        employmentStatus
    ];

    if (!fields.every(value => typeof value === "string")) {
        return "Please enter valid staff details.";
    }

    if (fields.some(value => !value.trim())) {
        return "All staff details are required.";
    }

    if (!/^EMP[0-9]{3,}$/.test(employeeId.trim().toUpperCase())) {
        return "Employee ID must follow the format EMP001.";
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
        return "Phone number must contain exactly 10 digits.";
    }

    const cleanNIC = nic.trim().toUpperCase();

    if (!/^([0-9]{9}[VX]|[0-9]{12})$/.test(cleanNIC)) {
        return "Enter a valid Sri Lankan NIC number.";
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(workStartDate.trim())) {
        return "Enter a valid work start date.";
    }

    if (!["Active", "Inactive"].includes(employmentStatus.trim())) {
        return "Employment status must be Active or Inactive.";
    }

    return null;
};

// CHECK DUPLICATE EMPLOYEE ID AND NIC
const checkDuplicates = (employeeId, nic, currentId = null) => {
    const existingEmployee = db.prepare(`
        SELECT id FROM staff
        WHERE UPPER(employee_id) = UPPER(?)
        AND id != ?
    `).get(employeeId, currentId || "");

    if (existingEmployee) {
        return "This Employee ID is already registered.";
    }

    const existingNIC = db.prepare(`
        SELECT id FROM staff
        WHERE UPPER(nic) = UPPER(?)
        AND id != ?
    `).get(nic, currentId || "");

    if (existingNIC) {
        return "This NIC Number is already registered.";
    }

    return null;
};

// GET ALL STAFF
router.get("/", (req, res) => {
    try {
        const staffMembers = db.prepare(`
            SELECT
                id,
                name,
                employee_id AS employeeId,
                nic,
                position,
                phone,
                address,
                work_start_date AS workStartDate,
                employment_status AS employmentStatus,
                created_at AS createdAt
            FROM staff
            ORDER BY created_at DESC
        `).all();

        res.json({
            success: true,
            count: staffMembers.length,
            data: staffMembers
        });

    } catch (error) {
        console.error("Get staff error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load staff records."
        });
    }
});

// ADD NEW STAFF
router.post("/", (req, res) => {
    try {
        const {
            name,
            employeeId,
            nic,
            position,
            phone,
            address,
            workStartDate,
            employmentStatus
        } = req.body;

        const validationError = validateStaff(
            name,
            employeeId,
            nic,
            position,
            phone,
            address,
            workStartDate,
            employmentStatus
        );

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const cleanEmployeeId = employeeId.trim().toUpperCase();
        const cleanNIC = nic.trim().toUpperCase();

        const duplicateError = checkDuplicates(
            cleanEmployeeId,
            cleanNIC
        );

        if (duplicateError) {
            return res.status(409).json({
                success: false,
                message: duplicateError
            });
        }

        const newStaff = {
            id: randomUUID(),
            name: name.trim(),
            employeeId: cleanEmployeeId,
            nic: cleanNIC,
            position: position.trim(),
            phone: phone.trim(),
            address: address.trim(),
            workStartDate: workStartDate.trim(),
            employmentStatus: employmentStatus.trim()
        };

        db.prepare(`
            INSERT INTO staff (
                id,
                name,
                employee_id,
                nic,
                position,
                phone,
                address,
                work_start_date,
                employment_status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            newStaff.id,
            newStaff.name,
            newStaff.employeeId,
            newStaff.nic,
            newStaff.position,
            newStaff.phone,
            newStaff.address,
            newStaff.workStartDate,
            newStaff.employmentStatus
        );

        res.status(201).json({
            success: true,
            message: "Staff record saved successfully.",
            data: newStaff
        });

    } catch (error) {
        console.error("Staff save error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to save staff record."
        });
    }
});

// UPDATE STAFF
router.put("/:id", (req, res) => {
    try {
        const {
            name,
            employeeId,
            nic,
            position,
            phone,
            address,
            workStartDate,
            employmentStatus
        } = req.body;

        const { id } = req.params;

        const validationError = validateStaff(
            name,
            employeeId,
            nic,
            position,
            phone,
            address,
            workStartDate,
            employmentStatus
        );

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const existingStaff = db.prepare(`
            SELECT id FROM staff WHERE id = ?
        `).get(id);

        if (!existingStaff) {
            return res.status(404).json({
                success: false,
                message: "Staff record not found."
            });
        }

        const cleanEmployeeId = employeeId.trim().toUpperCase();
        const cleanNIC = nic.trim().toUpperCase();

        const duplicateError = checkDuplicates(
            cleanEmployeeId,
            cleanNIC,
            id
        );

        if (duplicateError) {
            return res.status(409).json({
                success: false,
                message: duplicateError
            });
        }

        db.prepare(`
            UPDATE staff
            SET
                name = ?,
                employee_id = ?,
                nic = ?,
                position = ?,
                phone = ?,
                address = ?,
                work_start_date = ?,
                employment_status = ?
            WHERE id = ?
        `).run(
            name.trim(),
            cleanEmployeeId,
            cleanNIC,
            position.trim(),
            phone.trim(),
            address.trim(),
            workStartDate.trim(),
            employmentStatus.trim(),
            id
        );

        res.json({
            success: true,
            message: "Staff record updated successfully."
        });

    } catch (error) {
        console.error("Staff update error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update staff record."
        });
    }
});

// DELETE STAFF
router.delete("/:id", (req, res) => {
    try {
        const result = db.prepare(`
            DELETE FROM staff WHERE id = ?
        `).run(req.params.id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Staff record not found."
            });
        }

        res.json({
            success: true,
            message: "Staff record deleted successfully."
        });

    } catch (error) {
        console.error("Staff delete error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete staff record."
        });
    }
});

module.exports = router;
