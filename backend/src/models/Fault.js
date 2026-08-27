const mongoose = require("mongoose");

// One document per CONFIRMED conductor-break event. This is the record
// that drives the dashboard's "Fault History" table and the emergency
// SMS/call alerts.
const faultSchema = new mongoose.Schema(
  {
    deviceId: { type: String, required: true, index: true },
    poleId: { type: String, required: true },
    faultType: { type: String, default: "CONDUCTOR_BREAK" },
    voltage: { type: Number, required: true },
    tension: { type: String, default: "LOST" },
    relayStatus: { type: String, default: "OFF" },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now, index: true },

    // Tracks whether we successfully notified someone about this fault.
    alertStatus: {
      sms: {
        sent: { type: Boolean, default: false },
        error: { type: String, default: null },
      },
      call: {
        sent: { type: Boolean, default: false },
        error: { type: String, default: null },
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Fault", faultSchema);
