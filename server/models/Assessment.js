const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  question: String,
  topic: String,
  options: [String],    // 4 MCQ options
  correctOption: Number,
  explanation: String,
  userAnswer: String,
  isCorrect: Boolean,
});

const assessmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, required: true },
    status: { type: String, enum: ["in_progress", "completed"], default: "completed" },
    questions: [questionSchema],
    quizScore: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 0 },
    improvementTip: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assessment", assessmentSchema);
