import React from "react";

export default function HotelSearchCard({ hotel, onPrompt, onNavigate, disabled }) {
  if (!hotel) return null;

  return (
    <article className="pnb-ta-card" data-testid={`hotel-card-${hotel.resultRef}`}>
      <div className="pnb-ta-card-header">
        <div>
          <h4 className="pnb-ta-card-title">{hotel.hotelName}</h4>
          <p className="pnb-ta-card-sub">
            {hotel.location || hotel.city}
            {hotel.starRating ? ` · ${hotel.starRating}★` : ""}
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="pnb-ta-price">₹{Number(hotel.price || 0).toLocaleString("en-IN")}</div>
          {hotel.pricePerNight && (
            <div className="pnb-ta-card-sub">
              ₹{Number(hotel.pricePerNight).toLocaleString("en-IN")}/night
            </div>
          )}
        </div>
      </div>

      <div className="pnb-ta-meta-row">
        {hotel.roomCategorySummary && <span className="pnb-ta-badge">{hotel.roomCategorySummary}</span>}
        {hotel.mealPlan && <span className="pnb-ta-badge">{hotel.mealPlan}</span>}
        {hotel.freeCancellation === true && (
          <span className="pnb-ta-badge good">Free Cancellation</span>
        )}
      </div>

      {hotel.cancellationPolicySummary && (
        <div className="pnb-ta-card-sub" style={{ marginTop: 6 }}>
          {hotel.cancellationPolicySummary}
        </div>
      )}

      <div className="pnb-ta-card-actions">
        <button
          type="button"
          className="pnb-ta-card-btn"
          disabled={disabled}
          onClick={() => onPrompt(`Show available rooms and cancellation policies for ${hotel.resultRef}`, hotel.resultRef)}
        >
          View Rooms
        </button>
        <button
          type="button"
          className="pnb-ta-card-btn"
          disabled={disabled}
          onClick={() => onPrompt(`Show hotel details and amenities for ${hotel.resultRef}`, hotel.resultRef)}
        >
          Hotel Info
        </button>
        <button
          type="button"
          className="pnb-ta-card-btn primary"
          onClick={() => onNavigate(hotel.navigationRoute, "hotel", hotel.resultRef)}
        >
          View on PickNBook →
        </button>
      </div>
    </article>
  );
}
