# VoltGuard — Wokwi ESP32 Simulation

This folder contains the ESP32 firmware and Wokwi wiring diagram for
VoltGuard's simulated edge device.

- `sketch.ino` — the ESP32 firmware (dual-sensor fault detection, local relay control, backend reporting)
- `diagram.json` — the Wokwi circuit diagram (push button, potentiometer, LEDs, buzzer, OLED)
- `wokwi.toml` — Wokwi project config
- `libraries.txt` — Arduino libraries you need to install in Wokwi

**Full step-by-step instructions live in the main project README.md,
Steps 7 and 8.** In short: create a new ESP32 project at wokwi.com,
paste in `sketch.ino` and `diagram.json`, install the libraries listed
above, update the `BACKEND_DATA_URL`/`BACKEND_FAULT_URL` constants
with your deployed backend's URL, and press Play.
