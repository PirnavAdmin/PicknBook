import React from "react";

export default function FlightSearchCard({ flight, onPrompt, onNavigate, disabled }) {
  if (!flight) return null;

  return (
    <article className="pnb-ta-card" data-testid={`flight-card-${flight.resultRef}`}>
      <div className="pnb-ta-card-header">
        <div>
          <h4 className="pnb-ta-card-title">
            {flight.airline} {flight.flightNumber ? `(${flight.flightNumber})` : ""}
          </h4>
          <p className="pnb-ta-card-sub">
            {flight.origin} → {flight.destination} · {flight.cabinClass || "Economy"}
          </p>
        </div>
        <div className="pnb-ta-price">₹{Number(flight.fare || 0).toLocaleString("en-IN")}</div>
      </div>

      <div className="pnb-ta-meta-row">
        <span>
          <strong>{flight.departureTime}</strong> → <strong>{flight.arrivalTime}</strong>
        </span>
        {flight.duration && <span>· {flight.duration}</span>}
        <span className="pnb-ta-badge">
          {flight.stops === 0 ? "Non-stop" : `${flight.stops} stop(s)`}
        </span>
        {flight.checkInBaggage && <span className="pnb-ta-badge">Bag: {flight.checkInBaggage}</span>}
        {flight.isRefundable === true && <span className="pnb-ta-badge good">Refundable</span>}
      </div>

      <div className="pnb-ta-card-actions">
        <button
          type="button"
          className="pnb-ta-card-btn"
          disabled={disabled}
          onClick={() => onPrompt(`Get fare quote and baggage details for ${flight.resultRef}`, flight.resultRef)}
        >
          Fare Quote
        </button>
        <button
          type="button"
          className="pnb-ta-card-btn"
          disabled={disabled}
          onClick={() => onPrompt(`Show fare rules for ${flight.resultRef}`, flight.resultRef)}
        >
          Fare Rules
        </button>
        <button
          type="button"
          className="pnb-ta-card-btn"
          disabled={disabled}
          onClick={() => onPrompt(`Show read-only seat map for ${flight.resultRef}`, flight.resultRef)}
        >
          Seat Map
        </button>
        <button
          type="button"
          className="pnb-ta-card-btn primary"
          onClick={() => onNavigate(flight.navigationRoute, "flight", flight.resultRef)}
        >
          Continue →
        </button>
      </div>
    </article>
  );
}
