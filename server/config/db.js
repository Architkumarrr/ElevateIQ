const mongoose = require("mongoose");

const connectDB = async () => {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required. Add your MongoDB connection string to server/.env.");
  }

  await mongoose.connect(databaseUrl, { serverSelectionTimeoutMS: 10000 });
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
  return mongoose.connection;
};

module.exports = { connectDB };
