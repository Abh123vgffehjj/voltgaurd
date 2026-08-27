# VoltGuard — Complete Beginner's Guide

Welcome! This README assumes you have never used Git, Wokwi, an ESP32,
Node.js, MongoDB, Render, Vercel, or Twilio before. Every technical
word is explained the first time it shows up. Follow the steps in
order — don't skip ahead.

---

## STEP 1 — What are we building?

VoltGuard is a **smart pole-mounted safety system**. In real life, it
would sit on an electricity pole and watch the power line. If the wire
physically snaps, VoltGuard would instantly cut power to that section
of line (so nobody gets electrocuted by a live wire on the ground),
figure out exactly which pole it happened at, and alert a human by
text message and phone call.

**This project is a safe, simulated prototype of that idea.** There is
no real electricity anywhere in this project — a push button pretends
to be the wire's mechanical tension, and a knob (potentiometer)
pretends to be the line's voltage. Everything downstream of that
(the cloud storage, the dashboard, the text messages) is 100% real.

The full flow you'll be able to demonstrate:

```
You press a button / turn a knob in a browser simulation (Wokwi)
   → the simulated brain chip (ESP32) notices
   → it double-checks with a second sensor before panicking
   → it cuts the simulated power and sounds an alarm — instantly, locally
   → it tells a real server about it
   → the server saves it to a real cloud database
   → a real website dashboard updates itself automatically
   → a real text message and phone call go out
```

## STEP 2 — What does each technology do?

Read this table once, then come back to it whenever a word confuses you.

| Term | Plain-English meaning |
|---|---|
| **Wokwi** | A website that lets you run a fake (simulated) electronics circuit in your browser. Our "virtual laboratory" — no real wires or chips needed. |
| **ESP32** | A small, cheap chip that can read sensors and connect to WiFi. In VoltGuard, it's "the brain" — the thing that makes the safety decision. |
| **Interrupt** | A way of telling a chip "drop everything and react to this RIGHT NOW" instead of waiting for it to get around to checking. |
| **API** | Short for Application Programming Interface. It's simply a way for two programs to talk to each other — like a waiter taking your order to the kitchen and bringing food back. |
| **Backend** | The part of the application that receives data, makes decisions, and talks to the database. Nobody sees it directly — it just does the work behind the scenes. |
| **Node.js** | A way of running JavaScript code outside a web browser — it's what our backend server is built with. |
| **Express** | A small toolkit (a "framework") that makes it easier to build a backend with Node.js. |
| **Database** | A place where we permanently store information, so it's still there after you close your laptop. |
| **MongoDB** | A specific type of database that stores information as flexible, JSON-like documents instead of rigid spreadsheet-style tables. |
| **MongoDB Atlas** | The free, cloud-hosted version of MongoDB — "our online storage," reachable from anywhere on the internet. |
| **REST API** | A common, predictable style of API where you use web addresses (URLs) and standard actions (GET to read, POST to create) to talk to a server. |
| **Render** | A website that hosts our backend server permanently, so it's not just running on your laptop — "where our backend lives." |
| **React** | A popular tool for building interactive websites out of reusable pieces called "components." |
| **Vercel** | A website that hosts our dashboard permanently — "where our dashboard lives." |
| **Environment variable** | A secret setting (like a password) that lives outside your code, so you never accidentally publish it on GitHub. |
| **Git / GitHub** | Git tracks changes to your code over time. GitHub is a website that stores a copy of your code online, which Render and Vercel both read from to deploy it. |
| **Twilio** | A company that lets computer programs send real text messages and make real phone calls. Our "SMS provider." |
| **CORS** | A browser security rule that blocks a website from calling an API on a different domain unless that API explicitly allows it. We configure our backend to allow our specific dashboard URL. |

---

## STEP 3 — Install everything

You need three things installed on your computer:

