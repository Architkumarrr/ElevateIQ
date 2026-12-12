const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required in server/.env.");
  return process.env.JWT_SECRET;
};

const protect = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Authentication required. Please sign in." });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (!mongoose.isValidObjectId(decoded.id)) {
      return res.status(401).json({ message: "Invalid session. Please sign in again." });
    }
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "Account not found. Please sign in again." });
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Session expired or invalid. Please sign in again." });
    }
    return next(error);
  }
};

module.exports = { protect, getJwtSecret };
