const express = require("express");
const { protect } = require("../middleware/auth");
const LearningProgress = require("../models/LearningProgress");

const router = express.Router();
router.use(protect);

const serialize = (items) => {
  const byTechnology = new Map((items || []).map((item) => [item.technology, item.status]));
  const progress = LearningProgress.technologies.map((technology) => ({ technology, status: byTechnology.get(technology) || "Not Started" }));
  const completed = progress.filter((item) => item.status === "Completed").length;
  return { technologies: progress, completed, total: progress.length, overallPercentage: Math.round(completed / progress.length * 100) };
};

router.get("/", async (req, res, next) => {
  try {
    const record = await LearningProgress.findOne({ userId: req.user._id }).lean();
    return res.json(serialize(record?.items));
  } catch (error) { return next(error); }
});

router.put("/:technology", async (req, res, next) => {
  try {
    const { technology } = req.params;
    const { status } = req.body;
    if (!LearningProgress.technologies.includes(technology)) return res.status(400).json({ message: "Choose a supported learning technology." });
    if (!LearningProgress.statusValues.includes(status)) return res.status(400).json({ message: "Status must be Not Started, In Progress or Completed." });
    let record = await LearningProgress.findOne({ userId: req.user._id });
    if (!record) record = new LearningProgress({ userId: req.user._id });
    const item = record.items.find((entry) => entry.technology === technology);
    if (item) item.status = status;
    else record.items.push({ technology, status });
    await record.save();
    return res.json(serialize(record.items));
  } catch (error) { return next(error); }
});

module.exports = router;
