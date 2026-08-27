# VoltGuard — Backend

Node.js + Express REST API. Receives sensor/fault data from the ESP32,
stores it in MongoDB Atlas, and triggers Twilio SMS/call alerts on a
confirmed conductor break.

## Quick start

```
cp .env.example .env      # then fill in your real values
npm install
npm run dev
```

Visit `http://localhost:5000/api/health` to confirm it's running.

**Full beginner instructions (MongoDB Atlas setup, Render deployment,
Twilio setup) live in the main project README.md, Steps 4, 5, 9, 12, and 13.**

See `../docs/api.md` for the full endpoint reference.
