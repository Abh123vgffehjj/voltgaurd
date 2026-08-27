const express = require("express");
const router = express.Router();
const {
  receiveDeviceData,
  getAllDevices,
  getDeviceById,
  getDeviceReadings,
} = require("../controllers/deviceController");

router.post("/data", receiveDeviceData);
router.get("/", getAllDevices);
router.get("/:id/readings", getDeviceReadings);
router.get("/:id", getDeviceById);

module.exports = router;
