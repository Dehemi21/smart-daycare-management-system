
const mongoose = require("mongoose");

const parentSchema = new mongoose.Schema(
    {
        legacy_id: {
            type: Number,
            unique: true,
            sparse: true
        },
        full_name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password_hash: {
            type: String,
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

module.exports = mongoose.model("Parent", parentSchema);
