const mongoose = require("mongoose");

const jobApplicationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    companyName: { type: String, required: true },
    jobRole: { type: String, required: true },
    location: { type: String, trim: true, maxlength: 120 },
    jobDescription: { type: String },
    status: {
      type: String,
      enum: ["APPLIED", "INTERVIEW_SCHEDULED", "OFFERED", "REJECTED"],
      default: "APPLIED",
    },
    contactName: { type: String },
    contactInfo: { type: String },
    salary: { type: Number },
    appliedDate: { type: Date, default: Date.now },
    resumeUrl: { type: String },
    userNote: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("JobApplication", jobApplicationSchema);
