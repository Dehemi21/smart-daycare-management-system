
const mongoose = require("mongoose");

const scheduleSchema = new mongoose.Schema(
    {
        legacy_id: {
            type: String,
            unique: true,
            sparse: true
        },
        staff_id: {
            type: String,
            default: ""
        },
        staff_name: {
            type: String,
            required: true
        },
        classroom: {
            type: String,
            required: true
        },
        schedule: {
            type: String,
            default: ""
        },
        schedule_date: {
            type: String,
            default: ""
        },
        start_time: {
            type: String,
            default: ""
        },
        end_time: {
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

module.exports = mongoose.model("Schedule", scheduleSchema);
