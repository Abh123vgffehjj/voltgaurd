// GET/POST /api/alerts/voice
// Twilio calls this endpoint when it connects the emergency phone call,
// and reads out whatever text-to-speech instructions we return here
// (in a format called TwiML - basically XML that tells Twilio what to
// say or do during a call).
function voiceInstructions(req, res) {
  const poleId = req.query.poleId || "unknown pole";

  const message = `VoltGuard emergency alert. A conductor break has been detected at pole ${poleId}. The affected power section has been disconnected. Please check the dashboard for the exact location.`;

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice">${message}</Say>
  <Pause length="1"/>
  <Say voice="alice">Repeating. ${message}</Say>
</Response>`;

  res.type("text/xml");
  res.send(twiml);
}

module.exports = { voiceInstructions };
