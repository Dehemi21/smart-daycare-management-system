
const express = require("express");
const { randomUUID } = require("crypto");
const db = require("../database");
const {
    verifyToken,
    adminOnly,
    parentOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(verifyToken);

// ----------------------------------
// VALIDATION FUNCTIONS
// ----------------------------------

const isValidAmount = (amount) =>
    Number.isFinite(Number(amount)) && Number(amount) > 0;

const isValidMonth = (month) =>
    typeof month === "string" &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(month);

const isValidDate = (date) =>
    typeof date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(date));

const isValidStatus = (status) =>
    ["Paid", "Pending"].includes(status);

// ----------------------------------
// TEACHER PAYMENTS - ADMIN
// ----------------------------------

// GET ALL TEACHER PAYMENTS
router.get("/teacher", adminOnly, (req, res) => {
    try {
        const payments = db.prepare(`
            SELECT
                id,
                staff_id AS staffId,
                employee_id AS employeeId,
                teacher_name AS teacherName,
                salary_amount AS salaryAmount,
                payment_month AS paymentMonth,
                payment_date AS paymentDate,
                status,
                notes,
                created_at AS createdAt
            FROM teacher_payments
            ORDER BY payment_month DESC, created_at DESC
        `).all();

        res.json({
            success: true,
            payments
        });
    } catch (error) {
        console.error("Get teacher payments error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to load teacher payments."
        });
    }
});

