import React from "react";
import { RotateCw } from "lucide-react";
import BusSearchCard from "./BusSearchCard";
import FlightSearchCard from "./FlightSearchCard";
import HotelSearchCard from "./HotelSearchCard";
import TravelComparison from "./TravelComparison";
import SeatLayoutViewer from "./SeatLayoutViewer";
import QuickReplies from "./QuickReplies";
import TravelAssistantActions from "./TravelAssistantActions";

function renderInlineBold(line, keyPrefix) {
  const parts = String(line || "").split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={`${keyPrefix}_b_${idx}`}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={`${keyPrefix}_t_${idx}`}>{part}</React.Fragment>;
  });
}

function renderFormattedText(text) {
  const lines = String(text || "").split(/\r?\n/);
  return lines.map((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return <div key={`sp_${idx}`} className="pnb-ta-line-gap" />;
    const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      return (
        <div key={`bl_${idx}`} className="pnb-ta-bullet">
          <span className="pnb-ta-bullet-dot">•</span>
          <span>{renderInlineBold(bulletMatch[1], `bl_${idx}`)}</span>
        </div>
      );
    }
    return (
      <div key={`ln_${idx}`} className="pnb-ta-line">
        {renderInlineBold(trimmed, `ln_${idx}`)}
      </div>
    );
  });
}

