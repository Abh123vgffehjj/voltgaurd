// This service is responsible for ONE thing: telling a human that a
// conductor break happened, via SMS and a phone call, using Twilio.
//
// IMPORTANT DESIGN RULE: nothing in this file is allowed to crash the
// server. If Twilio isn't configured, or the SMS/call fails, we catch
// the error, log it, and return a result object describing what
// happened - the fault itself always stays saved in MongoDB either way.

const twilio = require("twilio");

function getClient() {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !token || sid.startsWith("your_")) {
    return null; // Twilio not configured yet
  }
  return twilio(sid, token);
}

function buildMapLink(lat, lng) {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

function buildSmsBody(fault) {
  return (
    `VOLTGUARD ALERT\n` +
    `Fault: Conductor Break Detected\n` +
    `Device: ${fault.deviceId}\n` +
    `Pole: ${fault.poleId}\n` +
    `Voltage: Abnormal\n` +
    `Tension: LOST\n` +
    `Relay: OFF\n` +
    `Location: ${fault.latitude}, ${fault.longitude}\n` +
    `Map: ${buildMapLink(fault.latitude, fault.longitude)}`
  );
}

/**
 * Sends the emergency SMS. Returns { sent: boolean, error: string|null }
 */
async function sendEmergencySms(fault) {
  const client = getClient();
  const toNumber = process.env.ALERT_PHONE_NUMBER;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!client || !toNumber || !fromNumber) {
    const msg =
      "Twilio SMS not configured (missing TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER, or ALERT_PHONE_NUMBER).";
    console.warn("[notificationService] " + msg);
    return { sent: false, error: msg };
  }

  try {
    await client.messages.create({
      body: buildSmsBody(fault),
      from: fromNumber,
      to: toNumber,
    });
    console.log("[notificationService] SMS sent successfully.");
    return { sent: true, error: null };
  } catch (err) {
    console.error("[notificationService] SMS failed:", err.message);
    return { sent: false, error: err.message };
  }
}

/**
 * Initiates the emergency phone call. Returns { sent: boolean, error: string|null }
 *
 * Twilio calls work by pointing at a URL that returns TwiML (an XML
 * document describing what the call should say/do). We point it at
 * our own backend's /api/alerts/voice endpoint, which generates that
 * TwiML dynamically based on the fault details.
 */
async function initiateEmergencyCall(fault) {
  const client = getClient();
  const toNumber = process.env.ALERT_PHONE_NUMBER;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;
  const publicUrl = process.env.PUBLIC_BACKEND_URL;

  if (!client || !toNumber || !fromNumber || !publicUrl) {
    const msg =
      "Twilio call not configured (missing Twilio credentials or PUBLIC_BACKEND_URL).";
    console.warn("[notificationService] " + msg);
    return { sent: false, error: msg };
  }

  try {
    const voiceUrl = `${publicUrl}/api/alerts/voice?poleId=${encodeURIComponent(
      fault.poleId
    )}`;
    await client.calls.create({
      url: voiceUrl,
      from: fromNumber,
      to: toNumber,
    });
    console.log("[notificationService] Call initiated successfully.");
    return { sent: true, error: null };
  } catch (err) {
    console.error("[notificationService] Call failed:", err.message);
    return { sent: false, error: err.message };
  }
}

module.exports = { sendEmergencySms, initiateEmergencyCall, buildMapLink };
