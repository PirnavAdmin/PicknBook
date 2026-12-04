/* eslint-disable */
import React, { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Building2,
  Bus,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  GitCompare,
  HelpCircle,
  IndianRupee,
  MapPin,
  Navigation,
  Plane,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Star,
  Tag,
  Trash2,
  Wallet,
} from "lucide-react";
import TravelAssistantBookingHistoryCard from "./TravelAssistantBookingHistoryCard";
import { isSafeExternalMapUrl, isSafeTravelAssistantRoute } from "../../utils/travelAssistantSafety";

function formatInr(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n)) return "₹0";
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(n))}`;
}

export default function TravelAssistantStructuredCard({
  card,
  onNavigate,
  onPrompt,
  onApplyCoupon,
  onToggleCompare,
  isCompared = false,
  onUpdateItinerary,
}) {
  const [customPlaceInput, setCustomPlaceInput] = useState({});
  const [couponValidationMsg, setCouponValidationMsg] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const data = card?.data || {};
  const type = card?.cardType || "";
  const [slotForm, setSlotForm] = useState(() => ({
    from: "",
    to: "",
    date: data.defaultDate || new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    destination: "",
    checkIn: data.defaultDate || new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    checkOut: data.defaultCheckOut || new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    days: "3",
    budget: "20000",
  }));

  const handleAction = async (action) => {
    if (!action) return;
    const actionType = String(action.type || action.actionType || "").toLowerCase();

    if (actionType === "navigate" && action.route) {
      if (isSafeTravelAssistantRoute(action.route)) {
        onNavigate?.(action.route, action);
      }
      return;
    }

    if (actionType === "open_map" && action.route) {
      if (isSafeExternalMapUrl(action.route)) {
        window.open(action.route, "_blank", "noopener,noreferrer");
      }
      return;
    }

    if (actionType === "prompt" && (action.promptText || action.label)) {
      onPrompt?.(action.promptText || action.label);
      return;
    }

    if (actionType === "apply_coupon" && action.payload) {
      const msg = await onApplyCoupon?.(action.payload);
      if (msg) setCouponValidationMsg(msg);
    }
  };

  if (type === "search_link") {
    return (
      <div className="askai-card askai-search-link-card">
        <div className="askai-card-head">
          <div className="askai-card-title-row">
            <span className="askai-badge-icon"><Search size={15} /></span>
            <div>
              <div className="askai-card-title">{card.title}</div>
              {card.subtitle && <div className="askai-card-subtitle">{card.subtitle}</div>}
            </div>
          </div>
          <div className="askai-card-actions">
            {(card.actions || []).map((a, idx) => (
              <button key={idx} type="button" className="askai-btn-primary" onClick={() => handleAction(a)}>
                {a.label} <ExternalLink size={13} />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === "search_prompt_form") {
    const sType = data.searchType || "bus";
    const handleFormSubmit = (e) => {
      e.preventDefault();
      if (sType === "bus" && slotForm.from.trim() && slotForm.to.trim()) {
        onPrompt?.(`Search buses from ${slotForm.from.trim()} to ${slotForm.to.trim()} on ${slotForm.date}`);
      } else if (sType === "flight" && slotForm.from.trim() && slotForm.to.trim()) {
        onPrompt?.(`Search flights from ${slotForm.from.trim()} to ${slotForm.to.trim()} on ${slotForm.date}`);
      } else if (sType === "hotel" && slotForm.destination.trim()) {
        onPrompt?.(`Search hotels in ${slotForm.destination.trim()} from ${slotForm.checkIn} to ${slotForm.checkOut}`);
      } else if (sType === "trip" && slotForm.destination.trim()) {
        onPrompt?.(`Plan a ${slotForm.days || 3}-day trip to ${slotForm.destination.trim()} under ₹${slotForm.budget || 20000}`);
      } else if (sType === "nearby" && slotForm.destination.trim()) {
        onPrompt?.(`Find nearby attractions in ${slotForm.destination.trim()}`);
      }
    };

    return (
      <form className="askai-card askai-prompt-form-card" onSubmit={handleFormSubmit}>
        <div className="askai-card-head">
          <div className="askai-card-title-row">
            <span className="askai-badge-icon">
              {sType === "flight" ? <Plane size={15} /> : sType === "hotel" ? <Building2 size={15} /> : sType === "nearby" ? <MapPin size={15} /> : <Bus size={15} />}
            </span>
            <div>
              <div className="askai-card-title">{card.title}</div>
              {card.subtitle && <div className="askai-card-subtitle">{card.subtitle}</div>}
            </div>
          </div>
        </div>

        {(sType === "bus" || sType === "flight") && (
          <div className="askai-prompt-form-grid">
            <label>
              <span>From</span>
              <input
                type="text"
                required
                placeholder={sType === "flight" ? "Origin city or airport (e.g. Hyderabad)" : "Origin city (e.g. Hyderabad)"}
                value={slotForm.from}
                onChange={(e) => setSlotForm((p) => ({ ...p, from: e.target.value }))}
              />
            </label>
            <label>
              <span>To</span>
              <input
                type="text"
                required
                placeholder={sType === "flight" ? "Destination city or airport (e.g. Delhi)" : "Destination city (e.g. Bangalore)"}
                value={slotForm.to}
                onChange={(e) => setSlotForm((p) => ({ ...p, to: e.target.value }))}
              />
            </label>
            <label>
              <span>Travel Date</span>
              <input
                type="date"
                required
                value={slotForm.date}
                onChange={(e) => setSlotForm((p) => ({ ...p, date: e.target.value }))}
              />
            </label>
          </div>
        )}

        {sType === "hotel" && (
          <div className="askai-prompt-form-grid">
            <label>
              <span>Destination City</span>
              <input
                type="text"
                required
                placeholder="City (e.g. Goa, Mumbai, Hyderabad)"
                value={slotForm.destination}
                onChange={(e) => setSlotForm((p) => ({ ...p, destination: e.target.value }))}
              />
            </label>
            <label>
              <span>Check-in</span>
              <input
                type="date"
                required
                value={slotForm.checkIn}
                onChange={(e) => setSlotForm((p) => ({ ...p, checkIn: e.target.value }))}
              />
            </label>
            <label>
              <span>Check-out</span>
              <input
                type="date"
                required
                value={slotForm.checkOut}
                onChange={(e) => setSlotForm((p) => ({ ...p, checkOut: e.target.value }))}
              />
            </label>
          </div>
        )}

        {sType === "trip" && (
          <div className="askai-prompt-form-grid">
            <label>
              <span>Destination</span>
              <input
                type="text"
                required
                placeholder="e.g. Mysore, Jaipur, Goa"
                value={slotForm.destination}
                onChange={(e) => setSlotForm((p) => ({ ...p, destination: e.target.value }))}
              />
            </label>
            <label>
              <span>Days</span>
              <input
                type="number"
                min="1"
                max="14"
                value={slotForm.days}
                onChange={(e) => setSlotForm((p) => ({ ...p, days: e.target.value }))}
              />
            </label>
            <label>
              <span>Budget (INR)</span>
              <input
                type="number"
                min="2000"
                step="500"
                value={slotForm.budget}
                onChange={(e) => setSlotForm((p) => ({ ...p, budget: e.target.value }))}
              />
            </label>
          </div>
        )}

        {sType === "nearby" && (
          <div className="askai-prompt-form-grid">
            <label>
              <span>City or Area</span>
              <input
                type="text"
                required
                placeholder="Enter city name (e.g. Mysore, Goa)"
                value={slotForm.destination}
                onChange={(e) => setSlotForm((p) => ({ ...p, destination: e.target.value }))}
              />
            </label>
          </div>
        )}

        <div className="askai-card-actions">
          <button type="submit" className="askai-btn-primary">
            <Search size={13} />{" "}
            {sType === "flight"
              ? "Search Flights"
              : sType === "hotel"
                ? "Search Hotels"
                : sType === "trip"
                  ? "Plan Trip"
                  : sType === "nearby"
                    ? "Find Places"
                    : "Search Buses"}
          </button>
        </div>
      </form>
    );
  }

  if (type === "flight_result") {
    return (
      <div className="askai-card askai-result-card">
        <div className="askai-card-head">
          <div className="askai-card-title-row">
            <span className="askai-badge-icon"><Plane size={15} /></span>
            <div>
              <div className="askai-card-title">{data.airline || card.title}</div>
              <div className="askai-card-subtitle">{data.flightNumber} · {data.stopsLabel || "Flight"}</div>
            </div>
          </div>
          <div className="askai-price-pill">{formatInr(data.fareInr)}</div>
        </div>
        <div className="askai-card-meta-grid">
          <div><span>Route</span><strong>{data.origin} → {data.destination}</strong></div>
          <div><span>Departs</span><strong>{String(data.departureTime || "--").replace("T", " ").slice(0, 16)}</strong></div>
          <div><span>Arrives</span><strong>{String(data.arrivalTime || "--").replace("T", " ").slice(0, 16)}</strong></div>
          <div><span>Duration</span><strong>{data.durationLabel || "--"}</strong></div>
          <div><span>Baggage</span><strong>{data.baggage || "Standard"}</strong></div>
        </div>
        <div className="askai-card-actions">
          {onToggleCompare && (
            <button
              type="button"
              className={`askai-btn-outline ${isCompared ? "active" : ""}`}
              onClick={() => onToggleCompare(card)}
            >
              <GitCompare size={14} /> {isCompared ? "Compared" : "Compare"}
            </button>
          )}
          {(card.actions || []).map((a, idx) => (
            <button key={idx} type="button" className={idx === 0 ? "askai-btn-primary" : "askai-btn-outline"} onClick={() => handleAction(a)}>
              {a.label} {idx === 0 && <ArrowRight size={14} />}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === "bus_result") {
    return (
      <div className="askai-card askai-result-card">
        <div className="askai-card-head">
          <div className="askai-card-title-row">
            <span className="askai-badge-icon"><Bus size={15} /></span>
            <div>
              <div className="askai-card-title">{data.operatorName || card.title}</div>
              <div className="askai-card-subtitle">{data.busType || card.subtitle}</div>
            </div>
          </div>
          <div className="askai-price-pill">{formatInr(data.fareInr)}</div>
        </div>
        <div className="askai-card-meta-grid">
          <div><span>Departure</span><strong>{data.departureTime || "--"}</strong></div>
          <div><span>Arrival</span><strong>{data.arrivalTime || "--"}</strong></div>
          <div><span>Duration</span><strong>{data.duration || "--"}</strong></div>
          <div><span>Seats Left</span><strong>{data.availableSeats ?? "--"}</strong></div>
          {(data.boardingPointsCount > 0 || data.droppingPointsCount > 0) && (
            <div><span>Points</span><strong>{data.boardingPointsCount} BP / {data.droppingPointsCount} DP</strong></div>
          )}
        </div>
        <div className="askai-card-actions">
          {onToggleCompare && (
            <button type="button" className={`askai-btn-outline ${isCompared ? "active" : ""}`} onClick={() => onToggleCompare(card)}>
              <GitCompare size={14} /> {isCompared ? "Compared" : "Compare"}
            </button>
          )}
          {(card.actions || []).map((a, idx) => (
            <button key={idx} type="button" className={idx === 0 ? "askai-btn-primary" : "askai-btn-outline"} onClick={() => handleAction(a)}>
              {a.label} {idx === 0 && <ArrowRight size={14} />}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === "hotel_result") {
    return (
      <div className="askai-card askai-hotel-card">
        <div className="askai-hotel-row">
          {data.imageUrl ? (
            <img src={data.imageUrl} alt={data.hotelName || "Hotel"} className="askai-hotel-thumb" />
          ) : (
            <div className="askai-hotel-thumb-placeholder"><Building2 size={24} /></div>
          )}
          <div className="askai-hotel-info">
            <div className="askai-card-head">
              <div>
                <div className="askai-card-title">{data.hotelName || card.title}</div>
                <div className="askai-card-subtitle">
                  <Star size={12} fill="#f59e0b" color="#f59e0b" /> {data.rating || "-"} · {data.location || ""}
                </div>
              </div>
              <div className="askai-price-pill">{formatInr(data.perNightInr || data.priceInr)}</div>
            </div>
            <div className="askai-hotel-room">{data.roomCategory || "Room available"} · {data.policy || ""}</div>
            {Array.isArray(data.amenities) && data.amenities.length > 0 && (
              <div className="askai-chip-row">
                {data.amenities.slice(0, 4).map((am, i) => (
                  <span key={i} className="askai-mini-chip">{typeof am === "object" ? am.name || am.Name : am}</span>
                ))}
              </div>
            )}
            <div className="askai-card-actions">
              {(card.actions || []).map((a, idx) => (
                <button key={idx} type="button" className={idx === 0 ? "askai-btn-primary" : "askai-btn-outline"} onClick={() => handleAction(a)}>
                  {a.label} {idx === 0 && <ArrowRight size={14} />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "itinerary") {
    const days = Array.isArray(data.dayWisePlan) ? data.dayWisePlan : [];
    const costs = data.costBreakdown || {};
    return (
      <div className="askai-card askai-itinerary-card">
        <div className="askai-card-head">
          <div>
            <div className="askai-card-title">{card.title}</div>
            <div className="askai-card-subtitle">{card.subtitle}</div>
          </div>
          {onUpdateItinerary && (
            <button
              type="button"
              className="askai-btn-outline"
              onClick={() => onUpdateItinerary({ action: "regenerate", itinerary: data })}
            >
              <RefreshCw size={13} /> Regenerate
            </button>
          )}
        </div>
        <div className="askai-budget-banner">
          <span><strong>Est. Stay:</strong> {formatInr(costs.accommodationEstimateInr)}</span>
          <span><strong>Est. Travel:</strong> {formatInr(costs.transportEstimateInr)}</span>
          <span><strong>Est. Activities:</strong> {formatInr(costs.localFoodAndActivitiesEstimateInr)}</span>
        </div>
        <p className="askai-cost-disclaimer">{data.costNote || "Estimated costs only — select live searches below for confirmed fares."}</p>
        <div className="askai-itinerary-days">
          {days.map((d, dIdx) => (
            <div key={dIdx} className="askai-day-box">
              <div className="askai-day-header">
                <strong>{d.title || `Day ${d.day}`}</strong>
                <span>Est. local: {formatInr(d.estimatedLocalCostInr)}</span>
              </div>
              <ul className="askai-day-places">
                {(d.places || []).map((place, pIdx) => (
                  <li key={pIdx}>
                    <span>{place}</span>
                    {onUpdateItinerary && (
                      <div className="askai-place-controls">
                        <button type="button" title="Move up" onClick={() => onUpdateItinerary({ action: "move_up", dayIndex: dIdx, placeIndex: pIdx, itinerary: data })}><ArrowUp size={12} /></button>
                        <button type="button" title="Move down" onClick={() => onUpdateItinerary({ action: "move_down", dayIndex: dIdx, placeIndex: pIdx, itinerary: data })}><ArrowDown size={12} /></button>
                        <button type="button" title="Remove" onClick={() => onUpdateItinerary({ action: "remove_place", dayIndex: dIdx, placeIndex: pIdx, itinerary: data })}><Trash2 size={12} /></button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              {onUpdateItinerary && (
                <div className="askai-add-place-row">
                  <input
                    type="text"
                    placeholder={`Add place to Day ${d.day || dIdx + 1}...`}
                    value={customPlaceInput[dIdx] || ""}
                    onChange={(e) => setCustomPlaceInput((prev) => ({ ...prev, [dIdx]: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="askai-btn-outline"
                    onClick={() => {
                      const val = (customPlaceInput[dIdx] || "").trim();
                      if (!val) return;
                      onUpdateItinerary({ action: "add_place", dayIndex: dIdx, placeName: val, itinerary: data });
                      setCustomPlaceInput((prev) => ({ ...prev, [dIdx]: "" }));
                    }}
                  >
                    <Plus size={12} /> Add
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="askai-card-actions">
          {(card.actions || []).map((a, idx) => (
            <button key={idx} type="button" className={idx === 0 ? "askai-btn-primary" : "askai-btn-outline"} onClick={() => handleAction(a)}>
              {a.label} <ArrowRight size={14} />
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === "nearby_place") {
    return (
      <div className="askai-card askai-place-card">
        <div className="askai-card-head">
          <div className="askai-card-title-row">
            <span className="askai-badge-icon"><MapPin size={15} /></span>
            <div>
              <div className="askai-card-title">{data.name || card.title}</div>
              <div className="askai-card-subtitle">{data.category} · {data.distanceLabel || ""}</div>
            </div>
          </div>
          {data.rating != null && <span className="askai-rating-chip">★ {data.rating}</span>}
        </div>
        {data.description && <p className="askai-card-desc">{data.description}</p>}
        <div className="askai-place-meta">
          {data.openingHours && <span><Clock size={12} /> {data.openingHours}</span>}
          {data.estimatedVisitDuration && <span>Visit: {data.estimatedVisitDuration}</span>}
        </div>
        <div className="askai-card-actions">
          {(card.actions || []).map((a, idx) => (
            <button key={idx} type="button" className={idx === 0 ? "askai-btn-primary" : "askai-btn-outline"} onClick={() => handleAction(a)}>
              {idx === 0 ? <Navigation size={13} /> : null} {a.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === "offer_coupon") {
    return (
      <div className="askai-card askai-offer-card">
        <div className="askai-card-head">
          <div className="askai-card-title-row">
            <span className="askai-badge-icon"><Tag size={15} /></span>
            <div>
              <div className="askai-card-title">{data.title || card.title}</div>
              <div className="askai-card-subtitle">Code: <strong>{data.couponCode}</strong> · Expires {data.expiryDate}</div>
            </div>
          </div>
          <div className="askai-price-pill">
            {String(data.couponType || "").toLowerCase().includes("percent") ? `${data.value}% OFF` : `${formatInr(data.value)} OFF`}
          </div>
        </div>
        <p className="askai-card-desc">
          {data.description || "Check eligibility at checkout."} Min booking: {formatInr(data.minBookingAmount || 0)}
          {data.maxDiscountAmount ? ` · Max discount: ${formatInr(data.maxDiscountAmount)}` : ""}
        </p>
        {couponValidationMsg && <div className="askai-inline-notice">{couponValidationMsg}</div>}
        <div className="askai-card-actions">
          {data.couponCode && (
            <button
              type="button"
              className="askai-btn-outline"
              onClick={() => {
                try { navigator.clipboard?.writeText(data.couponCode); } catch {}
                setCopiedCode(true);
                setTimeout(() => setCopiedCode(false), 1800);
              }}
            >
              {copiedCode ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy Code</>}
            </button>
          )}
          {(card.actions || []).map((a, idx) => (
            <button key={idx} type="button" className={idx === 0 ? "askai-btn-primary" : "askai-btn-outline"} onClick={() => handleAction(a)}>
              {a.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === "booking_history") {
    return (
      <TravelAssistantBookingHistoryCard
        card={card}
        onNavigate={onNavigate}
        onPrompt={onPrompt}
      />
    );
  }

  if (type === "booking_summary" || type === "payment_summary" || type === "refund_status") {
    return (
      <div className="askai-card askai-booking-card">
        <div className="askai-card-head">
          <div className="askai-card-title-row">
            <span className="askai-badge-icon">
              {type === "payment_summary" ? <Wallet size={15} /> : type === "refund_status" ? <IndianRupee size={15} /> : <CheckCircle2 size={15} />}
            </span>
            <div>
              <div className="askai-card-title">{card.title}</div>
              <div className="askai-card-subtitle">{card.subtitle}</div>
            </div>
          </div>
          <span className="askai-status-pill">{data.refundStatus || data.paymentStatus || data.status || "Info"}</span>
        </div>
        <div className="askai-card-meta-grid">
          {data.bookingReference && <div><span>Reference</span><strong>{data.bookingReference}</strong></div>}
          {data.paymentReference && <div><span>Payment Ref</span><strong>{data.paymentReference}</strong></div>}
          {(data.totalAmount != null || data.refundAmount != null) && (
            <div><span>{data.refundAmount != null ? "Refund" : "Amount"}</span><strong>{formatInr(data.refundAmount ?? data.totalAmount)}</strong></div>
          )}
          {data.cancellationCharge != null && <div><span>Charges</span><strong>{formatInr(data.cancellationCharge)}</strong></div>}
          {data.transactionReference && <div><span>Txn Ref</span><strong>{data.transactionReference}</strong></div>}
          {data.failureReason && <div><span>Reason</span><strong>{data.failureReason}</strong></div>}
        </div>
        {(card.actions || []).length > 0 && (
          <div className="askai-card-actions">
            {card.actions.map((a, idx) => (
              <button key={idx} type="button" className={idx === 0 ? "askai-btn-primary" : "askai-btn-outline"} onClick={() => handleAction(a)}>
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (type === "faq_answer") {
    return (
      <div className="askai-card askai-faq-card">
        <div className="askai-card-head">
          <div className="askai-card-title-row">
            <span className="askai-badge-icon"><HelpCircle size={15} /></span>
            <div>
              <div className="askai-card-title">{data.question || card.title}</div>
              <div className="askai-card-subtitle">{card.subtitle}</div>
            </div>
          </div>
        </div>
        <p className="askai-card-desc">{data.answer}</p>
      </div>
    );
  }

  return (
    <div className="askai-card">
      <div className="askai-card-head">
        <div className="askai-card-title-row">
          <span className="askai-badge-icon"><ShieldAlert size={15} /></span>
          <div>
            <div className="askai-card-title">{card.title}</div>
            {card.subtitle && <div className="askai-card-subtitle">{card.subtitle}</div>}
          </div>
        </div>
      </div>
      {data?.message && <p className="askai-card-desc">{data.message}</p>}
      {(card.actions || []).length > 0 && (
        <div className="askai-card-actions">
          {card.actions.map((a, idx) => (
            <button key={idx} type="button" className="askai-btn-primary" onClick={() => handleAction(a)}>
              {a.label} <ExternalLink size={13} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
