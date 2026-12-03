import React from "react";

export default function TravelComparison({ comparison, onNavigate }) {
  if (!comparison || !Array.isArray(comparison.items) || comparison.items.length === 0) {
    return null;
  }

  return (
    <div className="pnb-ta-card" data-testid="travel-comparison">
      <div className="pnb-ta-card-header">
        <div>
          <h4 className="pnb-ta-card-title">Comparison ({comparison.vertical})</h4>
          {comparison.recommendedReason && (
            <p className="pnb-ta-card-sub">{comparison.recommendedReason}</p>
          )}
        </div>
      </div>

      <div className="pnb-ta-cards-stack">
        {comparison.items.map((item) => {
          const isRec = item.resultRef === comparison.recommendedResultRef;
          return (
            <div
              key={item.resultRef}
              style={{
                border: isRec ? "1px solid #16a34a" : "1px solid #e2e8f0",
                borderRadius: 10,
                padding: "8px 10px",
                background: isRec ? "#f0fdf4" : "#f8fafc",
              }}
            >
              <div className="pnb-ta-card-header">
                <div>
                  <strong style={{ fontSize: 12.5 }}>{item.title}</strong>
                  {isRec && (
                    <span className="pnb-ta-badge good" style={{ marginLeft: 6 }}>
                      Recommended
                    </span>
                  )}
                  {item.subtitle && <div className="pnb-ta-card-sub">{item.subtitle}</div>}
                </div>
                <div className="pnb-ta-price">₹{Number(item.price || 0).toLocaleString("en-IN")}</div>
              </div>
              <div className="pnb-ta-meta-row">
                {item.departureTime && (
                  <span>
                    {item.departureTime}
                    {item.arrivalTime ? ` → ${item.arrivalTime}` : ""}
                  </span>
                )}
                {item.duration && <span>· {item.duration}</span>}
                {typeof item.rating === "number" && item.rating > 0 && <span>· {item.rating}★</span>}
                {item.highlights && <span>· {item.highlights}</span>}
              </div>
              {item.navigationRoute && (
                <div className="pnb-ta-card-actions">
                  <button
                    type="button"
                    className="pnb-ta-card-btn primary"
                    onClick={() => onNavigate(item.navigationRoute, comparison.vertical, item.resultRef)}
                  >
                    Continue on PickNBook →
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
