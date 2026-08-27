import React from "react";

// Uses OpenStreetMap's free embeddable iframe, which needs NO API key -
// a good fit for a student prototype. If you'd rather use Google Maps,
// see docs/deployment.md for how to add a Maps JavaScript API key instead.
export default function LocationPanel({ fault }) {
  if (!fault) {
    return (
      <div className="panel">
        <h3>Fault Location</h3>
        <div className="empty-state">No fault location to display yet.</div>
      </div>
    );
  }

  const { latitude, longitude, poleId, deviceId } = fault;
  const delta = 0.01;
  const bbox = `${longitude - delta}%2C${latitude - delta}%2C${longitude + delta}%2C${latitude + delta}`;
  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude}%2C${longitude}`;
  const mapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;

  return (
    <div className="panel">
      <h3>Fault Location</h3>
      <iframe
        className="map-frame"
        title="Fault location map"
        src={embedUrl}
        loading="lazy"
      />
      <div>
        <a className="map-link" href={mapsLink} target="_blank" rel="noreferrer">
          Open in Google Maps &rarr;
        </a>
      </div>
      <div className="gps-note">
        Showing {deviceId} at Pole {poleId} ({latitude.toFixed(4)}, {longitude.toFixed(4)}) — SIMULATED GPS coordinates for this prototype.
      </div>
    </div>
  );
}
