const express = require("express");
const { randomUUID } = require("crypto");
const mongoose = require("mongoose");

const TeacherPayment = require("../models/TeacherPayment");
const ParentPayment = require("../models/ParentPayment");
const PaymentTransaction = require("../models/PaymentTransaction");
const Staff = require("../models/Staff");
const Child = require("../models/Child");
const Parent = require("../models/Parent");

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

const isValidDate = (date) => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsed = new Date(`${date}T00:00:00Z`);

    return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date;
};

const isValidStatus = (status) =>
    ["Paid", "Pending"].includes(status);

const publicId = (item) =>
    item.legacy_id || item._id.toString();

const findByPublicId = async (Model, id) => {
    const conditions = [{ legacy_id: id }];

    if (mongoose.Types.ObjectId.isValid(id)) {
        conditions.push({ _id: id });
    }

    return Model.findOne({ $or: conditions });
};

const getParentOwnershipFilter = (user) => {
    const conditions = [];

    if (user.email) {
        conditions.push({
            parent_email: String(user.email).toLowerCase()
        });
    }

    if (user.id && mongoose.Types.ObjectId.isValid(user.id)) {
        conditions.push({
            parent_id: user.id
        });
    }

    return conditions.length > 0 ? { $or: conditions } : null;
};

const findParentPaymentForUser = async (id, user) => {
    const ownership = getParentOwnershipFilter(user);

    if (!ownership) return null;

    const idConditions = [{ legacy_id: id }];

    if (mongoose.Types.ObjectId.isValid(id)) {
        idConditions.push({ _id: id });
    }

    return ParentPayment.findOne({
        $and: [
            { $or: idConditions },
            ownership
        ]
    });
};

// ----------------------------------
// TEACHER PAYMENTS - ADMIN
// ----------------------------------

