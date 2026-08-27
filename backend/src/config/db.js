// This file's only job: connect to MongoDB Atlas using the connection
// string stored in the MONGODB_URI environment variable.

const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error(
      "MONGODB_URI is missing. Did you create a .env file from .env.example?"
    );
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("MongoDB Atlas connected successfully.");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    console.error(
      "Common causes: wrong password, IP not whitelisted in Atlas Network Access, or a typo in the connection string."
    );
    process.exit(1);
  }
}

module.exports = connectDB;
