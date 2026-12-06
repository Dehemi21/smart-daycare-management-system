
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectMongoDB = require("./mongoDatabase");

const pickupRoutes = require("./routes/pickupRoutes");
const dailyActivityRoutes = require("./routes/dailyActivityRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const guardianRoutes = require("./routes/guardianRoutes");
const authRoutes = require("./routes/authRoutes");
const staffRoutes = require("./routes/staffRoutes");
const scheduleRoutes = require("./routes/scheduleRoutes");
const childRoutes = require("./routes/childRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const healthRoutes = require("./routes/healthRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from .env file");
}

app.use(cors());
app.use(express.json());

app.use("/uploads", express.static("uploads"));

app.get("/", (req, res) => {
    res.send("Smart Daycare Backend is running!");
});

app.get("/api", (req, res) => {
    res.json({
        message: "Welcome to Smart Daycare Management System API"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/pickup", pickupRoutes);

app.use(
    "/api/daily-activities",
    (req, res, next) => {
        console.log("Daily Activity request:", req.method, req.url);
        next();
    },
    dailyActivityRoutes
);

app.use("/api/attendance", attendanceRoutes);
app.use("/api/guardians", guardianRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/children", childRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/health", healthRoutes);

const startServer = async () => {
    try {
        await connectMongoDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Smart Daycare Backend running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Backend startup failed:", error.message);
    }
};

startServer();
