
const mongoose = require("mongoose");

const staffSchema = new mongoose.Schema(
    {
        staff_id: {
            type: String,
            required: true,
            unique: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        position: {
            type: String,
            required: true
        },
        phone: String,
        employee_number: String,
        employee_id: {
            type: String,
            unique: true,
            sparse: true
        },
        nic: String,
        address: String,
        work_start_date: String,
        employment_status: {
            type: String,
            default: "Active"
        },
        email: {
            type: String,
            lowercase: true,
            trim: true,
            sparse: true
        },
        password_hash: String
    },
    {
        timestamps: {
            createdAt: "created_at",
            updatedAt: "updated_at"
        }
    }
);

module.exports = mongoose.model("Staff", staffSchema);
