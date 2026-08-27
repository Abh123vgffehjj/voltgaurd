const { getDashboardStats } = require("../services/statsService");

// GET /api/dashboard/stats
async function getStats(req, res) {
  try {
    const stats = await getDashboardStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: "Server error while computing dashboard stats." });
  }
}

module.exports = { getStats };