// GET ALL TEACHER PAYMENTS
router.get("/teacher", adminOnly, async (req, res) => {
    try {
        const records = await TeacherPayment.find({})
            .sort({ payment_month: -1, created_at: -1 })
            .lean();

        const payments = records.map(item => ({
            id: publicId(item),
            staffId: item.staff_id,
            employeeId: item.employee_id,
            teacherName: item.teacher_name,
            salaryAmount: item.salary_amount,
            paymentMonth: item.payment_month,
            paymentDate: item.payment_date,
            status: item.status,
            notes: item.notes,
            createdAt: item.created_at
        }));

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
router.post("/teacher", adminOnly, async (req, res) => {
    try {
        const {
            employeeId,
            salaryAmount,
            paymentMonth,
            paymentDate,
            status = "Pending",
            notes = ""
        } = req.body;

        if (
            !employeeId ||
            !isValidAmount(salaryAmount) ||
            !isValidMonth(paymentMonth) ||
            !isValidStatus(status)
        ) {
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

        const staff = await Staff.findOne({
            employee_id: String(employeeId).trim()
        });

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: "Teacher not found."
            });
        }

        const payment = await TeacherPayment.create({
            legacy_id: randomUUID(),
            staff_id: staff.staff_id,
            employee_id: staff.employee_id,
            teacher_name: staff.name,
            salary_amount: Number(salaryAmount),
            payment_month: paymentMonth,
            payment_date: paymentDate || null,
            status,
            notes
        });

        res.status(201).json({
            success: true,
            message: "Teacher salary payment saved successfully.",
            id: publicId(payment)
        });

    } catch (error) {
        console.error("Add teacher payment error:", error);

        if (error.code === 11000) {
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
router.put("/teacher/:id", adminOnly, async (req, res) => {
    try {
        const { salaryAmount, paymentDate, status, notes } = req.body;

        const existing = await findByPublicId(
            TeacherPayment,
            req.params.id
        );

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

        existing.salary_amount = Number(newAmount);
        existing.payment_date = newDate || null;
        existing.status = newStatus;

        if (notes !== undefined) {
            existing.notes = notes;
        }

        await existing.save();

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
router.delete("/teacher/:id", adminOnly, async (req, res) => {
    try {
        const payment = await findByPublicId(
            TeacherPayment,
            req.params.id
        );

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Teacher payment record not found."
            });
        }

        await payment.deleteOne();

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
router.get("/parent", adminOnly, async (req, res) => {
    try {
        const records = await ParentPayment.find({})
            .sort({ fee_month: -1, created_at: -1 })
            .lean();

        const payments = records.map(item => ({
            id: publicId(item),
            childId: item.child_id,
            childName: item.child_name,
            parentId: item.parent_id
                ? item.parent_id.toString()
                : item.legacy_parent_id,
            parentEmail: item.parent_email,
            feeAmount: item.fee_amount,
            feeMonth: item.fee_month,
            dueDate: item.due_date,
            status: item.status,
            paidAt: item.paid_at,
            paymentMethod: item.payment_method,
            transactionId: item.transaction_id,
            createdAt: item.created_at
        }));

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
router.post("/parent", adminOnly, async (req, res) => {
    try {
        const {
            childId,
            feeAmount,
            feeMonth,
            dueDate
        } = req.body;

        if (
            !childId ||
            !isValidAmount(feeAmount) ||
            !isValidMonth(feeMonth)
        ) {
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

        const child = await Child.findOne({
            child_id: String(childId)
        });

        if (!child) {
            return res.status(404).json({
                success: false,
                message: "Child not found."
            });
        }

        const parent = child.parent_email
            ? await Parent.findOne({
                email: String(child.parent_email).toLowerCase()
            })
            : null;

        const payment = await ParentPayment.create({
            legacy_id: randomUUID(),
            child_id: child.child_id,
            child_name: child.child_name,
            parent_id: parent ? parent._id : null,
            legacy_parent_id: parent && parent.legacy_id
                ? Number(parent.legacy_id)
                : null,
            parent_email: child.parent_email
                ? String(child.parent_email).toLowerCase()
                : "",
            fee_amount: Number(feeAmount),
            fee_month: feeMonth,
            due_date: dueDate || null,
            status: "Pending"
        });

        res.status(201).json({
            success: true,
            message: "Parent daycare fee saved successfully.",
            id: publicId(payment)
        });

    } catch (error) {
        console.error("Add parent payment error:", error);

        if (error.code === 11000) {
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
router.put("/parent/:id", adminOnly, async (req, res) => {
    try {
        const { status, paymentMethod = "Cash" } = req.body;

        if (!isValidStatus(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status."
            });
        }

        const payment = await findByPublicId(
            ParentPayment,
            req.params.id
        );

        if (!payment) {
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
            : null;

        payment.status = status;
        payment.paid_at = paidAt;
        payment.payment_method = status === "Paid"
            ? paymentMethod
            : null;
        payment.transaction_id = transactionId;

        await payment.save();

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
router.get("/parent/my", parentOnly, async (req, res) => {
    try {
        const ownership = getParentOwnershipFilter(req.user);

        if (!ownership) {
            return res.status(400).json({
                success: false,
                message: "Parent account information is missing."
            });
        }

        const records = await ParentPayment.find(ownership)
            .sort({ fee_month: -1 })
            .lean();

        const payments = records.map(item => ({
            id: publicId(item),
            childId: item.child_id,
            childName: item.child_name,
            feeAmount: item.fee_amount,
            feeMonth: item.fee_month,
            dueDate: item.due_date,
            status: item.status,
            paidAt: item.paid_at,
            paymentMethod: item.payment_method,
            transactionId: item.transaction_id
        }));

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
router.get(
    "/parent/:id/transactions",
    parentOnly,
    async (req, res) => {
        try {
            const payment = await findParentPaymentForUser(
                req.params.id,
                req.user
            );

            if (!payment) {
                return res.status(404).json({
                    success: false,
                    message: "Payment record not found."
                });
            }

            const conditions = [
                { parent_payment_id: payment._id }
            ];

            conditions.push({
                legacy_parent_payment_id: publicId(payment)
            });

            const transactions = await PaymentTransaction.find({
                $or: conditions
            })
                .sort({ created_at: -1 })
                .lean();

            res.json({
                success: true,
                transactions: transactions.map(item => ({
                    id: publicId(item),
                    amount: item.amount,
                    paymentMethod: item.payment_method,
                    transactionId: item.gateway_transaction_id,
                    status: item.status,
                    createdAt: item.created_at
                }))
            });

        } catch (error) {
            console.error("Get payment transactions error:", error);

            res.status(500).json({
                success: false,
                message: "Unable to load payment transactions."
            });
        }
    }
);

// CREATE PENDING PAYMENT TRANSACTION
router.post(
    "/parent/:id/transactions",
    parentOnly,
    async (req, res) => {
        try {
            const payment = await findParentPaymentForUser(
                req.params.id,
                req.user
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

            const transaction = await PaymentTransaction.create({
                legacy_id: randomUUID(),
                parent_payment_id: payment._id,
                legacy_parent_payment_id: publicId(payment),
                parent_id: payment.parent_id || null,
                legacy_parent_id: payment.legacy_parent_id || null,
                amount: payment.fee_amount,
                payment_method: "PayHere",
                status: "Pending"
            });

            res.status(201).json({
                success: true,
                message: "Pending payment transaction created.",
                transactionId: publicId(transaction),
                amount: payment.fee_amount
            });

        } catch (error) {
            console.error("Create payment transaction error:", error);

            res.status(500).json({
                success: false,
                message: "Unable to create payment transaction."
            });
        }
    }
);

module.exports = router;