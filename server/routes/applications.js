const express = require("express");
const mongoose = require("mongoose");
const JobApplication = require("../models/JobApplication");
const { protect } = require("../middleware/auth");

const router = express.Router();
router.use(protect);
const fields = ["companyName", "jobRole", "location", "jobDescription", "status", "contactName", "contactInfo", "salary", "appliedDate", "resumeUrl", "userNote"];
const getUpdates = (body) => Object.fromEntries(fields.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]));

router.get("/", async (req, res, next) => {
  try {
    const applications = await JobApplication.find({ userId: req.user._id }).sort({ appliedDate: -1, createdAt: -1 });
    return res.json(applications);
  } catch (error) { return next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const data = getUpdates(req.body);
    if (!String(data.companyName || "").trim() || !String(data.jobRole || "").trim()) {
      return res.status(400).json({ message: "Company name and job role are required." });
    }
    const application = await JobApplication.create({ ...data, companyName: data.companyName.trim(), jobRole: data.jobRole.trim(), userId: req.user._id });
    return res.status(201).json(application);
  } catch (error) { return next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid application ID." });
    const updates = getUpdates(req.body);
    if (updates.companyName !== undefined) updates.companyName = String(updates.companyName).trim();
    if (updates.jobRole !== undefined) updates.jobRole = String(updates.jobRole).trim();
    if (updates.companyName === "" || updates.jobRole === "") return res.status(400).json({ message: "Company name and job role cannot be empty." });
    const application = await JobApplication.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, { $set: updates }, { new: true, runValidators: true });
    if (!application) return res.status(404).json({ message: "Application not found." });
    return res.json(application);
  } catch (error) { return next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid application ID." });
    const application = await JobApplication.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!application) return res.status(404).json({ message: "Application not found." });
    return res.json({ message: "Application deleted successfully." });
  } catch (error) { return next(error); }
});

module.exports = router;
