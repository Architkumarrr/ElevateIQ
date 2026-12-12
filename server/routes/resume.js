const express = require("express");
const Resume = require("../models/Resume");
const { protect } = require("../middleware/auth");

const router = express.Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ userId: req.user._id });
    return res.json(resume);
  } catch (error) { return next(error); }
});

router.put("/", async (req, res, next) => {
  try {
    if (typeof req.body.content !== "string") return res.status(400).json({ message: "Resume content must be text." });
    if (req.body.content.length > 50000) return res.status(400).json({ message: "Resume content must be 50,000 characters or fewer." });
    const resume = await Resume.findOneAndUpdate(
      { userId: req.user._id },
      { $set: { content: req.body.content } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return res.json(resume);
  } catch (error) { return next(error); }
});

router.delete("/", async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndDelete({ userId: req.user._id });
    if (!resume) return res.status(404).json({ message: "Resume not found." });
    return res.json({ message: "Resume deleted successfully." });
  } catch (error) { return next(error); }
});

module.exports = router;
