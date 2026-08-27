import React, { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { fetchDeviceReadings } from "../services/api";

export default function SensorChart({ deviceId }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    if (!deviceId) return;
    let cancelled = false;

    async function load() {
      try {
        const readings = await fetchDeviceReadings(deviceId);
        if (!cancelled) {
          setData(
            readings.map((r) => ({
              time: new Date(r.timestamp).toLocaleTimeString(),
              voltage: r.voltage,
            }))
          );
        }
      } catch (err) {
        // Chart just stays empty if this fails - not critical to the page.
        console.error("Failed to load sensor readings:", err.message);
      }
    }

    load();
    const interval = setInterval(load, 5000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [deviceId]);

  return (
    <div className="panel">
      <h3>Voltage — {deviceId || "Select a device"}</h3>
      {data.length === 0 ? (
        <div className="empty-state">No readings yet for this device.</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data}>
            <CartesianGrid stroke="#dcdfd5" strokeDasharray="3 3" />
            <XAxis dataKey="time" fontSize={10} stroke="#6b756e" />
            <YAxis fontSize={10} stroke="#6b756e" />
            <Tooltip />
            <Line type="monotone" dataKey="voltage" stroke="#1e7b4d" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
