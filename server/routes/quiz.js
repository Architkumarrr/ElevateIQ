const express = require("express");
const Assessment = require("../models/Assessment");
const { protect } = require("../middleware/auth");
const quizBank = require("../lib/quizBank");

const router = express.Router();
router.use(protect);
const supportedCategories = Object.keys(quizBank);

router.get("/categories", (_req, res) => res.json(supportedCategories));

router.get("/improvement-plan", async (req, res, next) => {
  try {
    const attempts = await Assessment.find({ userId: req.user._id }).sort({ createdAt: -1 }).select("category questions quizScore correctCount totalQuestions createdAt").lean();
    const topicsByCategory = Object.fromEntries(Object.entries(quizBank).map(([category, questions]) => [category, new Map(questions.map((question) => [question.question, question.topic]))]));
    const grouped = new Map();
    for (const attempt of attempts) {
      let group = grouped.get(attempt.category);
      if (!group) {
        group = { category: attempt.category, latestScore: attempt.quizScore, latestCorrect: attempt.correctCount, latestTotal: attempt.totalQuestions, latestDate: attempt.createdAt, topicTotals: new Map() };
        grouped.set(attempt.category, group);
      }
      for (const item of attempt.questions || []) {
        const topic = item.topic || topicsByCategory[attempt.category]?.get(item.question);
        if (!topic) continue;
        const stat = group.topicTotals.get(topic) || { topic, correct: 0, total: 0 };
        stat.total += 1;
        if (item.isCorrect) stat.correct += 1;
        group.topicTotals.set(topic, stat);
      }
    }
    const suggestions = {
      "CSS Grid": "Build a two-column layout with CSS Grid, then make it collapse to one column on small screens.",
      Flexbox: "Create a navigation row and practice justify-content, align-items, wrapping, and gaps.",
      "Box Model": "Inspect padding, borders, and sizing in browser devtools; compare content-box and border-box.",
      "Responsive Design": "Add a media query and verify your page at narrow and wide viewport sizes.",
      "Selectors and Specificity": "Practice matching selectors and calculate their specificity before applying styles.",
      "Semantic HTML": "Refactor a page with landmark elements and check the resulting document structure.",
      "Forms and Accessibility": "Build a labeled form and test it using keyboard navigation.",
      "Variables and Scope": "Write small examples using let and const in nested blocks, then inspect their scope.",
      "Arrays and Methods": "Transform a small data array with map, filter, and reduce.",
      "Promises and Async": "Fetch a public endpoint with async/await and handle errors with try/catch.",
      "React Hooks and State": "Build a small counter or form using useState and event handlers.",
      "React Hooks and Effects": "Synchronize a component with an external value using useEffect and cleanup when needed.",
      "Components and Props": "Split a UI into parent and child components and pass display data through props.",
      "Node Runtime": "Run a small JavaScript file with Node and inspect process and module behavior.",
      "Express Middleware": "Add JSON parsing and a small validation middleware to an Express route.",
      "HTTP APIs": "Create a REST endpoint and return suitable HTTP status codes for success and errors.",
      "Documents and Collections": "Model a small collection and practice filtering documents by fields.",
      "Mongoose Models": "Define a Mongoose schema with required fields and validation, then create a record.",
      "MongoDB Updates": "Practice updating selected fields with $set and verify the resulting document.",
    };
    const resources = { HTML: "https://developer.mozilla.org/en-US/docs/Web/HTML", CSS: "https://developer.mozilla.org/en-US/docs/Web/CSS", JavaScript: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", React: "https://react.dev/learn", "Node.js": "https://nodejs.org/en/learn", MongoDB: "https://www.mongodb.com/docs/" };
    const technologies = [...grouped.values()].map((group) => {
      const topics = [...group.topicTotals.values()].map((stat) => ({ ...stat, percentage: Math.round(stat.correct / stat.total * 100), status: stat.correct / stat.total < 0.7 ? "Improve" : stat.correct / stat.total >= 0.8 ? "Strong" : "Practice" }))
        .sort((a, b) => a.percentage - b.percentage);
      const weakTopics = topics.filter((item) => item.status === "Improve").map((item) => ({ ...item, suggestion: suggestions[item.topic] || `Review ${item.topic}, then retry questions on this topic.`, resourceUrl: resources[group.category] }));
      return { category: group.category, latestScore: group.latestScore, latestCorrect: group.latestCorrect, latestTotal: group.latestTotal, latestPercentage: group.latestScore, latestDate: group.latestDate, topics, weakTopics };
    });
    return res.json({ rules: { improveBelowPercentage: 70, strongAtPercentage: 80, note: "Topic status uses saved question results: below 70% = improve, 70–79% = practice, 80% or above = strong." }, technologies });
  } catch (error) { return next(error); }
});

router.get("/", async (req, res, next) => {
  try {
    const attempts = await Assessment.find({ userId: req.user._id }).sort({ createdAt: -1 }).select("category questions quizScore correctCount totalQuestions improvementTip createdAt");
    return res.json(attempts);
  } catch (error) { return next(error); }
});

router.post("/generate", (req, res) => {
  const category = String(req.body.category || "");
  const questions = quizBank[category];
  if (!questions) return res.status(400).json({ message: `Choose a supported category: ${supportedCategories.join(", ")}.` });
  return res.json({ category, questions: questions.map(({ question, options, topic }, index) => ({ id: index, question, options, topic })) });
});

router.post("/submit", async (req, res, next) => {
  try {
    const category = String(req.body.category || "");
    const source = quizBank[category];
    const answers = req.body.answers;
    if (!source) return res.status(400).json({ message: "Choose a supported quiz category." });
    if (!Array.isArray(answers) || answers.length !== source.length) return res.status(400).json({ message: "Submit one answer for every question." });

    const byIndex = new Map();
    for (const answer of answers) {
      const questionIndex = Number(answer.questionIndex);
      const selectedOptionIndex = Number(answer.selectedOptionIndex);
      if (!Number.isInteger(questionIndex) || questionIndex < 0 || questionIndex >= source.length || byIndex.has(questionIndex)) {
        return res.status(400).json({ message: "Answers contain a missing, duplicate or invalid question." });
      }
      if (!Number.isInteger(selectedOptionIndex) || selectedOptionIndex < 0 || selectedOptionIndex >= source[questionIndex].options.length) {
        return res.status(400).json({ message: "Choose a valid option for each question." });
      }
      byIndex.set(questionIndex, selectedOptionIndex);
    }

    const results = source.map((question, index) => ({
      question: question.question,
      topic: question.topic,
      options: question.options,
      userAnswer: question.options[byIndex.get(index)],
      isCorrect: byIndex.get(index) === question.correct,
    }));
    const correctCount = results.filter((item) => item.isCorrect).length;
    const quizScore = Math.round((correctCount / source.length) * 100);
    const improvementTip = quizScore >= 80
      ? "Great work. Keep practicing and review the concepts behind any missed answers."
      : `Review the ${category} fundamentals and retry this assessment to track your progress.`;
    const attempt = await Assessment.create({
      userId: req.user._id,
      category,
      questions: results,
      quizScore,
      correctCount,
      totalQuestions: source.length,
      improvementTip,
    });
    return res.status(201).json({
      _id: attempt._id,
      category,
      questions: results,
      correctCount,
      incorrectCount: source.length - correctCount,
      totalQuestions: source.length,
      quizScore,
      performanceLevel: quizScore >= 80 ? "Excellent" : quizScore >= 60 ? "Good progress" : "Keep practicing",
      improvementTip,
      createdAt: attempt.createdAt,
    });
  } catch (error) { return next(error); }
});

module.exports = router;
