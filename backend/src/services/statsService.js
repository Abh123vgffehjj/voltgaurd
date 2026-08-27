const Device = require("../models/Device");
const Fault = require("../models/Fault");

// Pulls together the numbers the dashboard's top summary cards need,
// in one place, so the controller stays thin and readable.
async function getDashboardStats() {
  const [totalDevices, dangerDevices, totalFaults, latestFault] =
    await Promise.all([
      Device.countDocuments(),
      Device.countDocuments({ status: "DANGER" }),
      Fault.countDocuments(),
      Fault.findOne().sort({ timestamp: -1 }),
    ]);

  const overallStatus = dangerDevices > 0 ? "DANGER" : "SAFE";

  return {
    overallStatus,
    connectedDevices: totalDevices,
    activeFaults: dangerDevices,
    totalFaultsRecorded: totalFaults,
    latestFault: latestFault || null,
  };
}

module.exports = { getDashboardStats };
