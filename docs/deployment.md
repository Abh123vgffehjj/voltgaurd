# VoltGuard — Deployment Reference

This is the quick-reference version. If you want the fully-explained,
click-by-click beginner walkthrough, read the main `README.md` — it
covers the exact same ground in much more detail (Steps 9 and 10).

## Backend → Render

- **Root directory:** `backend`
- **Build command:** `npm install`
- **Start command:** `npm start`
- **Environment variables:** copy every key from `backend/.env.example`
  into Render's dashboard, with your real values.
- **Free tier note:** Render's free web services "spin down" after
  15 minutes of no traffic, and take ~30-60 seconds to wake back up on
  the next request. This is fine for a demo, just trigger one request
  a minute or two before your presentation to "wake it up."

## Frontend → Vercel

- **Root directory:** `frontend`
- **Framework preset:** Vite
- **Build command:** `npm run build` (Vercel usually detects this automatically)
- **Output directory:** `dist`
- **Environment variables:** set `VITE_API_URL` to your Render backend's
  URL plus `/api`, e.g. `https://voltguard-backend.onrender.com/api`.
- Vite only reads `VITE_`-prefixed environment variables into the
  browser bundle — this is a Vite security feature, not a bug, so
  don't rename the variable.

## MongoDB Atlas network access

For a student project, the simplest working option is **Allow Access
From Anywhere (0.0.0.0/0)** in Atlas's Network Access tab, since Render
doesn't have a single fixed IP on the free tier. This is fine for a
prototype with a strong database password — just don't do this for a
real production system handling sensitive data.

## Optional: Google Maps instead of the built-in OpenStreetMap panel

The dashboard's location panel uses OpenStreetMap's free embed, which
needs **no API key at all** — this is intentional, so you don't need
to set up Google Cloud billing just to demo the project. If you'd
prefer a Google Maps look:

1. Create a project in Google Cloud Console.
2. Enable the "Maps JavaScript API" and "Maps Embed API".
3. Create an API key and restrict it to your Vercel domain.
4. Replace the `<iframe>` src in `frontend/src/components/LocationPanel.jsx`
   with `https://www.google.com/maps/embed/v1/place?key=YOUR_KEY&q=LAT,LNG`.

## Twilio verification limits (trial accounts)

A free Twilio trial account can only send SMS/calls to phone numbers
you've manually **verified** in the Twilio console (Console →
Phone Numbers → Verified Caller IDs). This is a Twilio anti-abuse
rule, not a bug in VoltGuard. Upgrading to a paid Twilio account
removes this restriction.
