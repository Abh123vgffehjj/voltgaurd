const express = require("express");
const router = express.Router();
const { voiceInstructions } = require("../controllers/alertController");

// Twilio may hit this with GET or POST depending on configuration.
router.get("/voice", voiceInstructions);
router.post("/voice", voiceInstructions);

module.exports = router;
