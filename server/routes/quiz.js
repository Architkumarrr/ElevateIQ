const express = require("express");
const Assessment = require("../models/Assessment");
const { protect } = require("../middleware/auth");
const quizBank = require("../lib/quizBank");

const router = express.Router();
router.use(protect);
const supportedCategories = Object.keys(quizBank);

async function requestGeminiQuiz(prompt) {
  const primaryModel = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const models = [...new Set([primaryModel, "gemini-3.6-flash"])];
  let lastStatus = 503;
  let lastMessage = "Gemini is temporarily unavailable.";

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 700 * attempt));
      let response;
      try {
        response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
          signal: AbortSignal.timeout(15000),
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.9, maxOutputTokens: 5000 },
          }),
        });
      } catch (error) {
        lastStatus = 504;
        lastMessage = error.name === "TimeoutError" || error.name === "AbortError" ? "Gemini request timed out." : "Could not reach Gemini.";
        console.warn(`Gemini request failed for ${model}: ${lastMessage}`);
        break;
      }

      if (response.ok) return response.json();
      const providerError = await response.json().catch(() => ({}));
      lastStatus = response.status;
      lastMessage = providerError.error?.message || response.statusText;
      console.warn(`Gemini request failed for ${model}: HTTP ${response.status} ${lastMessage}`);

      if (/api key not valid|api_key_invalid|invalid api key/i.test(lastMessage)) {
        const error = new Error("Gemini rejected the configured API key. Check GEMINI_API_KEY on the backend Render service.");
        error.status = 503;
        error.publicMessage = error.message;
        throw error;
      }
      if (![404, 429, 500, 502, 503, 504].includes(response.status)) break;
      if (response.status === 404) break;
    }
  }

  const error = new Error(`Gemini question generation failed (HTTP ${lastStatus}): ${lastMessage}`);
  error.status = lastStatus === 504 ? 504 : 503;
  error.publicMessage = lastStatus === 504
    ? "Gemini is taking too long to respond. Please try again."
    : "Google Gemini is temporarily busy. We retried with a backup model; please try again in a moment.";
  throw error;
}

router.get("/categories", (_req, res) => res.json(supportedCategories));