1. **A code editor.** We recommend [VS Code](https://code.visualstudio.com/) — download and install it like any other program.
2. **Node.js** (which also installs `npm`, its package manager). Download the "LTS" version from [nodejs.org](https://nodejs.org/). To check it worked, open a terminal (on Windows, search for "Command Prompt"; on Mac, search for "Terminal") and type:
   ```
   node --version
   npm --version
   ```
   If you see version numbers (not "command not found"), you're good.
3. **A free GitHub account** at [github.com](https://github.com) — Render and Vercel both deploy your code by connecting to a GitHub repository.

You do **not** need to install Wokwi, MongoDB, or Twilio — those are all websites you use in your browser, with free accounts you'll create as you go.

---

## STEP 4 — Create your MongoDB Atlas database

1. Go to [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) and sign up for a free account.
2. When asked to create a cluster, choose the **free "M0" tier**. Pick any cloud provider/region — it doesn't matter for this project.
3. Give it a name, e.g. `voltguard-cluster`, and click Create.
4. While it's spinning up, click **"Database Access"** in the left sidebar → **Add New Database User**. Choose a username and a password (write these down!), and give it "Read and write to any database" permission.
5. Click **"Network Access"** in the left sidebar → **Add IP Address** → click **"Allow Access from Anywhere"** (0.0.0.0/0). This is fine for a student prototype since Render's free tier doesn't have one fixed IP address to whitelist.
6. Once your cluster is ready, click **"Connect"** → **"Drivers"** → choose Node.js. Atlas shows you a **connection string** that looks like:
   ```
   mongodb+srv://<username>:<password>@voltguard-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
7. Replace `<username>` and `<password>` with the values from step 4. Add `voltguard` as the database name right after `.net/`, like this:
   ```
   mongodb+srv://myuser:[email protected]/voltguard?retryWrites=true&w=majority
   ```
8. Save this whole string somewhere — you'll paste it into `backend/.env` in the next step.

---

## STEP 5 — Run the backend locally

1. Open a terminal and navigate into the `backend` folder:
   ```
   cd voltguard/backend
   ```
2. Install the dependencies (all the code libraries our backend needs):
   ```
   npm install
   ```
   You should see a new `node_modules` folder appear, and no red error text.
3. Make your own environment file by copying the example:
   ```
   cp .env.example .env
   ```
   (On Windows Command Prompt, use `copy .env.example .env` instead.)
4. Open the new `.env` file in your editor and paste in your real MongoDB connection string from Step 4, next to `MONGODB_URI=`. You can leave the Twilio values as placeholders for now — SMS/calls just won't work until Step 12.
5. Start the server:
   ```
   npm run dev
   ```
6. **What you should see:** something like
   ```
   MongoDB Atlas connected successfully.
   VoltGuard backend listening on port 5000
   ```
   If you see that, your backend is alive!
7. Test it: open your browser and go to `http://localhost:5000/api/health`. You should see `{"status":"ok", ...}`. That confirms the API is responding.

---

## STEP 6 — Run the frontend locally

1. Open a **second** terminal window (leave the backend running in the first one) and navigate into the `frontend` folder:
   ```
   cd voltguard/frontend
   ```
2. Install dependencies:
   ```
   npm install
   ```
3. Copy the environment example:
   ```
   cp  .env.example .env
   ```
   The default `VITE_API_URL=http://localhost:5000/api` already points at your local backend, so you don't need to change anything yet.
4. Start the dev server:
   ```
   npm run dev
   ```
5. It will print a local URL, usually `http://localhost:5173`. Open that in your browser — you should see the VoltGuard dashboard, currently showing "0 devices" since nothing has reported in yet. That's expected, and about to change in the next step.

---

## STEP 7 — Run the Wokwi simulation

1. Go to [wokwi.com](https://wokwi.com) and create a free account (or continue as guest).
2. Click **"New Project"** → **"ESP32"**.
3. Wokwi gives you a default `sketch.ino` and `diagram.json`. Delete their contents and paste in the ones from this repo: `simulation/wokwi/sketch.ino` and `simulation/wokwi/diagram.json`.
4. Install the required libraries: click the **Library Manager** icon (or open the sketch's "Libraries" tab) and add the three listed in `simulation/wokwi/libraries.txt` (ArduinoJson, Adafruit GFX Library, Adafruit SSD1306).
5. Click the green **▶ Play** button to start the simulation.
6. **Test the normal state:** you should see the green power LED lit, the yellow relay LED lit, no buzzer, and the OLED screen showing `Status: SAFE`.
7. **Test a warning:** click the potentiometer and drag its knob down toward zero (this simulates abnormal voltage) while leaving the tension button alone. The OLED should now say `Status: WARNING` — but the relay LED stays ON, because a single sensor alone never trips the breaker.
8. Set the potentiometer back to normal, then **test a confirmed break:** click and hold the push button (simulating lost tension) **while also** dragging the potentiometer down (simulating abnormal voltage) — both at once. You should see: power LED OFF, relay LED OFF, red danger LED ON, buzzer sound, and the OLED showing `Status: DANGER`.

---

## STEP 8 — Connect Wokwi to your backend

This is the step where the simulated world meets the real world.

1. In `sketch.ino`, find the lines near the top:
   ```cpp
   const char* BACKEND_DATA_URL  = "https://your-backend-url.onrender.com/api/devices/data";
   const char* BACKEND_FAULT_URL = "https://your-backend-url.onrender.com/api/faults";
   ```
2. Replace `your-backend-url.onrender.com` with your **actual** Render URL once you've deployed it in Step 9. (For now, while testing locally, this won't reach your `localhost` backend — Wokwi runs in the cloud, not on your machine, so it can't see `localhost`. You must deploy the backend first before this step will actually deliver data.)
3. **Important honesty note about Wokwi's networking:** the free browser-based Wokwi simulator connects to the internet through a shared, best-effort network called `Wokwi-GUEST`. It supports real outbound HTTPS requests (which is what lets this project work end-to-end), but it can occasionally be slower or less reliable than a real WiFi connection. If a request fails, the ESP32 code is written to simply log it and carry on — the local safety action never depends on it succeeding.
4. Once your backend is deployed and the URL is correct, restart the Wokwi simulation. Watch the Wokwi **Serial Monitor** (bottom panel) — you should see lines like `Device data POST -> HTTP 200`, confirming the ESP32 successfully reached your live backend.

---

## STEP 9 — Deploy the backend to Render

1. First, push this project to GitHub if you haven't already (search "how to push a folder to GitHub" if you're new to Git — briefly: `git init`, `git add .`, `git commit -m "VoltGuard"`, create a new empty repo on github.com, then `git remote add origin <your-repo-url>` and `git push -u origin main`).
2. Go to [render.com](https://render.com) and sign up (you can sign up directly with your GitHub account, which is easiest).
3. Click **"New +"** → **"Web Service"**.
4. Connect your GitHub account and select your VoltGuard repository.
5. Render will ask for settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
6. Scroll to **"Environment Variables"** and add every key from `backend/.env.example`, with your real values (MongoDB URI, Twilio credentials once you have them, your frontend's future Vercel URL, etc).
7. Click **"Create Web Service"**. Render will build and deploy — watch the logs scroll by.
8. Once it says "Live", copy the URL at the top (something like `https://voltguard-backend.onrender.com`).
9. **Test it:** visit `https://voltguard-backend.onrender.com/api/health` in your browser. You should see the same `{"status":"ok"}` response as before, but now it's live on the internet.

---

## STEP 10 — Deploy the frontend to Vercel

1. Go to [vercel.com](https://vercel.com) and sign up with your GitHub account.
2. Click **"Add New..."** → **"Project"**.
3. Import your VoltGuard GitHub repository.
4. Vercel needs to know the frontend lives in a subfolder:
   - **Root Directory:** `frontend`
   - Framework Preset: it should auto-detect **Vite**.
5. Under **"Environment Variables"**, add:
   ```
   VITE_API_URL = https://voltguard-backend.onrender.com/api
   ```
   (Use your real Render URL from Step 9.)
6. Click **Deploy**. After a minute or two, Vercel gives you a live URL like `https://voltguard.vercel.app`.
7. Open that URL — you now have a live, public dashboard!
8. **One more connection to make:** go back to Render, open your backend's environment variables, and set `FRONTEND_URL` to your new Vercel URL exactly (e.g. `https://voltguard.vercel.app`). This is required for CORS to allow your dashboard to call your backend. Save, and Render will automatically redeploy.

---

## STEP 11 — Confirm MongoDB Atlas is actually storing data

1. In MongoDB Atlas, click **"Browse Collections"** on your cluster.
2. Trigger a fault in Wokwi (Step 7.8).
3. Refresh the Atlas collections view — you should see a `voltguard` database appear with `devices`, `sensorReadings`, and `faults` collections, each containing real documents. If you see data here, your entire pipeline (ESP32 → backend → database) is working.

---

## STEP 12 — Configure SMS alerts (Twilio)

1. Go to [twilio.com/try-twilio](https://www.twilio.com/try-twilio) and create a free trial account.
2. From your Twilio Console dashboard, copy your **Account SID** and **Auth Token**.
3. Get a free Twilio phone number: Console → **Phone Numbers** → **Buy a number** (trial accounts get one free number).
4. **Trial account limitation:** a free trial can only text/call numbers you've manually verified. Go to Console → **Phone Numbers** → **Verified Caller IDs** and add your own phone number (Twilio will text/call you a verification code).
5. In Render's environment variables (or your local `backend/.env`), fill in:
   ```
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1XXXXXXXXXX      (the number Twilio gave you)
   ALERT_PHONE_NUMBER=+91XXXXXXXXXX      (YOUR phone number, to receive alerts)
   ```
6. Redeploy/restart the backend so it picks up the new variables.
7. Trigger a fault in Wokwi and check your phone for the SMS.

---

## STEP 13 — Configure the automatic phone call

The phone call uses the exact same Twilio credentials from Step 12 —
there's nothing extra to sign up for. You only need one more variable:

```
PUBLIC_BACKEND_URL=https://voltguard-backend.onrender.com
```

This tells Twilio where to fetch the words it should speak during the
call (our `/api/alerts/voice` endpoint). Set this in Render's
environment variables, redeploy, then trigger a fault — your verified
phone number should ring with the VoltGuard emergency message.

---

## STEP 14 — Test everything (full test procedure)

**TEST 1 — Normal condition.** Leave the button and potentiometer alone. Expect: dashboard shows SAFE, relay ON, no alerts sent.

**TEST 2 — Only tension changes.** Press and hold just the button. Expect: OLED and dashboard show WARNING, relay stays ON, no SMS/call is sent (check the Fault History table stays empty).

**TEST 3 — Tension + voltage abnormal (confirmed break).** Hold the button AND turn the potentiometer down at the same time. Expect, in order:
- OLED shows DANGER, buzzer sounds, LEDs update immediately (this happens even with WiFi disconnected — try it!)
- Wokwi Serial Monitor shows `Fault event POST -> HTTP 201`
- A new document appears in MongoDB Atlas's `faults` collection
- The dashboard updates within ~4 seconds without you refreshing the page
- An SMS arrives on your verified phone
- A phone call arrives on your verified phone

---

## STEP 15 — Troubleshooting

**ESP32 / Wokwi simulation won't start**
*What happened:* Usually a typo or missing library.
*Why:* The Arduino compiler couldn't find something it needs.
*Fix:* Check the Wokwi build log at the bottom of the screen for the exact error line. Re-check that all three libraries from `libraries.txt` are installed.

**Backend won't start / crashes immediately**
*What happened:* Usually a missing or malformed `.env` file.
*Why:* `MONGODB_URI` isn't set, so `db.js` can't connect.
*Fix:* Confirm `backend/.env` exists (not just `.env.example`) and has a real connection string with no `< >` placeholders left in it.

**"MongoDB connection failed" error**
*What happened:* Atlas rejected the connection.
*Why:* Usually a wrong password, a username/password with special characters that need URL-encoding, or your IP isn't whitelisted.
*Fix:* Double-check Network Access allows `0.0.0.0/0`, and that the password in your connection string exactly matches the database user you created.

**CORS error in the browser console**
*What happened:* The browser blocked the dashboard's request to the backend.
*Why:* The backend's `FRONTEND_URL` environment variable doesn't match your dashboard's actual URL exactly (including `https://` and no trailing slash).
*Fix:* Update `FRONTEND_URL` on Render to match your Vercel URL precisely, then redeploy.

**Frontend shows "Can't reach the backend"**
*What happened:* The dashboard's fetch requests are failing.
*Why:* Usually `VITE_API_URL` is wrong, or the Render backend is asleep (free tier).
*Fix:* Confirm `VITE_API_URL` ends in `/api`. Visit your backend's `/api/health` URL directly first to "wake it up" if it's been idle.

**Render deployment failed**
*What happened:* The build or start command errored out.
*Why:* Check Render's build logs — almost always a missing environment variable or a typo in the root directory setting.
*Fix:* Confirm Root Directory is exactly `backend`, and that Build/Start commands are `npm install` / `npm start`.

**Vercel deployment failed**
*What happened:* Similar to Render — check the build logs.
*Why:* Usually the Root Directory wasn't set to `frontend`.
*Fix:* In Vercel project settings → General → Root Directory, set it to `frontend` and redeploy.

**SMS not received**
*What happened:* Twilio didn't deliver the message.
*Why:* On a trial account, the destination number must be verified first; or credentials are wrong.
*Fix:* Check `alertStatus.sms.error` on the fault document in MongoDB (or in the dashboard's Fault History table) — Twilio's exact error message is stored there.

**Phone call not working**
*What happened:* Same category as SMS.
*Why:* Usually `PUBLIC_BACKEND_URL` is missing/wrong, so Twilio can't fetch the voice instructions.
*Fix:* Confirm `PUBLIC_BACKEND_URL` is your real, working Render URL with no trailing slash, and that `https://<that-url>/api/alerts/voice` loads XML in your browser.

**Dashboard not updating automatically**
*What happened:* The polling loop isn't picking up new data.
*Why:* Usually the backend genuinely isn't receiving fault events (check Step 8's connection first).
*Fix:* Confirm data appears in MongoDB Atlas directly (Step 11) before suspecting the dashboard — if it's not in the database, the dashboard can't show it.

**Database is empty**
*What happened:* Nothing has been saved yet.
*Why:* The ESP32 never successfully reached the backend.
*Fix:* Check the Wokwi Serial Monitor for the HTTP status code of each POST request. `0` or a connection error usually means the `BACKEND_DATA_URL`/`BACKEND_FAULT_URL` values are wrong or the backend is down.

---

## Project structure

```
voltguard/
├── simulation/wokwi/     — ESP32 firmware + Wokwi diagram (the "edge")
├── backend/              — Node.js + Express API (Render)
├── frontend/             — React dashboard (Vercel)
├── docs/                 — architecture.md, api.md, deployment.md
└── README.md             — this file
```

## What's simulated vs. what's real

| Simulated (for safety, this is a prototype) | Real cloud services |
|---|---|
| The power line itself | Render (backend hosting) |
| Voltage sensor (potentiometer) | MongoDB Atlas (database) |
| Mechanical tension sensor (push button) | Vercel (dashboard hosting) |
| GPS coordinates (fixed values in code) | Twilio (SMS + phone call) |
| The ESP32 chip and all wiring (Wokwi) | |
| The relay/circuit breaker | |

VoltGuard, as built here, is **not** connected to any real high-voltage
electrical grid, and none of its "power line" behavior is real
electricity — only the cloud infrastructure around it is real.
