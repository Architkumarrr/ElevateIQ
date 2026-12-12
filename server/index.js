const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { connectDB } = require("./config/db");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/resume", require("./routes/resume"));
app.use("/api/quiz", require("./routes/quiz"));
app.use("/api/applications", require("./routes/applications"));
app.use("/api/dashboard", require("./routes/dashboard"));
app.use("/api/learning-progress", require("./routes/learningProgress"));

app.get("/", (_req, res) => res.json({ message: "ElevateIQ API is running", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));
app.use((_req, res) => res.status(404).json({ message: "Route not found" }));
app.use((error, _req, res, _next) => {
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: Object.values(error.errors).map((item) => item.message).join(" ") });
  }
  if (error.name === "CastError") return res.status(400).json({ message: "Invalid record ID." });
  console.error(error);
  return res.status(500).json({ message: "Something went wrong. Please try again." });
});

const start = async () => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET is required and must be at least 32 characters.");
  }
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`ElevateIQ API listening on port ${port}`));
};

if (require.main === module) start().catch((error) => {
  console.error(`Unable to start ElevateIQ API: ${error.message}`);
  process.exit(1);
});

module.exports = { app, start };
