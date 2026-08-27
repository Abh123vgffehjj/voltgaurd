# VoltGuard — API Reference

Base URL (local): `http://localhost:5000/api`
Base URL (deployed): `https://<your-render-app>.onrender.com/api`

All request/response bodies are JSON.

---

## POST /devices/data

Called by the ESP32 every ~5 seconds with a routine status update.
Creates the device if it doesn't exist yet, otherwise updates it.

**Body:**
```json
{
  "deviceId": "VG-001",
  "poleId": "P-1042",
  "voltage": 2450,
  "tension": "NORMAL",
  "relayStatus": "ON",
  "status": "SAFE",
  "latitude": 13.0827,
  "longitude": 80.2707
}
```

**Response `200`:** `{ "message": "Device data received.", "device": { ... } }`

---

## GET /devices

Returns every device, most recently seen first.

## GET /devices/:id

Returns one device by `deviceId`. `404` if not found.

## GET /devices/:id/readings

Returns the last 50 sensor readings for one device (oldest first) — used
to draw the voltage trend chart.

---

## POST /faults

Called by the ESP32 the instant it confirms a conductor break. Saves
the fault, marks the device as `DANGER`, and attempts to send an
emergency SMS and phone call. **The fault is saved to MongoDB even if
the SMS/call fails.**

**Body:**
```json
{
  "deviceId": "VG-001",
  "poleId": "P-1042",
  "faultType": "CONDUCTOR_BREAK",
  "voltage": 300,
  "tension": "LOST",
  "relayStatus": "OFF",
  "latitude": 13.0827,
  "longitude": 80.2707
}
```

**Response `201`:**
```json
{
  "message": "Fault recorded.",
  "fault": { "...": "the saved fault document" },
  "alerts": {
    "sms": { "sent": true, "error": null },
    "call": { "sent": true, "error": null }
  }
}
```

## GET /faults

Returns up to 200 fault records, newest first. Supports query filters:

| Param | Example | Meaning |
|---|---|---|
| `deviceId` | `?deviceId=VG-001` | Only this device |
| `poleId` | `?poleId=P-1042` | Only this pole |
| `faultType` | `?faultType=CONDUCTOR_BREAK` | Only this fault type |
| `from` / `to` | `?from=2026-08-01` | Date range (ISO date) |

---

## GET /dashboard/stats

Returns the numbers the dashboard's summary cards need.

**Response:**
```json
{
  "overallStatus": "SAFE",
  "connectedDevices": 1,
  "activeFaults": 0,
  "totalFaultsRecorded": 3,
  "latestFault": { "...": "most recent fault document, or null" }
}
```

---

## GET/POST /alerts/voice

Not called directly by you — Twilio calls this URL during the
emergency phone call to fetch what it should say (returns TwiML XML,
not JSON). Accepts a `poleId` query parameter to personalize the
message.

---

## GET /api/health

Simple uptime check — useful for confirming a Render deployment worked.
Returns `{ "status": "ok", "timestamp": "..." }`.