export default function MessageBubble({
  msg,
  isLatestAssistant,
  isSending,
  onPrompt,
  onNavigate,
  onActionClick,
  onRetry,
}) {
  const resultType = msg.resultType || "none";
  const data = msg.data;

  const renderFilterPills = () => {
    if (!isLatestAssistant) return null;
    if (resultType === "busSearchResults") {
      return (
        <div className="pnb-ta-filter-bar" role="group" aria-label="Quick bus filters">
          <button type="button" className="pnb-ta-filter-pill" onClick={() => onPrompt("Filter to AC sleeper buses")}>AC Sleeper</button>
          <button type="button" className="pnb-ta-filter-pill" onClick={() => onPrompt("Show buses under 1000 rupees")}>Under ₹1000</button>
          <button type="button" className="pnb-ta-filter-pill" onClick={() => onPrompt("Which bus is cheapest?")}>Cheapest</button>
        </div>
      );
    }
    if (resultType === "flightSearchResults") {
      return (
        <div className="pnb-ta-filter-bar" role="group" aria-label="Quick flight filters">
          <button type="button" className="pnb-ta-filter-pill" onClick={() => onPrompt("Show non-stop flights only")}>Non-stop</button>
          <button type="button" className="pnb-ta-filter-pill" onClick={() => onPrompt("Show only morning flights")}>Morning</button>
          <button type="button" className="pnb-ta-filter-pill" onClick={() => onPrompt("Which flight has the shortest duration?")}>Shortest</button>
        </div>
      );
    }
    if (resultType === "hotelSearchResults") {
      return (
        <div className="pnb-ta-filter-bar" role="group" aria-label="Quick hotel filters">
          <button type="button" className="pnb-ta-filter-pill" onClick={() => onPrompt("Show hotels with free cancellation")}>Free Cancellation</button>
          <button type="button" className="pnb-ta-filter-pill" onClick={() => onPrompt("Show 4 star or higher hotels")}>4★ &amp; Above</button>
          <button type="button" className="pnb-ta-filter-pill" onClick={() => onPrompt("Compare top hotels by rating and price")}>Compare</button>
        </div>
      );
    }
    return null;
  };

  const renderStructuredResults = () => {
    if (!data) return null;

    if (resultType === "busSearchResults" && Array.isArray(data) && data.length > 0) {
      return (
        <div className="pnb-ta-cards-stack">
          {data.map((bus) => (
            <BusSearchCard
              key={bus.resultRef}
              bus={bus}
              disabled={isSending}
              onPrompt={onPrompt}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      );
    }

    if (resultType === "flightSearchResults" && Array.isArray(data) && data.length > 0) {
      return (
        <div className="pnb-ta-cards-stack">
          {data.map((flight) => (
            <FlightSearchCard
              key={flight.resultRef}
              flight={flight}
              disabled={isSending}
              onPrompt={onPrompt}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      );
    }

    if (resultType === "hotelSearchResults" && Array.isArray(data) && data.length > 0) {
      return (
        <div className="pnb-ta-cards-stack">
          {data.map((hotel) => (
            <HotelSearchCard
              key={hotel.resultRef}
              hotel={hotel}
              disabled={isSending}
              onPrompt={onPrompt}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      );
    }

    if (resultType === "comparison") {
      return <TravelComparison comparison={data} onNavigate={onNavigate} />;
    }

    if (resultType === "busSeatLayout" || resultType === "flightSeatMap") {
      return <SeatLayoutViewer resultType={resultType} layout={data} onNavigate={onNavigate} />;
    }

    if (resultType === "busDetails" && data) {
      return (
        <div className="pnb-ta-card" style={{ marginTop: 8 }}>
          <h4 className="pnb-ta-card-title">{data.operatorName} — Boarding &amp; Dropping Points</h4>
          <p className="pnb-ta-card-sub">
            {data.origin} → {data.destination} · {data.departureTime}
          </p>
          {Array.isArray(data.boardingPoints) && data.boardingPoints.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <strong style={{ fontSize: 11.5 }}>Boarding Points:</strong>
              {data.boardingPoints.slice(0, 6).map((bp, i) => (
                <div key={`bp_${i}`} className="pnb-ta-card-sub">
                  • {bp.name} {bp.time ? `(${bp.time})` : ""} {bp.landmark ? `— ${bp.landmark}` : ""}
                </div>
              ))}
            </div>
          )}
          {Array.isArray(data.droppingPoints) && data.droppingPoints.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <strong style={{ fontSize: 11.5 }}>Dropping Points:</strong>
              {data.droppingPoints.slice(0, 5).map((dp, i) => (
                <div key={`dp_${i}`} className="pnb-ta-card-sub">
                  • {dp.name} {dp.time ? `(${dp.time})` : ""}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (resultType === "flightFareQuote" && data) {
      return (
        <div className="pnb-ta-card" style={{ marginTop: 8 }} data-testid={`flight-quote-${data.resultRef}`}>
          <div className="pnb-ta-card-header">
            <div>
              <h4 className="pnb-ta-card-title">{data.airline} — Live Fare Quote</h4>
              <p className="pnb-ta-card-sub">
                {data.origin || ""} → {data.destination || ""}
              </p>
            </div>
            <div className="pnb-ta-price">₹{Number(data.finalFare || 0).toLocaleString("en-IN")}</div>
          </div>
          <div className="pnb-ta-meta-row">
            <span className="pnb-ta-badge">Base: ₹{Number(data.baseFare || 0).toLocaleString("en-IN")}</span>
            <span className="pnb-ta-badge">Taxes/Fees: ₹{Number(data.taxes || 0).toLocaleString("en-IN")}</span>
            {data.isPriceChanged && <span className="pnb-ta-badge">Fare Updated</span>}
            {data.isRefundable === true && <span className="pnb-ta-badge good">Refundable</span>}
            {data.isRefundable === false && <span className="pnb-ta-badge">Non-Refundable</span>}
            {data.baggageAllowance && <span className="pnb-ta-badge">Check-in: {data.baggageAllowance}</span>}
            {data.cabinBaggage && <span className="pnb-ta-badge">Cabin: {data.cabinBaggage}</span>}
          </div>
          {Array.isArray(data.ssrOptions) && data.ssrOptions.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <strong style={{ fontSize: 11.5 }}>Optional Add-ons (Read-Only):</strong>
              {data.ssrOptions.slice(0, 4).map((ssr, i) => (
                <div key={`ssr_${i}`} className="pnb-ta-card-sub">
                  • {ssr.type}: {ssr.description || ssr.code} — ₹{Number(ssr.price || 0).toLocaleString("en-IN")}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (resultType === "flightFareRules" && data) {
      return (
        <div className="pnb-ta-card" style={{ marginTop: 8 }} data-testid={`flight-rules-${data.resultRef}`}>
          <h4 className="pnb-ta-card-title">
            {data.airline} — Fare Rules {data.fareBasisCode ? `(${data.fareBasisCode})` : ""}
          </h4>
          {(data.origin || data.destination) && (
            <p className="pnb-ta-card-sub">{data.origin} → {data.destination}</p>
          )}
          {Array.isArray(data.rules) && data.rules.slice(0, 4).map((rule, idx) => (
            <div key={`rule_${idx}`} className="pnb-ta-card-sub" style={{ marginTop: 6 }}>
              • {rule}
            </div>
          ))}
        </div>
      );
    }

    if (resultType === "hotelDetails" && data) {
      return (
        <div className="pnb-ta-card" style={{ marginTop: 8 }} data-testid={`hotel-details-${data.resultRef}`}>
          <h4 className="pnb-ta-card-title">
            {data.hotelName} {data.starRating ? `· ${data.starRating}★` : ""}
          </h4>
          <p className="pnb-ta-card-sub">{data.address || data.city}</p>
          {data.description && (
            <p className="pnb-ta-card-sub" style={{ marginTop: 6 }}>{data.description}</p>
          )}
          {Array.isArray(data.facilities) && data.facilities.length > 0 && (
            <div className="pnb-ta-meta-row">
              {data.facilities.slice(0, 8).map((f, i) => (
                <span key={`fac_${i}`} className="pnb-ta-badge">{f}</span>
              ))}
            </div>
          )}
          {data.policy && (
            <div className="pnb-ta-card-sub" style={{ marginTop: 6 }}>
              <strong>Policies:</strong> {data.policy}
            </div>
          )}
        </div>
      );
    }

    if (resultType === "hotelRooms" && data && Array.isArray(data.rooms)) {
      return (
        <div className="pnb-ta-card" style={{ marginTop: 8 }}>
          <h4 className="pnb-ta-card-title">{data.hotelName} — Available Rooms (Read-Only)</h4>
          <div className="pnb-ta-cards-stack">
            {data.rooms.slice(0, 6).map((rm, idx) => (
              <div key={`rm_${idx}`} style={{ borderTop: idx > 0 ? "1px solid #f1f5f9" : "none", paddingTop: idx > 0 ? 6 : 0 }}>
                <div className="pnb-ta-card-header">
                  <strong style={{ fontSize: 12 }}>{rm.roomName}</strong>
                  <span className="pnb-ta-price">₹{Number(rm.totalPrice || 0).toLocaleString("en-IN")}</span>
                </div>
                <div className="pnb-ta-meta-row">
                  {rm.mealBasis && <span className="pnb-ta-badge">{rm.mealBasis}</span>}
                  {rm.fullRefundAllowed && <span className="pnb-ta-badge good">Free Cancellation</span>}
                </div>
                {rm.cancellationPolicyText && (
                  <div className="pnb-ta-card-sub">{rm.cancellationPolicyText}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className={`pnb-ta-msg ${msg.role}`}>
      <div className="pnb-ta-bubble">
        {msg.role === "assistant" ? renderFormattedText(msg.text) : msg.text}
      </div>

      {msg.role === "assistant" && renderFilterPills()}
      {msg.role === "assistant" && renderStructuredResults()}

      {msg.role === "assistant" && (
        <TravelAssistantActions
          actions={msg.actions}
          supportPrefill={msg.supportPrefill}
          onActionClick={onActionClick}
        />
      )}

      {msg.role === "assistant" && msg.errorRetryText && (
        <button
          type="button"
          className="pnb-ta-retry-btn"
          disabled={isSending}
          onClick={() => onRetry(msg.errorRetryText)}
        >
          <RotateCw size={12} />
          <span>Retry</span>
        </button>
      )}

      {msg.role === "assistant" && msg.disclaimer && (
        <div className="pnb-ta-disclaimer">{msg.disclaimer}</div>
      )}

      {isLatestAssistant && (
        <QuickReplies
          quickReplies={msg.quickReplies}
          disabled={isSending}
          onSelect={(chip) => onPrompt(chip)}
        />
      )}
    </div>
  );
}
