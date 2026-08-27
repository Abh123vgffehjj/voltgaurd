import React from "react";

function StatCard({ label, value, sub, tone }) {
  return (
    <div className="summary-card">
      <div className="label">{label}</div>
      <div className={`value ${tone || ""}`}>{value}</div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  );
}

export default function SummaryCards({ stats }) {
  if (!stats) return null;

  const {
    overallStatus,
    connectedDevices,
    activeFaults,
    totalFaultsRecorded,
    latestFault,
  } = stats;

  return (
    <div className="summary-grid">
      <StatCard
        label="System Status"
        value={overallStatus}
        tone={overallStatus === "DANGER" ? "danger" : "safe"}
        sub="Live control-center state"
      />
      <StatCard label="Connected Devices" value={connectedDevices} sub="Reporting to backend" />
      <StatCard
        label="Active Faults"
        value={activeFaults}
        tone={activeFaults > 0 ? "danger" : "safe"}
        sub="Devices currently DANGER"
      />
      <StatCard label="Total Faults Logged" value={totalFaultsRecorded} sub="All-time history" />
      <StatCard
        label="Last Fault"
        value={latestFault ? latestFault.poleId : "None"}
        sub={latestFault ? new Date(latestFault.timestamp).toLocaleString() : "No faults recorded yet"}
      />
    </div>
  );
}
