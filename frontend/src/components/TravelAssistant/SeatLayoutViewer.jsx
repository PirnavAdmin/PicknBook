import React from "react";

export default function SeatLayoutViewer({ resultType, layout, onNavigate }) {
  if (!layout) return null;

  const isBus = resultType === "busSeatLayout";
  const seats = Array.isArray(layout.seats) ? layout.seats : [];

  return (
    <div className="pnb-ta-card" data-testid="seat-layout-viewer">
      <div className="pnb-ta-card-header">
        <div>
          <h4 className="pnb-ta-card-title">
            {isBus ? `${layout.operatorName} — Seat Map` : `${layout.airline} — Cabin Seat Map`}
          </h4>
          <p className="pnb-ta-card-sub">
            Read-only preview · {layout.availableSeats} of {layout.totalSeats} seats open
            {isBus && ` (Lower: ${layout.lowerDeckAvailable}, Upper: ${layout.upperDeckAvailable})`}
          </p>
        </div>
        <span className="pnb-ta-badge">Read-Only</span>
      </div>

      {seats.length > 0 ? (
        <div className="pnb-ta-seat-grid">
          {seats.slice(0, 36).map((s, idx) => {
            const name = isBus ? s.seatName : s.seatCode;
            const cls = !s.isAvailable
              ? "booked"
              : s.isLadiesSeat
              ? "ladies"
              : "avail";
            return (
              <div
                key={`${name}_${idx}`}
                className={`pnb-ta-seat-cell ${cls}`}
                title={`${name} · ${s.isAvailable ? "Available" : "Occupied"}${s.fare || s.price ? ` · ₹${s.fare || s.price}` : ""}`}
              >
                <div>{name}</div>
                {s.isAvailable && (s.fare > 0 || s.price > 0) && (
                  <div style={{ fontSize: 9.5, fontWeight: 600 }}>
                    ₹{Math.round(s.fare || s.price)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="pnb-ta-card-sub" style={{ marginTop: 8 }}>
          Live seat selection is displayed directly on PickNBook&apos;s official booking page.
        </p>
      )}

      {layout.navigationRoute && (
        <div className="pnb-ta-card-actions">
          <button
            type="button"
            className="pnb-ta-card-btn primary"
            onClick={() => onNavigate(layout.navigationRoute, isBus ? "bus" : "flight", layout.resultRef)}
          >
            Select Seat on PickNBook →
          </button>
        </div>
      )}
    </div>
  );
}
