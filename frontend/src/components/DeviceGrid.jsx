import React from "react";
import DeviceCard from "./DeviceCard";

export default function DeviceGrid({ devices }) {
  if (!devices || devices.length === 0) {
    return (
      <div className="fault-table-wrap">
        <div className="empty-state">
          No devices have reported in yet. Start the Wokwi simulation and
          confirm it can reach your backend URL.
        </div>
      </div>
    );
  }

  return (
    <div className="device-grid">
      {devices.map((d) => (
        <DeviceCard key={d.deviceId} device={d} />
      ))}
    </div>
  );
}
