const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    content: { type: String, default: "" }, // Markdown content
    atsScore: { type: Number },
    feedback: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);
