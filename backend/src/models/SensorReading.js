const mongoose = require("mongoose");

// A running log of raw sensor values, useful for the dashboard's
// live sensor chart. We keep this separate from the Device collection
// so the Device document stays small and fast to read, while this
// collection can grow over time as a history log.
const sensorReadingSchema = new mongoose.Schema(
  {
    deviceId: { type: String, required: true, index: true },
    voltage: { type: Number, required: true },
    tension: { type: String, enum: ["NORMAL", "LOST"], required: true },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false }
);

module.exports = mongoose.model("SensorReading", sensorReadingSchema);
