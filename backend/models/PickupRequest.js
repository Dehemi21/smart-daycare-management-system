
const mongoose = require("mongoose");

const pickupRequestSchema = new mongoose.Schema(
    {
        legacy_id: {
            type: String,
            unique: true,
            sparse: true
        },
        child_name: {
            type: String,
            required: true
        },
        guardian_name: {
            type: String,
            required: true
        },
        relationship: {
            type: String,
            default: ""
        },
        phone: {
            type: String,
            default: ""
        },
        nic: {
            type: String,
            default: ""
        },
        pickup_date: {
            type: String,
            required: true
        },
        pickup_time: {
            type: String,
            required: true
        },
        notes: {
            type: String,
            default: ""
        },
        status: {
            type: String,
            enum: ["Pending", "Verified", "Rejected"],
            default: "Pending"
        },

        // TEACHER PICKUP VERIFICATION
        verified_by: {
            type: String,
            default: ""
        },
        verified_teacher_name: {
            type: String,
            default: ""
        },
        verified_at: {
            type: Date,
            default: null
        },
        verification_notes: {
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

module.exports = mongoose.model("PickupRequest", pickupRequestSchema);
