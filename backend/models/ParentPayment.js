
const mongoose = require("mongoose");

const parentPaymentSchema = new mongoose.Schema(
    {
        legacy_id: {
            type: String,
            unique: true,
            sparse: true
        },
        child_id: {
            type: String,
            default: null
        },
        child_name: {
            type: String,
            required: true
        },
        parent_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Parent",
            default: null
        },
        legacy_parent_id: {
            type: Number,
            default: null
        },
        parent_email: {
            type: String,
            default: ""
        },
        fee_amount: {
            type: Number,
            required: true,
            min: 0
        },
        fee_month: {
            type: String,
            required: true
        },
        due_date: {
            type: String,
            default: null
        },
        status: {
            type: String,
            default: "Pending"
        },
        paid_at: {
            type: String,
            default: null
        },
        payment_method: {
            type: String,
            default: null
        },
        transaction_id: {
            type: String,
            default: null
        }
    },
    {
        timestamps: {
            createdAt: "created_at",
            updatedAt: "updated_at"
        }
    }
);

parentPaymentSchema.index(
    { child_id: 1, fee_month: 1 },
    {
        unique: true,
        partialFilterExpression: {
            child_id: { $type: "string" }
        }
    }
);

module.exports = mongoose.model("ParentPayment", parentPaymentSchema);
