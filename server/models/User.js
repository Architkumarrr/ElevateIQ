const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 8 },
    imageUrl: { type: String },
    industry: { type: String },   // e.g. "tech-software-development"
    careerInterests: { type: [String], default: [] },
    targetRole: { type: String, enum: ["", "Frontend Developer", "Backend Developer", "Full-Stack Developer"], default: "" },
    bio: { type: String },
    experience: { type: Number }, // years of experience
    skills: { type: [String], default: [] },
    state: { type: String },
    college: { type: String },
    education: { type: String },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
