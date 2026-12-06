
const mongoose = require("mongoose");

const teacherPaymentSchema = new mongoose.Schema(
    {
        legacy_id: {
            type: String,
            unique: true,
            sparse: true
        },
        staff_id: {
            type: String,
            default: null
        },
        employee_id: {
            type: String,
            required: true
        },
        teacher_name: {
            type: String,
            required: true
        },
        salary_amount: {
            type: Number,
            required: true,
            min: 0
        },
        payment_month: {
            type: String,
            required: true
        },
        payment_date: {
            type: String,
            default: null
        },
        status: {
            type: String,
            default: "Pending"
        },
        notes: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: {
            createdAt: "created_at",
            updatedAt: "updated_at"
        }
    }
);

teacherPaymentSchema.index(
    { employee_id: 1, payment_month: 1 },
    { unique: true }
);

module.exports = mongoose.model("TeacherPayment", teacherPaymentSchema);
