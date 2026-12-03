import React from "react";

export default function BusSearchCard({ bus, onPrompt, onNavigate, disabled }) {
  if (!bus) return null;

  return (
    <article className="pnb-ta-card" data-testid={`bus-card-${bus.resultRef}`}>
      <div className="pnb-ta-card-header">
        <div>
          <h4 className="pnb-ta-card-title">{bus.operatorName}</h4>
          <p className="pnb-ta-card-sub">{bus.busType || "Bus Service"}</p>
        </div>
        <div className="pnb-ta-price">₹{Number(bus.fare || 0).toLocaleString("en-IN")}</div>
      </div>

      <div className="pnb-ta-meta-row">
        <span>
          <strong>{bus.departureTime}</strong> → <strong>{bus.arrivalTime}</strong>
        </span>
        {bus.duration && <span>· {bus.duration}</span>}
        {typeof bus.availableSeats === "number" && (
          <span className="pnb-ta-badge good">{bus.availableSeats} seats left</span>
        )}
        {bus.isAc === true && <span className="pnb-ta-badge">AC</span>}
        {bus.isSleeper === true && <span className="pnb-ta-badge">Sleeper</span>}
      </div>

      {Array.isArray(bus.boardingPointsPreview) && bus.boardingPointsPreview.length > 0 && (
        <div className="pnb-ta-card-sub" style={{ marginTop: 6 }}>
          Boarding: {bus.boardingPointsPreview.slice(0, 2).join(", ")}
        </div>
      )}

      <div className="pnb-ta-card-actions">
        <button
          type="button"
          className="pnb-ta-card-btn"
          disabled={disabled}
          onClick={() => onPrompt(`Show boarding and dropping points for ${bus.resultRef}`, bus.resultRef)}
        >
          Boarding Points
        </button>
        <button
          type="button"
          className="pnb-ta-card-btn"
          disabled={disabled}
          onClick={() => onPrompt(`Show read-only seat layout for ${bus.resultRef}`, bus.resultRef)}
        >
          View Seats
        </button>
        <button
          type="button"
          className="pnb-ta-card-btn primary"
          onClick={() => onNavigate(bus.navigationRoute, "bus", bus.resultRef)}
        >
          Continue on PickNBook →
        </button>
      </div>
    </article>
  );
}
