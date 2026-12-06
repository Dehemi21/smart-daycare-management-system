
const jwt = require("jsonwebtoken");

// Verify JWT Token
function verifyToken(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
}

// Allow Admin Only
function adminOnly(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Admin access only."
        });
    }

    next();
}

// Allow Parent Only
function parentOnly(req, res, next) {
    if (!req.user || req.user.role !== "parent") {
        return res.status(403).json({
            success: false,
            message: "Parent access only."
        });
    }

    next();
}

module.exports = {
    verifyToken,
    adminOnly,
    parentOnly
};
