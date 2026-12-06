
const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
    {
        attendance_id: {
            type: String,
            required: true,
            unique: true
        },
        child_id: {
            type: String,
            required: true
        },
        child_name: {
            type: String,
            required: true
        },
        status: {
            type: String,
            required: true
        },
        marked_at: {
            type: String,
            default: Date.now
        }
    },
    {
        timestamps: {
            createdAt: "created_at",
            updatedAt: "updated_at"
        }
    }
);

attendanceSchema.index({ child_id: 1, marked_at: 1 });

module.exports = mongoose.model("Attendance", attendanceSchema);