// ADD TEACHER PAYMENT
router.post("/teacher", adminOnly, (req, res) => {
    try {
        const {
            employeeId,
            salaryAmount,
            paymentMonth,
            paymentDate,
            status = "Pending",
            notes = ""
        } = req.body;

        if (!employeeId || !isValidAmount(salaryAmount) ||
            !isValidMonth(paymentMonth) || !isValidStatus(status)) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid teacher payment details."
            });
        }

        if (paymentDate && !isValidDate(paymentDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment date."
            });
        }

        if (status === "Paid" && !paymentDate) {
            return res.status(400).json({
                success: false,
                message: "Payment date is required for Paid status."
            });
        }

        const staff = db.prepare(`
            SELECT id, employee_id, name
            FROM staff
            WHERE employee_id = ?
        `).get(employeeId);

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: "Teacher not found."
            });
        }

        const id = randomUUID();

        db.prepare(`
            INSERT INTO teacher_payments (
                id,
                staff_id,
                employee_id,
                teacher_name,
                salary_amount,
                payment_month,
                payment_date,
                status,
                notes
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            id,
            staff.id,
            staff.employee_id,
            staff.name,
            Number(salaryAmount),
            paymentMonth,
            paymentDate || null,
            status,
            notes
        );

        res.status(201).json({
            success: true,
            message: "Teacher salary payment saved successfully.",
            id
        });
    } catch (error) {
        console.error("Add teacher payment error:", error);

        if (error.message.includes("UNIQUE")) {
            return res.status(409).json({
                success: false,
                message: "A salary record already exists for this teacher and month."
            });
        }

        res.status(500).json({
            success: false,
            message: "Unable to save teacher payment."
        });
    }
});

// UPDATE TEACHER PAYMENT
router.put("/teacher/:id", adminOnly, (req, res) => {
    try {
        const { salaryAmount, paymentDate, status, notes } = req.body;

        const existing = db.prepare(`
            SELECT * FROM teacher_payments WHERE id = ?
        `).get(req.params.id);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Teacher payment record not found."
            });
        }

        const newAmount = salaryAmount !== undefined
            ? salaryAmount
            : existing.salary_amount;

        const newStatus = status !== undefined
            ? status
            : existing.status;

        const newDate = paymentDate !== undefined
            ? paymentDate
            : existing.payment_date;

        if (!isValidAmount(newAmount) || !isValidStatus(newStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid salary amount or payment status."
            });
        }

        if (newDate && !isValidDate(newDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment date."
            });
        }

        if (newStatus === "Paid" && !newDate) {
            return res.status(400).json({
                success: false,
                message: "Payment date is required for Paid status."
            });
        }

        db.prepare(`
            UPDATE teacher_payments
            SET salary_amount = ?,
                payment_date = ?,
                status = ?,
                notes = ?
            WHERE id = ?
        `).run(
            Number(newAmount),
            newDate || null,
            newStatus,
            notes !== undefined ? notes : existing.notes,
            req.params.id
        );

        res.json({
            success: true,
            message: "Teacher payment updated successfully."
        });
    } catch (error) {
        console.error("Update teacher payment error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to update teacher payment."
        });
    }
});

// DELETE TEACHER PAYMENT
router.delete("/teacher/:id", adminOnly, (req, res) => {
    try {
        const result = db.prepare(`
            DELETE FROM teacher_payments WHERE id = ?
        `).run(req.params.id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Teacher payment record not found."
            });
        }

        res.json({
            success: true,
            message: "Teacher payment deleted successfully."
        });
    } catch (error) {
        console.error("Delete teacher payment error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to delete teacher payment."
        });
    }
});

// ----------------------------------
// PARENT PAYMENTS - ADMIN
// ----------------------------------

// GET ALL PARENT PAYMENTS
router.get("/parent", adminOnly, (req, res) => {
    try {
        const payments = db.prepare(`
            SELECT
                id,
                child_id AS childId,
                child_name AS childName,
                parent_id AS parentId,
                parent_email AS parentEmail,
                fee_amount AS feeAmount,
                fee_month AS feeMonth,
                due_date AS dueDate,
                status,
                paid_at AS paidAt,
                payment_method AS paymentMethod,
                transaction_id AS transactionId,
                created_at AS createdAt
            FROM parent_payments
            ORDER BY fee_month DESC, created_at DESC
        `).all();

        res.json({
            success: true,
            payments
        });
    } catch (error) {
        console.error("Get parent payments error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to load parent payments."
        });
    }
});

// ADD PARENT DAYCARE FEE
router.post("/parent", adminOnly, (req, res) => {
    try {
        const {
            childId,
            feeAmount,
            feeMonth,
            dueDate
        } = req.body;

        if (!childId || !isValidAmount(feeAmount) ||
            !isValidMonth(feeMonth)) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid daycare fee details."
            });
        }

        if (dueDate && !isValidDate(dueDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid due date."
            });
        }

        const child = db.prepare(`
            SELECT child_id, child_name, parent_email
            FROM children
            WHERE child_id = ?
        `).get(childId);

        if (!child) {
            return res.status(404).json({
                success: false,
                message: "Child not found."
            });
        }

        const parent = db.prepare(`
            SELECT id
            FROM parents
            WHERE email = ?
        `).get(child.parent_email);

        const id = randomUUID();

        db.prepare(`
            INSERT INTO parent_payments (
                id,
                child_id,
                child_name,
                parent_id,
                parent_email,
                fee_amount,
                fee_month,
                due_date,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
        `).run(
            id,
            child.child_id,
            child.child_name,
            parent ? parent.id : null,
            child.parent_email,
            Number(feeAmount),
            feeMonth,
            dueDate || null
        );

        res.status(201).json({
            success: true,
            message: "Parent daycare fee saved successfully.",
            id
        });
    } catch (error) {
        console.error("Add parent payment error:", error);

        if (error.message.includes("UNIQUE")) {
            return res.status(409).json({
                success: false,
                message: "A daycare fee already exists for this child and month."
            });
        }

        res.status(500).json({
            success: false,
            message: "Unable to save parent daycare fee."
        });
    }
});

// UPDATE PARENT PAYMENT STATUS - ADMIN
router.put("/parent/:id", adminOnly, (req, res) => {
    try {
        const { status, paymentMethod = "Cash" } = req.body;

        if (!isValidStatus(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status."
            });
        }

        const existing = db.prepare(`
            SELECT id FROM parent_payments WHERE id = ?
        `).get(req.params.id);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Parent payment record not found."
            });
        }

        const paidAt = status === "Paid"
            ? new Date().toISOString()
            : null;

        const transactionId = status === "Paid"
            ? `ADMIN-${randomUUID()}`
            : "";

        db.prepare(`
            UPDATE parent_payments
            SET status = ?,
                paid_at = ?,
                payment_method = ?,
                transaction_id = ?
            WHERE id = ?
        `).run(
            status,
            paidAt,
            paymentMethod,
            transactionId,
            req.params.id
        );

        res.json({
            success: true,
            message: "Parent payment status updated successfully."
        });
    } catch (error) {
        console.error("Update parent payment error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to update parent payment."
        });
    }
});

// ----------------------------------
// PARENT SELF SERVICE
// ----------------------------------

// GET LOGGED-IN PARENT PAYMENTS
router.get("/parent/my", parentOnly, (req, res) => {
    try {
        const parentId = req.user.id;
        const email = req.user.email;

        const payments = db.prepare(`
            SELECT
                id,
                child_id AS childId,
                child_name AS childName,
                fee_amount AS feeAmount,
                fee_month AS feeMonth,
                due_date AS dueDate,
                status,
                paid_at AS paidAt,
                payment_method AS paymentMethod,
                transaction_id AS transactionId
            FROM parent_payments
            WHERE (parent_id = ? AND ? IS NOT NULL)
               OR (LOWER(parent_email) = LOWER(?))
            ORDER BY fee_month DESC
        `).all(parentId || null, parentId || null, email || "");

        res.json({
            success: true,
            payments
        });
    } catch (error) {
        console.error("Get my payments error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to load your payments."
        });
    }
});

// GET PARENT PAYMENT TRANSACTIONS
router.get("/parent/:id/transactions", parentOnly, (req, res) => {
    try {
        const payment = db.prepare(`
            SELECT id
            FROM parent_payments
            WHERE id = ?
              AND (
                  (parent_id = ? AND ? IS NOT NULL)
                  OR LOWER(parent_email) = LOWER(?)
              )
        `).get(
            req.params.id,
            req.user.id || null,
            req.user.id || null,
            req.user.email || ""
        );

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment record not found."
            });
        }

        const transactions = db.prepare(`
            SELECT
                id,
                amount,
                payment_method AS paymentMethod,
                gateway_transaction_id AS transactionId,
                status,
                created_at AS createdAt
            FROM payment_transactions
            WHERE parent_payment_id = ?
            ORDER BY created_at DESC
        `).all(req.params.id);

        res.json({
            success: true,
            transactions
        });
    } catch (error) {
        console.error("Get payment transactions error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to load payment transactions."
        });
    }
});

// CREATE PENDING PAYMENT TRANSACTION
router.post("/parent/:id/transactions", parentOnly, (req, res) => {
    try {
        const payment = db.prepare(`
            SELECT id, parent_id, parent_email, fee_amount, status
            FROM parent_payments
            WHERE id = ?
              AND (
                  (parent_id = ? AND ? IS NOT NULL)
                  OR LOWER(parent_email) = LOWER(?)
              )
        `).get(
            req.params.id,
            req.user.id || null,
            req.user.id || null,
            req.user.email || ""
        );

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment record not found."
            });
        }

        if (payment.status === "Paid") {
            return res.status(400).json({
                success: false,
                message: "This payment has already been paid."
            });
        }

        const id = randomUUID();

        db.prepare(`
            INSERT INTO payment_transactions (
                id,
                parent_payment_id,
                parent_id,
                amount,
                payment_method,
                status
            )
            VALUES (?, ?, ?, ?, 'PayHere', 'Pending')
        `).run(
            id,
            payment.id,
            payment.parent_id,
            payment.fee_amount
        );

        res.status(201).json({
            success: true,
            message: "Pending payment transaction created.",
            transactionId: id,
            amount: payment.fee_amount
        });
    } catch (error) {
        console.error("Create payment transaction error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to create payment transaction."
        });
    }
});

module.exports = router;
