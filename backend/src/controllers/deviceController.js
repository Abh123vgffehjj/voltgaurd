const Device = require("../models/Device");
const SensorReading = require("../models/SensorReading");

// POST /api/devices/data
// Called by the ESP32 every few seconds with its current sensor values.
// We "upsert" (update if it exists, insert if it doesn't) so the Device
// collection always has exactly one document per real device.
async function receiveDeviceData(req, res) {
  try {
    const {
      deviceId,
      poleId,
      voltage,
      tension,
      relayStatus,
      status,
      latitude,
      longitude,
    } = req.body;

    if (!deviceId || !poleId || voltage === undefined || !tension) {
      return res.status(400).json({
        error:
          "Missing required fields. Need at least: deviceId, poleId, voltage, tension.",
      });
    }

    const device = await Device.findOneAndUpdate(
      { deviceId },
      {
        deviceId,
        poleId,
        voltage,
        tension,
        relayStatus: relayStatus || "ON",
        status: status || "SAFE",
        latitude: latitude ?? 0,
        longitude: longitude ?? 0,
        lastSeen: new Date(),
      },
      { upsert: true, new: true }
    );

    // Also log this reading to the history collection for charting.
    await SensorReading.create({ deviceId, voltage, tension });

    res.status(200).json({ message: "Device data received.", device });
  } catch (err) {
    console.error("receiveDeviceData error:", err.message);
    res.status(500).json({ error: "Server error while saving device data." });
  }
}

// GET /api/devices
async function getAllDevices(req, res) {
  try {
    const devices = await Device.find().sort({ lastSeen: -1 });
    res.json(devices);
  } catch (err) {
    res.status(500).json({ error: "Server error while fetching devices." });
  }
}

// GET /api/devices/:id
async function getDeviceById(req, res) {
  try {
    const device = await Device.findOne({ deviceId: req.params.id });
    if (!device) {
      return res.status(404).json({ error: "Device not found." });
    }
    res.json(device);
  } catch (err) {
    res.status(500).json({ error: "Server error while fetching device." });
  }
}

// GET /api/devices/:id/readings
// Returns the most recent sensor readings for one device, oldest first,
// so the dashboard can plot a simple voltage-over-time chart.
async function getDeviceReadings(req, res) {
  try {
    const readings = await SensorReading.find({ deviceId: req.params.id })
      .sort({ timestamp: -1 })
      .limit(50);
    res.json(readings.reverse());
  } catch (err) {
    res.status(500).json({ error: "Server error while fetching readings." });
  }
}

module.exports = { receiveDeviceData, getAllDevices, getDeviceById, getDeviceReadings };
