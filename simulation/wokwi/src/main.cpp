/*
 * =========================================================
 *  VoltGuard - ESP32 Firmware (Wokwi Simulation)
 * =========================================================
 *
 *  WHAT THIS FILE DOES (plain English):
 *  This is the "brain" of VoltGuard. It watches two fake sensors
 *  (a push button standing in for a mechanical tension sensor, and
 *  a potentiometer standing in for a voltage sensor). If BOTH sensors
 *  say something is wrong at the same time, it decides a power line
 *  has snapped, turns off a simulated relay (a virtual circuit
 *  breaker), sounds a buzzer, and sends the event to our backend
 *  server over WiFi.
 *
 *  IMPORTANT: The safety action (turning the relay off) happens
 *  entirely on this chip. It does NOT wait for the internet or the
 *  backend to respond. Sending data to the cloud is a "nice to have"
 *  that happens AFTER the safety decision, not before it.
 * =========================================================
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// ---------------------------------------------------------
// 1. CONFIGURATION - change these values for your own setup
// ---------------------------------------------------------

// Wokwi's built-in free WiFi network. It has internet access when you
// run the simulation inside a browser at wokwi.com. No password needed.
const char* WIFI_SSID     = "Wokwi-GUEST";
const char* WIFI_PASSWORD = "";

// Replace this with your real backend URL once it's deployed on Render.
// Example: "https://voltguard-backend.onrender.com/api/devices/data"
const char* BACKEND_DATA_URL  = "https://voltgaurd.onrender.com/api/devices/data";
const char* BACKEND_FAULT_URL = "https://voltgaurd.onrender.com/api/faults";

// This device's identity - matches what the dashboard will show.
const char* DEVICE_ID = "VG-001";
const char* POLE_ID   = "P-1042";

// Simulated GPS location (this pole never moves, so we hard-code it).
// SIMULATED — VoltGuard does not have a real GPS module in this prototype.
const double SIM_LATITUDE  = 13.0827;
const double SIM_LONGITUDE = 80.2707;

// ---------------------------------------------------------
// 2. PIN MAP
// ---------------------------------------------------------
#define PIN_TENSION_BTN   14   // Push button = mechanical tension sensor (interrupt pin)
#define PIN_VOLTAGE_POT   34   // Potentiometer = simulated voltage sensor (analog input)
#define PIN_LED_POWER     25   // Green LED = the simulated power line is energized
#define PIN_LED_RELAY     26   // Yellow LED = relay/breaker is ON (closed)
#define PIN_LED_DANGER    27   // Red LED = confirmed conductor break
#define PIN_BUZZER        33   // Buzzer = local audible fault alarm

#define OLED_WIDTH  128
#define OLED_HEIGHT 64
Adafruit_SSD1306 display(OLED_WIDTH, OLED_HEIGHT, &Wire, -1);

// ---------------------------------------------------------
// 3. SENSOR THRESHOLDS
// ---------------------------------------------------------
// The potentiometer gives an analog reading from 0-4095 on the ESP32.
// We treat anything below this threshold as "voltage abnormal" -
// imagine a break in the wire causing voltage to sag or drop to zero.
const int VOLTAGE_ABNORMAL_THRESHOLD = 1200;

// ---------------------------------------------------------
// 4. STATE VARIABLES
// ---------------------------------------------------------
// "volatile" is required for any variable that an interrupt touches,
// because it tells the compiler "this can change at any moment,
// don't optimize away re-reads of it."
volatile bool tensionLost = false;
volatile unsigned long lastInterruptTime = 0;

bool voltageAbnormal = false;
bool relayOn = true;
bool confirmedFault = false;

enum SystemState { STATE_SAFE, STATE_WARNING, STATE_DANGER };
SystemState currentState = STATE_SAFE;

unsigned long lastSendTime = 0;
const unsigned long SEND_INTERVAL_MS = 5000; // send a heartbeat every 5s

void connectWiFi();
void applyState();
void updateOled();
void sendDeviceData(int rawVoltage);
void sendFaultEvent();

// ---------------------------------------------------------
// 5. HARDWARE INTERRUPT
// ---------------------------------------------------------
// This function is called immediately by the hardware the instant the
// tension button's pin changes state - it does NOT wait for the main
// loop() to get around to checking it. This is what makes it a real
// interrupt rather than "polling" (repeatedly checking in a loop).
//
// Analogy used in the README: "An interrupt is like someone shouting
// STOP! - the ESP32 drops what it's doing and reacts immediately."
void IRAM_ATTR onTensionChange() {
  // Simple debounce: ignore changes that happen within 50ms of the
  // last one (mechanical buttons "bounce" and can fire multiple times).
  unsigned long now = millis();
  if (now - lastInterruptTime > 50) {
    // Button wired with INPUT_PULLUP: pin reads LOW when pressed.
    // We use "pressed" to mean the tension sensor detected a snap.
    tensionLost = (digitalRead(PIN_TENSION_BTN) == LOW);
    lastInterruptTime = now;
  }
}

// ---------------------------------------------------------
// 6. SETUP
// ---------------------------------------------------------
void setup() {
  Serial.begin(115200);
  delay(300);
  Serial.println("\n=== VoltGuard ESP32 booting ===");

  pinMode(PIN_TENSION_BTN, INPUT_PULLUP);
  pinMode(PIN_LED_POWER, OUTPUT);
  pinMode(PIN_LED_RELAY, OUTPUT);
  pinMode(PIN_LED_DANGER, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);

  // Attach the hardware interrupt: call onTensionChange() whenever the
  // tension pin changes in EITHER direction (CHANGE = press or release).
  attachInterrupt(digitalPinToInterrupt(PIN_TENSION_BTN), onTensionChange, CHANGE);

  // Start in the SAFE state: power on, relay closed, everything green.
  digitalWrite(PIN_LED_POWER, HIGH);
  digitalWrite(PIN_LED_RELAY, HIGH);
  digitalWrite(PIN_LED_DANGER, LOW);
  digitalWrite(PIN_BUZZER, LOW);

  // OLED setup - if it isn't wired up in your version of the diagram,
  // this simply fails silently and the rest of the code still works.
  if (display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    display.clearDisplay();
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);
  }

  connectWiFi();
}

// ---------------------------------------------------------
// 7. WIFI CONNECTION (non-blocking-ish, with a timeout)
// ---------------------------------------------------------
void connectWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected! IP: " + WiFi.localIP().toString());
  } else {
    Serial.println("\nWiFi NOT connected - continuing in offline/local-only mode.");
    Serial.println("(Local relay protection still works without WiFi!)");
  }
}

// ---------------------------------------------------------
// 8. MAIN LOOP
// ---------------------------------------------------------
void loop() {
  // --- Read the simulated voltage sensor ---
  int rawVoltage = analogRead(PIN_VOLTAGE_POT);
  voltageAbnormal = (rawVoltage < VOLTAGE_ABNORMAL_THRESHOLD);

  // --- Dual-sensor cross-validation logic ---
  // This is the heart of VoltGuard. We NEVER trust a single sensor
  // alone to declare a confirmed conductor break - that would cause
  // too many false alarms (a bird landing on the button, a voltage
  // dip from something unrelated, etc). We only act with confidence
  // when BOTH sensors agree something is wrong.
  bool wasFault = confirmedFault;

  if (!tensionLost && !voltageAbnormal) {
    currentState = STATE_SAFE;
    confirmedFault = false;
  } else if (tensionLost && voltageAbnormal) {
    currentState = STATE_DANGER;
    confirmedFault = true;
  } else {
    // Exactly one sensor is abnormal -> possible fault, not confirmed.
    currentState = STATE_WARNING;
    confirmedFault = false;
  }

  applyState();

  // The instant we transition INTO a confirmed fault, send it to the
  // backend right away (in addition to the regular heartbeat).
  if (confirmedFault && !wasFault) {
    Serial.println(">>> CONFIRMED CONDUCTOR BREAK - relay OFF, buzzer ON <<<");
    sendFaultEvent();
  }

  updateOled();

  // Send a routine heartbeat/status update every few seconds so the
  // dashboard's "last seen" and live sensor values stay current.
  if (millis() - lastSendTime > SEND_INTERVAL_MS) {
    sendDeviceData(rawVoltage);
    lastSendTime = millis();
  }

  delay(200);
}

// ---------------------------------------------------------
// 9. APPLY STATE TO OUTPUTS (LEDs, relay, buzzer)
// ---------------------------------------------------------
void applyState() {
  switch (currentState) {
    case STATE_SAFE:
      relayOn = true;
      digitalWrite(PIN_LED_POWER, HIGH);
      digitalWrite(PIN_LED_RELAY, HIGH);
      digitalWrite(PIN_LED_DANGER, LOW);
      digitalWrite(PIN_BUZZER, LOW);
      break;

    case STATE_WARNING:
      // Relay stays ON - we do not trip the breaker on a single sensor.
      relayOn = true;
      digitalWrite(PIN_LED_POWER, HIGH);
      digitalWrite(PIN_LED_RELAY, HIGH);
      digitalWrite(PIN_LED_DANGER, HIGH); // blink-like indicator via steady on; could add blink logic
      digitalWrite(PIN_BUZZER, LOW);
      break;

    case STATE_DANGER:
      // Confirmed break: trip the relay immediately, this line executes
      // locally on the chip regardless of WiFi/backend availability.
      relayOn = false;
      digitalWrite(PIN_LED_POWER, LOW);
      digitalWrite(PIN_LED_RELAY, LOW);
      digitalWrite(PIN_LED_DANGER, HIGH);
      digitalWrite(PIN_BUZZER, HIGH);
      break;
  }
}

// ---------------------------------------------------------
// 10. OLED STATUS DISPLAY
// ---------------------------------------------------------
void updateOled() {
  display.clearDisplay();
  display.setCursor(0, 0);
  display.println("VoltGuard - " + String(DEVICE_ID));
  display.println("Pole: " + String(POLE_ID));
  display.println("--------------------");

  String stateText;
  if (currentState == STATE_SAFE) stateText = "SAFE";
  else if (currentState == STATE_WARNING) stateText = "WARNING";
  else stateText = "DANGER";

  display.println("Status: " + stateText);
  display.println("Tension: " + String(tensionLost ? "LOST" : "OK"));
  display.println("Voltage: " + String(voltageAbnormal ? "ABNORMAL" : "OK"));
  display.println("Relay: " + String(relayOn ? "ON" : "OFF"));
  display.display();
}

// ---------------------------------------------------------
// 11. SEND ROUTINE DEVICE/SENSOR DATA TO BACKEND
// ---------------------------------------------------------
void sendDeviceData(int rawVoltage) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Skipping data send - WiFi not connected.");
    return;
  }

  HTTPClient http;
  http.begin(BACKEND_DATA_URL);
  http.addHeader("Content-Type", "application/json");

  StaticJsonDocument<512> doc;
  doc["deviceId"] = DEVICE_ID;
  doc["poleId"] = POLE_ID;
  doc["voltage"] = rawVoltage;
  doc["tension"] = tensionLost ? "LOST" : "NORMAL";
  doc["relayStatus"] = relayOn ? "ON" : "OFF";
  doc["status"] = currentState == STATE_SAFE ? "SAFE" : (currentState == STATE_WARNING ? "WARNING" : "DANGER");
  doc["latitude"] = SIM_LATITUDE;
  doc["longitude"] = SIM_LONGITUDE;

  String payload;
  serializeJson(doc, payload);

  int httpCode = http.POST(payload);
  Serial.println("Device data POST -> HTTP " + String(httpCode));
  http.end();
}

// ---------------------------------------------------------
// 12. SEND A CONFIRMED FAULT EVENT TO BACKEND
// ---------------------------------------------------------
void sendFaultEvent() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi not connected - fault recorded locally only.");
    Serial.println("(This is expected/OK - the local safety action already happened.)");
    return;
  }

  HTTPClient http;
  http.begin(BACKEND_FAULT_URL);
  http.addHeader("Content-Type", "application/json");

  StaticJsonDocument<512> doc;
  doc["deviceId"] = DEVICE_ID;
  doc["poleId"] = POLE_ID;
  doc["faultType"] = "CONDUCTOR_BREAK";
  doc["voltage"] = analogRead(PIN_VOLTAGE_POT);
  doc["tension"] = "LOST";
  doc["relayStatus"] = "OFF";
  doc["latitude"] = SIM_LATITUDE;
  doc["longitude"] = SIM_LONGITUDE;

  String payload;
  serializeJson(doc, payload);

  int httpCode = http.POST(payload);
  Serial.println("Fault event POST -> HTTP " + String(httpCode));
  if (httpCode > 0) {
    String response = http.getString();
    Serial.println("Backend response: " + response);
  }
  http.end();
}