router.get("/improvement-plan", async (req, res, next) => {
  try {
    const attempts = await Assessment.find({ userId: req.user._id, status: { $ne: "in_progress" } }).sort({ createdAt: -1 }).select("category questions quizScore correctCount totalQuestions createdAt").lean();
    const topicsByCategory = Object.fromEntries(Object.entries(quizBank).map(([category, questions]) => [category, new Map(questions.map((question) => [question.question, question.topic]))]));
    const grouped = new Map();
    for (const attempt of attempts) {
      let group = grouped.get(attempt.category);
      if (!group) {
        group = { category: attempt.category, latestScore: attempt.quizScore, latestCorrect: attempt.correctCount, latestTotal: attempt.totalQuestions, latestDate: attempt.createdAt, attemptCount: 0, recentScores: [], topicTotals: new Map() };
        grouped.set(attempt.category, group);
      }
      group.attemptCount += 1;
      if (group.recentScores.length < 5) group.recentScores.push({ score: attempt.quizScore, date: attempt.createdAt });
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
      "Complexity Analysis": "Trace the algorithm with inputs of size 1, 2, 4 and 8, then count how the number of steps grows.",
      "Stacks and Queues": "Implement a stack and queue with arrays, then write down which end each operation uses.",
      Trees: "Draw a small binary tree and practice inorder, preorder and postorder traversal by hand.",
      Graphs: "Represent a small graph with an adjacency list and trace breadth-first search using a queue.",
      "Dynamic Programming": "Start with a recursive solution, identify repeated subproblems and build a memoization table.",
      "Keys and Constraints": "Design two related tables and mark primary, foreign and unique keys before writing sample rows.",
      "Transactions and ACID": "Walk through a money transfer example and explain atomicity, consistency, isolation and durability.",
      "SQL Queries": "Write SELECT queries using WHERE, GROUP BY and HAVING against a small sample table.",
      Normalization: "Split a table with repeated data into related tables and explain which update anomaly is removed.",
      Encapsulation: "Keep object fields private and expose validated methods for reading or changing their state.",
      Inheritance: "Sketch a base class and a child class, then identify which behavior is inherited or overridden.",
      Polymorphism: "Create two classes with the same method name and compare their behavior through a shared interface.",
      Abstraction: "Describe a feature using its public operations first, then hide the internal implementation details.",
      "Classes and Objects": "Model a familiar entity as a class, list its state, and create two objects with different values.",
      "Processes and Threads": "Compare a process and a thread by listing the resources each one shares or owns.",
      "CPU Scheduling": "Use a small set of process arrival and burst times to calculate round-robin waiting time.",
      "Memory Management": "Translate a few virtual addresses using a simple page table and identify page faults.",
      Deadlocks: "Use a resource-allocation graph to check whether processes are waiting in a cycle.",
      "Transport Layer": "Compare TCP and UDP for a file transfer, a live call and a short DNS lookup.",
      "DNS and Addressing": "Trace what happens from entering a domain name to resolving it to an IP address.",
      HTTP: "Inspect a request and response and explain the method, status code, headers and body.",
      "Network Security": "Compare plain HTTP with HTTPS and identify the role TLS plays in protecting a connection.",
    };
    const resources = { HTML: "https://developer.mozilla.org/en-US/docs/Web/HTML", CSS: "https://developer.mozilla.org/en-US/docs/Web/CSS", JavaScript: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", React: "https://react.dev/learn", "Node.js": "https://nodejs.org/en/learn", MongoDB: "https://www.mongodb.com/docs/", DSA: "https://opendsa-server.cs.vt.edu/ODSA/Books/Everything/html/", DBMS: "https://www.postgresql.org/docs/current/tutorial.html", OOP: "https://docs.oracle.com/javase/tutorial/java/concepts/", "Operating Systems": "https://pages.cs.wisc.edu/~remzi/OSTEP/", "Computer Networks": "https://developer.mozilla.org/en-US/docs/Web/HTTP" };
    const technologies = [...grouped.values()].map((group) => {
      const topics = [...group.topicTotals.values()].map((stat) => ({ ...stat, percentage: Math.round(stat.correct / stat.total * 100), status: stat.correct / stat.total < 0.7 ? "Improve" : stat.correct / stat.total >= 0.8 ? "Strong" : "Practice" }))
        .sort((a, b) => a.percentage - b.percentage);
      const weakTopics = topics.filter((item) => item.status === "Improve").map((item) => ({ ...item, suggestion: suggestions[item.topic] || `Review ${item.topic}, then retry questions on this topic.`, resourceUrl: resources[group.category] }));
      return { category: group.category, latestScore: group.latestScore, latestCorrect: group.latestCorrect, latestTotal: group.latestTotal, latestPercentage: group.latestScore, latestDate: group.latestDate, previousScore: group.recentScores[1]?.score ?? null, scoreChange: group.recentScores.length > 1 ? group.latestScore - group.recentScores[1].score : null, recentScores: group.recentScores, attempts: group.attemptCount, topics, weakTopics };
    });
    return res.json({ summary: { assessmentCount: attempts.length, technologyCount: technologies.length, topicCount: technologies.reduce((total, technology) => total + technology.topics.length, 0), weakTopicCount: technologies.reduce((total, technology) => total + technology.weakTopics.length, 0) }, rules: { improveBelowPercentage: 70, strongAtPercentage: 80, note: "Topic status uses your saved answers across attempts: below 70% = focus, 70–79% = practice, 80% or above = strong. Score change compares the latest attempt with the previous attempt in that category." }, technologies });
  } catch (error) { return next(error); }
});

router.get("/", async (req, res, next) => {
  try {
    const attempts = await Assessment.find({ userId: req.user._id, status: { $ne: "in_progress" } }).sort({ createdAt: -1 }).select("category questions quizScore correctCount totalQuestions improvementTip createdAt");
    return res.json(attempts);
  } catch (error) { return next(error); }
});

router.post("/generate", async (req, res, next) => {
  try {
    const category = String(req.body.category || "");
    const questionCount = Number(req.body.questionCount ?? 5);
    if (!quizBank[category]) return res.status(400).json({ message: `Choose a supported category: ${supportedCategories.join(", ")}.` });
    if (![5, 10].includes(questionCount)) return res.status(400).json({ message: "Question count must be 5 or 10." });
    if (!process.env.GEMINI_API_KEY) return res.status(503).json({ message: "Question generation is not configured. Add GEMINI_API_KEY to the backend environment and restart the server." });

    const previous = await Assessment.find({ userId: req.user._id, category, status: { $ne: "in_progress" } })
      .sort({ createdAt: -1 }).limit(5).select("questions.question").lean();
    const recentlyUsed = previous.flatMap((attempt) => (attempt.questions || []).map((item) => item.question)).slice(0, 30);
    const prompt = `Create exactly ${questionCount} distinct beginner-to-intermediate multiple-choice quiz questions for ${category}, suitable for a college web-development student. Vary the concepts and difficulty. Do not repeat or closely rephrase these questions from the student's recent attempts: ${JSON.stringify(recentlyUsed)}. Each question must have exactly 4 distinct options and exactly one correct option. Include a concise, educational explanation that explains the correct answer. Return only valid JSON in this shape: {"questions":[{"question":"...","topic":"...","options":["...","...","...","..."],"correctOption":0,"explanation":"..."}]}. correctOption is a zero-based integer. Do not include markdown fences.`;
    const providerData = await requestGeminiQuiz(prompt);
    const text = providerData.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
    let generated;
    try { generated = JSON.parse(text); } catch { return res.status(502).json({ message: "The question service returned an invalid quiz. Please try again." }); }
    const questions = generated?.questions;
    const validQuestions = Array.isArray(questions) && questions.length === questionCount && questions.every((item) =>
      typeof item.question === "string" && item.question.trim().length > 5 &&
      typeof item.topic === "string" && item.topic.trim().length > 0 &&
      Array.isArray(item.options) && item.options.length === 4 && item.options.every((option) => typeof option === "string" && option.trim()) &&
      new Set(item.options.map((option) => option.trim().toLowerCase())).size === 4 &&
      Number.isInteger(item.correctOption) && item.correctOption >= 0 && item.correctOption < 4 &&
      typeof item.explanation === "string" && item.explanation.trim().length > 0
    );
    if (!validQuestions || new Set(questions.map((item) => item.question.trim().toLowerCase())).size !== questionCount) {
      return res.status(502).json({ message: "The question service returned an incomplete quiz. Please try generating it again." });
    }

    const attempt = await Assessment.create({ userId: req.user._id, category, status: "in_progress", totalQuestions: questionCount, questions });
    return res.status(201).json({ assessmentId: attempt._id, category, questions: attempt.questions.map((item) => ({ id: item._id, question: item.question, topic: item.topic, options: item.options })) });
  } catch (error) {
    if (error.publicMessage) return res.status(error.status || 503).json({ message: error.publicMessage });
    if (error.name === "TimeoutError" || error.name === "AbortError") return res.status(504).json({ message: "Gemini is taking too long to respond. Please try again." });
    return next(error);
  }
});

router.post("/submit", async (req, res, next) => {
  try {
    const assessmentId = String(req.body.assessmentId || "");
    const answers = req.body.answers;
    if (!assessmentId || !Array.isArray(answers)) return res.status(400).json({ message: "Assessment and answers are required." });
    const attempt = await Assessment.findOne({ _id: assessmentId, userId: req.user._id });
    if (!attempt) return res.status(404).json({ message: "Assessment not found." });
    if (attempt.status !== "in_progress") return res.status(409).json({ message: "This assessment has already been submitted." });
    if (answers.length !== attempt.questions.length) return res.status(400).json({ message: "Submit one answer for every question." });
    const byId = new Map();
    for (const answer of answers) {
      const questionId = String(answer.questionId || "");
      const selectedOptionIndex = Number(answer.selectedOptionIndex);
      const question = attempt.questions.id(questionId);
      if (!question || byId.has(questionId) || !Number.isInteger(selectedOptionIndex) || selectedOptionIndex < 0 || selectedOptionIndex >= question.options.length) {
        return res.status(400).json({ message: "Answers contain a missing, duplicate or invalid question." });
      }
      byId.set(questionId, selectedOptionIndex);
    }

    const results = attempt.questions.map((question) => {
      const selectedOptionIndex = byId.get(String(question._id));
      const isCorrect = selectedOptionIndex === question.correctOption;
      question.userAnswer = question.options[selectedOptionIndex];
      question.isCorrect = isCorrect;
      return {
        question: question.question, topic: question.topic, options: question.options,
        userAnswer: question.userAnswer, correctAnswer: question.options[question.correctOption],
        explanation: question.explanation, isCorrect,
      };
    });
    const correctCount = results.filter((item) => item.isCorrect).length;
    const quizScore = Math.round((correctCount / attempt.questions.length) * 100);
    const improvementTip = quizScore >= 80
      ? "Great work. Keep practicing and review the concepts behind any missed answers."
      : `Review the ${attempt.category} fundamentals and retry this assessment to track your progress.`;
    attempt.status = "completed";
    attempt.quizScore = quizScore;
    attempt.correctCount = correctCount;
    attempt.improvementTip = improvementTip;
    await attempt.save();
    return res.status(201).json({
      _id: attempt._id,
      category: attempt.category,
      questions: results,
      correctCount,
      incorrectCount: attempt.questions.length - correctCount,
      totalQuestions: attempt.questions.length,
      quizScore,
      performanceLevel: quizScore >= 80 ? "Excellent" : quizScore >= 60 ? "Good progress" : "Keep practicing",
      improvementTip,
      createdAt: attempt.createdAt,
    });
  } catch (error) { return next(error); }
});

module.exports = router;
