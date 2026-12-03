const jwt = require("jsonwebtoken");
const User = require("../models/User");
/* =========================
   PROTECT MIDDLEWARE
========================= */
exports.protect = async (req, res, next) => {
  try {
    const token =
      req.cookies?.token ||
      req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, token missing",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Re-check the user in DB so deleted/deactivated accounts and role
    // changes take effect immediately (not only after token expiry)
    const dbUser = await User.findById(decoded.id).select("role isActive");
    if (!dbUser || dbUser.isActive === false) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, account not available",
      });
    }

    req.user = {
      id: decoded.id,
      role: dbUser.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, token invalid",
    });
  }
};

/* =========================
   ROLE BASED AUTH
========================= */
exports.authorizeRoles = (...roles) => {
  return (req, res, next) => {
    const userRole = req.user.role.toUpperCase();
    const allowedRoles = roles.map(r => r.toUpperCase());

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    next();
  };
};

// middlewares/hasFlat.js


exports.hasFlat = async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (!user || !user.flat) {
    return res.status(403).json({
      success: false,
      message: "You cannot perform this action without a flat",
    });
  }
  next();
};