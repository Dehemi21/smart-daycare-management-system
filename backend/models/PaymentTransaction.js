
const mongoose = require("mongoose");

const paymentTransactionSchema = new mongoose.Schema(
    {
        legacy_id: {
            type: String,
            unique: true,
            sparse: true
        },
        parent_payment_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ParentPayment",
            default: null
        },
        legacy_parent_payment_id: {
            type: String,
            default: null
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
        amount: {
            type: Number,
            required: true,
            min: 0
        },
        payment_method: {
            type: String,
            default: ""
        },
        gateway_transaction_id: {
            type: String,
            default: null
        },
        status: {
            type: String,
            default: "Pending"
        },
        gateway_response: {
            type: mongoose.Schema.Types.Mixed,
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

module.exports = mongoose.model(
    "PaymentTransaction",
    paymentTransactionSchema
);
