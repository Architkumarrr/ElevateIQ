const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect, getJwtSecret } = require("../middleware/auth");

const router = express.Router();
const issueToken = (id) => jwt.sign({ id: String(id) }, getJwtSecret(), { expiresIn: "7d" });
const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  imageUrl: user.imageUrl,
  industry: user.industry,
  careerInterests: user.careerInterests || [],
  targetRole: user.targetRole || "",
  bio: user.bio,
  experience: user.experience,
  skills: user.skills || [],
  state: user.state,
  college: user.college,
  education: user.education,
  createdAt: user.createdAt,
});

router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Enter a valid email address." });
    if (password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters." });
    if (await User.exists({ email })) return res.status(409).json({ message: "An account with this email already exists." });

    const user = await User.create({ name, email, password });
    return res.status(201).json({ ...publicUser(user), token: issueToken(user._id) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists." });
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) return res.status(400).json({ message: "Email and password are required." });
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    return res.json({ ...publicUser(user), token: issueToken(user._id) });
  } catch (error) {
    return next(error);
  }
});

router.get("/me", protect, (req, res) => res.json(publicUser(req.user)));
router.put("/profile", protect, async (req, res, next) => {
  try {
    const allowed = ["name", "email", "industry", "careerInterests", "targetRole", "bio", "experience", "skills", "state", "college", "education"];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (updates.name !== undefined) updates.name = String(updates.name).trim();
    if (updates.email !== undefined) updates.email = String(updates.email).trim().toLowerCase();
    if (updates.skills !== undefined && (!Array.isArray(updates.skills) || updates.skills.some((skill) => typeof skill !== "string"))) {
      return res.status(400).json({ message: "Skills must be a list of text values." });
    }
    if (updates.careerInterests !== undefined && (!Array.isArray(updates.careerInterests) || updates.careerInterests.some((item) => typeof item !== "string"))) {
      return res.status(400).json({ message: "Career interests must be a list of text values." });
    }
    if (updates.targetRole !== undefined && !["", "Frontend Developer", "Backend Developer", "Full-Stack Developer"].includes(updates.targetRole)) {
      return res.status(400).json({ message: "Choose a supported target role." });
    }
    if (updates.email && !/^\S+@\S+\.\S+$/.test(updates.email)) return res.status(400).json({ message: "Enter a valid email address." });
    if (!updates.name && req.body.name !== undefined) return res.status(400).json({ message: "Name cannot be empty." });

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true, context: "query" });
    return res.json({ user: publicUser(user), isOnboarded: Boolean(user.college && user.education) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "That email is already in use." });
    return next(error);
  }
});

// JWTs are stateless: logout is completed by clearing the token in the client.
router.post("/logout", protect, (req, res) => res.json({ message: "Logged out successfully." }));

module.exports = router;
