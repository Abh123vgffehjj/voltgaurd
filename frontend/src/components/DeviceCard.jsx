import React from "react";
import SingleLineDiagram from "./SingleLineDiagram";

function timeAgo(dateStr) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  return `${hours}h ago`;
}

export default function DeviceCard({ device }) {
  const statusClass = device.status?.toLowerCase() || "safe";
  const relayOn = device.relayStatus === "ON";
  const danger = device.status === "DANGER";

  return (
    <div className="device-card">
      <div className="device-card-header">
        <div className="ids">
          <span className="device-id">{device.deviceId}</span>
          <span className="pole-id">Pole {device.poleId}</span>
        </div>
        <span className={`badge ${statusClass}`}>{device.status}</span>
      </div>

      <div className="device-card-body">
        <SingleLineDiagram relayOn={relayOn} danger={danger} />

        <div className="readout-grid">
          <div className="readout">
            <span className="k">Voltage</span>
            <span className="v">{device.voltage}</span>
          </div>
          <div className="readout">
            <span className="k">Tension</span>
            <span className={`v ${device.tension === "NORMAL" ? "on" : "off"}`}>{device.tension}</span>
          </div>
          <div className="readout">
            <span className="k">Relay</span>
            <span className={`v ${relayOn ? "on" : "off"}`}>{device.relayStatus}</span>
          </div>
          <div className="readout">
            <span className="k">Battery</span>
            <span className="v">{device.battery}%</span>
          </div>
        </div>

        <div className="last-seen">Last seen {timeAgo(device.lastSeen)}</div>
      </div>
    </div>
  );
}
