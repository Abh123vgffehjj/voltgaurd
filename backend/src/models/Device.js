const mongoose = require("mongoose");

// One document per physical (or in our case, simulated) VoltGuard unit.
// We UPDATE this document every time the ESP32 sends a heartbeat, so it
// always reflects the device's most recent known state.
const deviceSchema = new mongoose.Schema(
  {
    deviceId: { type: String, required: true, unique: true, index: true },
    poleId: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    status: {
      type: String,
      enum: ["SAFE", "WARNING", "DANGER", "OFFLINE"],
      default: "SAFE",
    },
    voltage: { type: Number, default: 0 },
    tension: { type: String, enum: ["NORMAL", "LOST"], default: "NORMAL" },
    relayStatus: { type: String, enum: ["ON", "OFF"], default: "ON" },
    battery: { type: Number, default: 100 }, // simulated battery %, not read from real hardware
    lastSeen: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Device", deviceSchema);
