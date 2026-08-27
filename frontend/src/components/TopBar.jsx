import React, { useEffect, useState } from "react";

function VoltGuardMark() {
  // A small bolt-in-a-shield mark - kept simple, no external image needed.
  return (
    <svg className="mark" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 2 L28 7 V16 C28 23 22.5 28.5 16 30 C9.5 28.5 4 23 4 16 V7 Z" stroke="#3fd689" strokeWidth="2" />
      <path d="M18 9 L11 17.5 H15.5 L14 24 L22 14 H17 Z" fill="#3fd689" />
    </svg>
  );
}

export default function TopBar({ overallStatus }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const statusClass = overallStatus === "DANGER" ? "danger" : overallStatus === "WARNING" ? "warning" : "safe";
  const statusLabel = overallStatus || "SAFE";

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <VoltGuardMark />
        <div>
          <h1>VOLTGUARD</h1>
          <div className="subtitle">GRID FAULT DETECTION &amp; RESPONSE</div>
        </div>
      </div>
      <div className="topbar-status">
        <span className={`status-pill ${statusClass}`}>
          <span className="dot" />
          SYSTEM {statusLabel}
        </span>
        <span className="topbar-clock">{now.toLocaleString()}</span>
      </div>
    </header>
  );
}
