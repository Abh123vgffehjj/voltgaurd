import React from "react";

// A simplified electrical single-line diagram: the same schematic style
// utility engineers use to represent a circuit at a glance. Source (left)
// -> pole with relay/breaker (middle) -> load (right). When the relay is
// ON, dashes animate along the line to suggest live power flow. When a
// fault trips the relay, the flow freezes and a break mark appears.
export default function SingleLineDiagram({ relayOn, danger }) {
  const midX = 150;

  return (
    <svg
      className={`sld ${danger ? "danger" : ""}`}
      viewBox="0 0 300 76"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={relayOn ? "Circuit closed, power flowing" : "Circuit open, power disconnected"}
    >
      {/* source node */}
      <circle className="node" cx="20" cy="38" r="6" />
      {/* left rail */}
      <line className="rail" x1="26" y1="38" x2={midX - 14} y2="38" />
      {/* pole */}
      <line className="rail" x1={midX} y1="14" x2={midX} y2="62" />
      <line className="rail" x1={midX - 10} y1="20" x2={midX + 10} y2="20" />

      {relayOn ? (
        <line className="rail" x1={midX - 14} y1="38" x2={midX + 14} y2="38" />
      ) : (
        <>
          <line className="rail" x1={midX - 14} y1="38" x2={midX - 4} y2="30" />
          <line className="rail" x1={midX + 4} y1="46" x2={midX + 14} y2="38" />
          <line className="break-x" x1={midX - 6} y1="30" x2={midX + 6} y2="46" />
          <line className="break-x" x1={midX - 6} y1="46" x2={midX + 6} y2="30" />
        </>
      )}

      {/* right rail */}
      <line className="rail" x1={midX + 14} y1="38" x2="274" y2="38" />
      {/* load node */}
      <circle className="node" cx="280" cy="38" r="6" />

      {/* animated flow overlay - only rendered when the relay is closed */}
      {relayOn && <line className="flow" x1="26" y1="38" x2="274" y2="38" />}
    </svg>
  );
}
