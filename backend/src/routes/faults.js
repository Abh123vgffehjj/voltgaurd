const express = require("express");
const router = express.Router();
const { receiveFault, getFaultHistory } = require("../controllers/faultController");

router.post("/", receiveFault);
router.get("/", getFaultHistory);

module.exports = router;
