const mongoose = require("mongoose");

const technologies = ["HTML", "CSS", "JavaScript", "React", "Node.js", "MongoDB"];
const statusValues = ["Not Started", "In Progress", "Completed"];

const learningProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  items: {
    type: [{
      technology: { type: String, required: true, enum: technologies },
      status: { type: String, required: true, enum: statusValues, default: "Not Started" },
    }],
    default: () => technologies.map((technology) => ({ technology, status: "Not Started" })),
  },
}, { timestamps: true });

learningProgressSchema.statics.technologies = technologies;
learningProgressSchema.statics.statusValues = statusValues;

module.exports = mongoose.model("LearningProgress", learningProgressSchema);
