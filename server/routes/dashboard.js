const express = require("express");
const { protect } = require("../middleware/auth");
const Resume = require("../models/Resume");
const Assessment = require("../models/Assessment");
const JobApplication = require("../models/JobApplication");
const LearningProgress = require("../models/LearningProgress");

const router = express.Router();
router.get("/", protect, async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [resumeCount, applicationCount, statusGroups, assessmentCount, latestAssessment, recentApps, recentAssessments, resume, learningProgress] = await Promise.all([
      Resume.countDocuments({ userId }),
      JobApplication.countDocuments({ userId }),
      JobApplication.aggregate([{ $match: { userId } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
      Assessment.countDocuments({ userId, status: { $ne: "in_progress" } }),
      Assessment.findOne({ userId, status: { $ne: "in_progress" } }).sort({ createdAt: -1 }).select("category quizScore createdAt"),
      JobApplication.find({ userId }).sort({ createdAt: -1 }).limit(5).select("companyName jobRole status createdAt"),
      Assessment.find({ userId, status: { $ne: "in_progress" } }).sort({ createdAt: -1 }).limit(5).select("category quizScore createdAt"),
      Resume.findOne({ userId }).select("updatedAt"),
      LearningProgress.findOne({ userId }).lean(),
    ]);

    const profileFields = [req.user.name, req.user.email, req.user.education, req.user.college, req.user.state, req.user.industry, req.user.skills?.length > 0, req.user.bio];
    const profileCompletion = Math.round((profileFields.filter(Boolean).length / profileFields.length) * 100);
    const learningByTechnology = new Map((learningProgress?.items || []).map((item) => [item.technology, item.status]));
    const learningTechnologies = LearningProgress.technologies.map((technology) => ({ technology, status: learningByTechnology.get(technology) || "Not Started" }));
    const learningPercentage = Math.round(learningTechnologies.filter((item) => item.status === "Completed").length / learningTechnologies.length * 100);
    const recentActivities = [
      ...recentApps.map((item) => ({ type: "application", label: `${item.companyName} · ${item.jobRole}`, detail: item.status, date: item.createdAt })),
      ...recentAssessments.map((item) => ({ type: "assessment", label: `${item.category} assessment`, detail: `${item.quizScore}%`, date: item.createdAt })),
      ...(resume ? [{ type: "resume", label: "Resume updated", detail: "Resume builder", date: resume.updatedAt }] : []),
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

    return res.json({
      totals: { resumes: resumeCount, applications: applicationCount, assessments: assessmentCount },
      applicationsByStatus: Object.fromEntries(statusGroups.map(({ _id, count }) => [_id, count])),
      latestAssessment: latestAssessment ? { category: latestAssessment.category, score: latestAssessment.quizScore, date: latestAssessment.createdAt } : null,
      profileCompletion,
      learningProgress: { technologies: learningTechnologies, overallPercentage: learningPercentage },
      recentActivities,
    });
  } catch (error) { return next(error); }
});

module.exports = router;
