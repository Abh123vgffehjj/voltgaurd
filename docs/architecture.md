# VoltGuard — Architecture

## System diagram

```
┌────────────┐      hardware       ┌───────────────────────────┐
│  Wokwi Sim │◄───interrupt/analog─┤  Push button (tension)     │
│  (browser) │                     │  Potentiometer (voltage)   │
│            │                     └───────────────────────────┘
│  ESP32     │
│  firmware  │── local safety action (relay, LED, buzzer) — ALWAYS works, no internet needed
│            │
│            │── WiFi (Wokwi-GUEST) ──► HTTPS POST ──┐
└────────────┘                                       │
                                                       ▼
                                        ┌───────────────────────────┐
                                        │  Node.js + Express API     │
                                        │  hosted on Render          │
                                        │                             │
                                        │  /api/devices/data          │
                                        │  /api/faults                │
                                        │  /api/dashboard/stats       │
                                        │  /api/alerts/voice          │
                                        └──────────┬─────────┬───────┘
                                                    │         │
                                     Mongoose ODM   │         │  Twilio SDK
                                                    ▼         ▼
                                     ┌─────────────────┐  ┌──────────────┐
                                     │ MongoDB Atlas   │  │ Twilio       │
                                     │ (devices,       │  │ SMS + Voice  │
                                     │  faults,        │  │ Call         │
                                     │  sensorReadings)│  └──────────────┘
                                     └─────────────────┘

                                        ▲ polling every few seconds
                                        │
                                 ┌──────┴───────────────┐
                                 │  React dashboard      │
                                 │  hosted on Vercel     │
                                 └───────────────────────┘
```

## Why this shape?

**The safety action happens on the ESP32, not in the cloud.** If the
relay only tripped after a round-trip to a server, a network outage at
exactly the wrong moment would leave a live broken wire energized. So
the dual-sensor check and the relay trip live entirely in
`simulation/wokwi/sketch.ino`, and reporting to the backend is a
separate, best-effort step that happens afterward.

**The dashboard never talks to MongoDB directly.** Browsers cannot
safely hold database credentials, so the only thing the frontend ever
calls is the backend's REST API. The backend is the only thing with
the MongoDB connection string.

**Polling instead of WebSockets.** A dashboard refreshing itself
every 4 seconds is simple to build, simple to explain to judges, and
plenty fast for a fault-detection demo. WebSockets/SSE would work too,
but they add complexity this prototype doesn't need.

## Data model

| Collection | Purpose |
|---|---|
| `devices` | One row per physical device, always reflecting its most recent known state (upserted on every heartbeat). |
| `sensorReadings` | An append-only log of raw voltage/tension readings, used to draw the dashboard's trend chart. |
| `faults` | One row per **confirmed** conductor break, plus whether the SMS/call alert succeeded. |

See `docs/api.md` for the exact fields each endpoint accepts and returns.
