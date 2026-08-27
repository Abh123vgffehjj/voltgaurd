import React, { useEffect, useState } from "react";
import { fetchFaults } from "../services/api";

export default function FaultTable({ devices }) {
  const [faults, setFaults] = useState([]);
  const [filters, setFilters] = useState({ deviceId: "", poleId: "", faultType: "", from: "" });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const cleanFilters = Object.fromEntries(
          Object.entries(filters).filter(([, v]) => v)
        );
        const data = await fetchFaults(cleanFilters);
        if (!cancelled) setFaults(data);
      } catch (err) {
        console.error("Failed to load fault history:", err.message);
      }
    }
    load();
    const interval = setInterval(load, 5000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [filters]);

  const uniquePoles = [...new Set(devices.map((d) => d.poleId))];

  return (
    <div>
      <div className="filters">
        <select
          value={filters.deviceId}
          onChange={(e) => setFilters({ ...filters, deviceId: e.target.value })}
        >
          <option value="">All Devices</option>
          {devices.map((d) => (
            <option key={d.deviceId} value={d.deviceId}>
              {d.deviceId}
            </option>
          ))}
        </select>

        <select
          value={filters.poleId}
          onChange={(e) => setFilters({ ...filters, poleId: e.target.value })}
        >
          <option value="">All Poles</option>
          {uniquePoles.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filters.from}
          onChange={(e) => setFilters({ ...filters, from: e.target.value })}
        />
      </div>

      <div className="fault-table-wrap">
        {faults.length === 0 ? (
          <div className="empty-state">No faults match these filters yet.</div>
        ) : (
          <table className="fault-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Device</th>
                <th>Pole</th>
                <th>Fault Type</th>
                <th>Voltage</th>
                <th>Tension</th>
                <th>Relay</th>
                <th>Location</th>
                <th>SMS</th>
                <th>Call</th>
              </tr>
            </thead>
            <tbody>
              {faults.map((f) => (
                <tr key={f._id}>
                  <td>{new Date(f.timestamp).toLocaleString()}</td>
                  <td>{f.deviceId}</td>
                  <td>{f.poleId}</td>
                  <td>{f.faultType}</td>
                  <td>{f.voltage}</td>
                  <td>{f.tension}</td>
                  <td>{f.relayStatus}</td>
                  <td>
                    {f.latitude?.toFixed(3)}, {f.longitude?.toFixed(3)}
                  </td>
                  <td>
                    <span className={`alert-chip ${f.alertStatus?.sms?.sent ? "ok" : "fail"}`}>
                      {f.alertStatus?.sms?.sent ? "Sent" : "Failed"}
                    </span>
                  </td>
                  <td>
                    <span className={`alert-chip ${f.alertStatus?.call?.sent ? "ok" : "fail"}`}>
                      {f.alertStatus?.call?.sent ? "Sent" : "Failed"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
