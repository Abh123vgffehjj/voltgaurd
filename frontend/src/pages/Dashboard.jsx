import React, { useEffect, useState } from "react";
import TopBar from "../components/TopBar";
import SummaryCards from "../components/SummaryCards";
import DeviceGrid from "../components/DeviceGrid";
import LocationPanel from "../components/LocationPanel";
import SensorChart from "../components/SensorChart";
import FaultTable from "../components/FaultTable";
import { fetchDashboardStats, fetchDevices } from "../services/api";

const POLL_MS = 4000; // "near real-time": simple polling, no WebSockets needed

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);
  const [connectionError, setConnectionError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadAll() {
      try {
        const [statsData, deviceData] = await Promise.all([
          fetchDashboardStats(),
          fetchDevices(),
        ]);
        if (cancelled) return;
        setStats(statsData);
        setDevices(deviceData);
        setConnectionError(false);
        if (!selectedDeviceId && deviceData.length > 0) {
          setSelectedDeviceId(deviceData[0].deviceId);
        }
      } catch (err) {
        console.error("Dashboard load failed:", err.message);
        if (!cancelled) setConnectionError(true);
      }
    }

    loadAll();
    const interval = setInterval(loadAll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="app-shell">
      <TopBar overallStatus={stats?.overallStatus} />

      <main className="main">
        {connectionError && (
          <div className="panel" style={{ marginBottom: 16, borderColor: "var(--danger)" }}>
            Can&apos;t reach the backend right now. Check that
            <code> VITE_API_URL</code> in your frontend&apos;s <code>.env</code>{" "}
            points to a running backend, and that the backend&apos;s CORS
            settings allow this URL.
          </div>
        )}

        <section>
          <SummaryCards stats={stats} />
        </section>

        <div className="section-title">Devices</div>
        <DeviceGrid devices={devices} />

        <div className="section-title">Location &amp; Sensor Trend</div>
        <div className="panel-row">
          <LocationPanel fault={stats?.latestFault} />
          <SensorChart deviceId={selectedDeviceId} />
        </div>

        <div className="section-title">Fault History</div>
        <FaultTable devices={devices} />

        <div className="footer-note">
          VoltGuard prototype — power line, tension, voltage, and GPS are
          SIMULATED. Backend, database, and alerts are real cloud services.
        </div>
      </main>
    </div>
  );
}
