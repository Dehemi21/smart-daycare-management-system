
const mongoose = require("mongoose");

const dailyActivitySchema = new mongoose.Schema(
    {
        legacy_id: {
            type: String,
            unique: true,
            sparse: true
        },
        child_id: {
            type: String,
            required: true
        },
        activity_type: {
            type: String,
            required: true
        },
        description: {
            type: String,
            default: ""
        },
        photo: {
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

module.exports = mongoose.model("DailyActivity", dailyActivitySchema);
