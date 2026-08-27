// =========================================================
// VoltGuard Backend - Server Entry Point
// =========================================================
// This is the file you run to start the backend. It wires together
// the database connection, security middleware, and all our routes.

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");
const { errorHandler, notFound } = require("./middleware/errorHandler");

const deviceRoutes = require("./routes/devices");
const faultRoutes = require("./routes/faults");
const dashboardRoutes = require("./routes/dashboard");
const alertRoutes = require("./routes/alerts");

const app = express();

// --- Security & parsing middleware ---
app.use(helmet());
app.use(express.json({ limit: "100kb" })); // parses incoming JSON, caps body size

// CORS: only allow requests from our own configured frontend URL,
// plus localhost so you can develop locally without hassle.
const allowedOrigins = [process.env.FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"].filter(Boolean);
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like Postman, curl, or the ESP32 itself)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  })
);

// --- Health check (useful for confirming Render deployment worked) ---
app.get("/", (req, res) => {
  res.json({ message: "VoltGuard backend is running.", status: "ok" });
});
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// --- API routes ---
app.use("/api/devices", deviceRoutes);
app.use("/api/faults", faultRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/alerts", alertRoutes);

// --- 404 + error handling (must be registered last) ---
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`VoltGuard backend listening on port ${PORT}`);
  });
}

start();
