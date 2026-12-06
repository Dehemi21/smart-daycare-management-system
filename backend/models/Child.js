
const mongoose = require("mongoose");

const childSchema = new mongoose.Schema(
    {
        child_id: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        child_name: {
            type: String,
            required: true,
            trim: true
        },
        date_of_birth: String,
        gender: String,
        classroom: String,
        guardian_name: String,
        parent_email: {
            type: String,
            lowercase: true,
            trim: true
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
        mother_name: String,
        mother_phone: String,
        mother_nic: String,
        father_name: String,
        father_phone: String,
        father_nic: String,
        address: String
    },
    {
        timestamps: {
            createdAt: "created_at",
            updatedAt: "updated_at"
        }
    }
);

module.exports = mongoose.model("Child", childSchema);
