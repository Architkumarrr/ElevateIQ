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
    const [resumeCount, applicationCount, statusGroups, assessmentCount, latestAssessment, recentApps, recentAssessments, resume, learningProgress, assessmentScores] = await Promise.all([
      Resume.countDocuments({ userId }),
      JobApplication.countDocuments({ userId }),
      JobApplication.aggregate([{ $match: { userId } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
      Assessment.countDocuments({ userId, status: { $ne: "in_progress" } }),
      Assessment.findOne({ userId, status: { $ne: "in_progress" } }).sort({ createdAt: -1 }).select("category quizScore createdAt"),
      JobApplication.find({ userId }).sort({ createdAt: -1 }).limit(5).select("companyName jobRole status createdAt"),
      Assessment.find({ userId, status: { $ne: "in_progress" } }).sort({ createdAt: -1 }).limit(5).select("category quizScore createdAt"),
      Resume.findOne({ userId }).select("updatedAt"),
      LearningProgress.findOne({ userId }).lean(),
      Assessment.find({ userId, status: "completed" }).sort({ createdAt: -1 }).select("category quizScore createdAt").lean(),
    ]);

    const profileFields = [req.user.name, req.user.email, req.user.education, req.user.college, req.user.state, req.user.industry, req.user.skills?.length > 0, req.user.bio];
    const profileCompletion = Math.round((profileFields.filter(Boolean).length / profileFields.length) * 100);
    const learningByTechnology = new Map((learningProgress?.items || []).map((item) => [item.technology, item.status]));
    const learningTechnologies = LearningProgress.technologies.map((technology) => ({ technology, status: learningByTechnology.get(technology) || "Not Started" }));
    const learningPercentage = Math.round(learningTechnologies.filter((item) => item.status === "Completed").length / learningTechnologies.length * 100);
    const roleSkills = {
      "Frontend Developer": ["HTML", "CSS", "JavaScript", "React", "DSA", "OOP"],
      "Backend Developer": ["JavaScript", "Node.js", "MongoDB", "DBMS", "OOP", "DSA", "Computer Networks", "Operating Systems"],
      "Full-Stack Developer": ["HTML", "CSS", "JavaScript", "React", "Node.js", "MongoDB", "DSA", "DBMS", "OOP", "Computer Networks", "Operating Systems"],
    };
    const latestScores = new Map();
    for (const attempt of assessmentScores) if (!latestScores.has(attempt.category)) latestScores.set(attempt.category, attempt.quizScore);
    const targetRole = req.user.targetRole || "";
    const requiredSkills = roleSkills[targetRole] || [];
    const evaluatedSkills = requiredSkills.filter((skill) => latestScores.has(skill)).map((skill) => ({ skill, score: latestScores.get(skill) }));
    const careerFit = {
      targetRole,
      score: evaluatedSkills.length ? Math.round(evaluatedSkills.reduce((total, item) => total + item.score, 0) / evaluatedSkills.length) : null,
      assessedCount: evaluatedSkills.length,
      totalSkills: requiredSkills.length,
      coveragePercentage: requiredSkills.length ? Math.round(evaluatedSkills.length / requiredSkills.length * 100) : 0,
      skills: requiredSkills.map((skill) => {
        const score = latestScores.has(skill) ? latestScores.get(skill) : null;
        return { skill, score, status: score === null ? "Not assessed" : score < 70 ? "Needs practice" : score < 80 ? "Developing" : "Strong" };
      }),
      strengths: evaluatedSkills.filter((item) => item.score >= 80).sort((a, b) => b.score - a.score).slice(0, 3),
      focusAreas: requiredSkills.map((skill) => ({ skill, score: latestScores.has(skill) ? latestScores.get(skill) : null })).filter((item) => item.score === null || item.score < 70).slice(0, 4),
    };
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
      careerFit,
      recentActivities,
    });
  } catch (error) { return next(error); }
});

module.exports = router;
