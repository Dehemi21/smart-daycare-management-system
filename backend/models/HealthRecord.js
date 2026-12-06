
const mongoose = require("mongoose");

const healthRecordSchema = new mongoose.Schema(
    {
        child_id: {
            type: String,
            required: true,
            trim: true,
            index: true
        },
        child_name: {
            type: String,
            required: true,
            trim: true
        },
        blood_group: {
            type: String,
            default: ""
        },
        allergies: {
            type: String,
            default: ""
        },
        medical_conditions: {
            type: String,
            default: ""
        },
        current_medications: {
            type: String,
            default: ""
        },
        emergency_contact: {
            type: String,
            default: ""
        },
        special_notes: {
            type: String,
            default: ""
        },
        recorded_by: {
            type: String,
            default: ""
        },
        recorded_by_name: {
            type: String,
            default: ""
        },
        recorded_by_role: {
            type: String,
            enum: ["teacher", "admin"],
            required: true
        }
    },
    {
        timestamps: {
            createdAt: "created_at",
            updatedAt: "updated_at"
        }
    }
);

module.exports = mongoose.model("HealthRecord", healthRecordSchema);

