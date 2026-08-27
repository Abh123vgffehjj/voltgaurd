const Fault = require("../models/Fault");
const Device = require("../models/Device");
const {
  sendEmergencySms,
  initiateEmergencyCall,
} = require("../services/notificationService");

// POST /api/faults
// Called by the ESP32 the moment it confirms a conductor break
// (both sensors abnormal at the same time). This is the most
// important endpoint in the whole system.
async function receiveFault(req, res) {
  try {
    const { deviceId, poleId, faultType, voltage, tension, relayStatus, latitude, longitude } =
      req.body;

    if (!deviceId || !poleId || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        error: "Missing required fields: deviceId, poleId, latitude, longitude.",
      });
    }

    // 1. Save the fault to MongoDB FIRST. Even if the alert step below
    //    fails, the fault record itself must never be lost.
    const fault = await Fault.create({
      deviceId,
      poleId,
      faultType: faultType || "CONDUCTOR_BREAK",
      voltage,
      tension: tension || "LOST",
      relayStatus: relayStatus || "OFF",
      latitude,
      longitude,
    });

    // Reflect the danger state on the device record too, so the
    // dashboard's device list shows it immediately.
    await Device.findOneAndUpdate(
      { deviceId },
      { status: "DANGER", relayStatus: "OFF", tension: "LOST", lastSeen: new Date() },
      { upsert: true }
    );

    // 2. Attempt SMS + call. Neither of these is allowed to crash the
    //    request or lose the fault we already saved above.
    const smsResult = await sendEmergencySms(fault);
    const callResult = await initiateEmergencyCall(fault);

    fault.alertStatus = { sms: smsResult, call: callResult };
    await fault.save();

    res.status(201).json({
      message: "Fault recorded.",
      fault,
      alerts: { sms: smsResult, call: callResult },
    });
  } catch (err) {
    console.error("receiveFault error:", err.message);
    res.status(500).json({ error: "Server error while recording fault." });
  }
}

// GET /api/faults  (supports ?deviceId=&poleId=&faultType=&from=&to=)
async function getFaultHistory(req, res) {
  try {
    const { deviceId, poleId, faultType, from, to } = req.query;
    const filter = {};
    if (deviceId) filter.deviceId = deviceId;
    if (poleId) filter.poleId = poleId;
    if (faultType) filter.faultType = faultType;
    if (from || to) {
      filter.timestamp = {};
      if (from) filter.timestamp.$gte = new Date(from);
      if (to) filter.timestamp.$lte = new Date(to);
    }

    const faults = await Fault.find(filter).sort({ timestamp: -1 }).limit(200);
    res.json(faults);
  } catch (err) {
    res.status(500).json({ error: "Server error while fetching fault history." });
  }
}

module.exports = { receiveFault, getFaultHistory };
