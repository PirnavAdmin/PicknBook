/* eslint-disable */
import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Bus,
  Calendar,
  Clock,
  Download,
  ExternalLink,
  Plane,
  Search,
  ShieldCheck,
  Tag,
  Ticket,
} from "lucide-react";
import { fetchMyBookingsHistory } from "../../services/travelAssistantService";
import { buildBookingSummary, filterBookingItems } from "../../utils/askAiBookingUtils";

function getServiceIcon(bookingType) {
  const t = String(bookingType || "").toLowerCase();
  if (t === "bus") return <Bus size={16} />;
  if (t === "hotel") return <Building2 size={16} />;
  return <Plane size={16} />;
}

function getStatusBadgeClass(categoryStatus) {
  const s = String(categoryStatus || "").toLowerCase();
  if (s === "today") return "askai-bh-badge today";
  if (s === "upcoming") return "askai-bh-badge upcoming";
  if (s === "completed") return "askai-bh-badge completed";
  if (s === "cancelled") return "askai-bh-badge cancelled";
  if (s.includes("fail")) return "askai-bh-badge failed";
  return "askai-bh-badge pending";
}

export default function TravelAssistantBookingHistoryCard({
  card,
  onNavigate,
  onPrompt,
}) {
  const data = card?.data || {};
  const initialBookings = useMemo(
    () => (Array.isArray(data.bookings) ? data.bookings : []),
    [data.bookings]
  );

  const [activeType, setActiveType] = useState((data.activeType || "all").toLowerCase());
  const [activeStatus, setActiveStatus] = useState((data.activeStatus || "all").toLowerCase());
  const [searchTerm, setSearchTerm] = useState(data.activeQuery || "");
  const [bookings, setBookings] = useState(initialBookings);
  const [summary, setSummary] = useState(() => data.summary || buildBookingSummary(initialBookings));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setBookings(initialBookings);
    setSummary(data.summary || buildBookingSummary(initialBookings));
    setActiveType((data.activeType || "all").toLowerCase());
    setActiveStatus((data.activeStatus || "all").toLowerCase());
    setSearchTerm(data.activeQuery || "");
  }, [data, initialBookings]);

  const applyFilter = async ({ nextType = activeType, nextStatus = activeStatus, nextQ = searchTerm }) => {
    setActiveType(nextType);
    setActiveStatus(nextStatus);
    setLoading(true);
    try {
      const res = await fetchMyBookingsHistory({
        type: nextType,
        status: nextStatus,
        q: nextQ,
      });
      if (Array.isArray(res?.bookings)) {
        setBookings(res.bookings);
        if (res.summary) setSummary(res.summary);
        return;
      }
    } catch {
      const localFiltered = filterBookingItems(initialBookings, {
        type: nextType,
        status: nextStatus,
        q: nextQ,
      });
      setBookings(localFiltered);
    } finally {
      setLoading(false);
    }
  };

  const summaryCards = [
    { key: "all", label: "Total", count: summary.totalBookings ?? bookings.length, cls: "total" },
    { key: "upcoming", label: "Upcoming", count: summary.upcomingCount ?? 0, cls: "upcoming" },
    { key: "completed", label: "Completed", count: summary.completedCount ?? 0, cls: "completed" },
    { key: "cancelled", label: "Cancelled", count: summary.cancelledCount ?? 0, cls: "cancelled" },
    { key: "today", label: "Today", count: summary.todayCount ?? 0, cls: "today" },
  ];

  const categoryTabs = [
    { key: "all", label: "All Bookings", count: summary.totalBookings },
    { key: "bus", label: "Bus", count: summary.busCount },
    { key: "flight", label: "Flights", count: summary.flightCount },
    { key: "hotel", label: "Hotels", count: summary.hotelCount },
  ];

  const statusPills = [
    { key: "all", label: "All Statuses" },
    { key: "upcoming", label: "Upcoming" },
    { key: "today", label: "Today" },
    { key: "completed", label: "Completed" },
    { key: "cancelled", label: "Cancelled" },
    {
      key: "cancellation_eligible",
      label: `Eligible to Cancel${summary.cancellationEligibleCount ? ` (${summary.cancellationEligibleCount})` : ""}`,
    },
  ];

  return (
    <div className="askai-card askai-booking-history-card">
      <div className="askai-card-head">
        <div className="askai-card-title-row">
          <span className="askai-badge-icon"><Ticket size={15} /></span>
          <div>
            <div className="askai-card-title">{card.title || "My Pick&Book Bookings"}</div>
            {card.subtitle && <div className="askai-card-subtitle">{card.subtitle}</div>}
          </div>
        </div>
        <div className="askai-bh-search">
          <Search size={13} />
          <input
            type="text"
            value={searchTerm}
            placeholder="Search route or ref..."
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                applyFilter({ nextQ: e.currentTarget.value });
              }
            }}
          />
          {searchTerm && (
            <button
              type="button"
              className="askai-bh-clear"
              onClick={() => {
                setSearchTerm("");
                applyFilter({ nextQ: "" });
              }}
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div className="askai-bh-summary-grid">
        {summaryCards.map((sc) => (
          <button
            key={sc.key}
            type="button"
            className={`askai-bh-stat ${sc.cls} ${activeStatus === sc.key ? "active" : ""}`}
            onClick={() => applyFilter({ nextStatus: sc.key })}
          >
            <span className="askai-bh-stat-num">{sc.count ?? 0}</span>
            <span className="askai-bh-stat-label">{sc.label}</span>
          </button>
        ))}
      </div>

      <div className="askai-bh-tabs">
        {categoryTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`askai-bh-tab ${activeType === tab.key ? "active" : ""}`}
            onClick={() => applyFilter({ nextType: tab.key })}
          >
            <span>{tab.label}</span>
            {tab.count != null && <span className="askai-bh-tab-count">{tab.count}</span>}
          </button>
        ))}
      </div>

      <div className="askai-bh-status-pills">
        {statusPills.map((sp) => (
          <button
            key={sp.key}
            type="button"
            className={`askai-bh-pill ${activeStatus === sp.key ? "active" : ""}`}
            onClick={() => applyFilter({ nextStatus: sp.key })}
          >
            {sp.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="askai-bh-empty">Loading matching bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="askai-bh-empty">
          <p>No {activeType !== "all" ? `${activeType} ` : ""}bookings matched this filter.</p>
          <div className="askai-card-actions" style={{ justifyContent: "center" }}>
            <button type="button" className="askai-btn-outline" onClick={() => applyFilter({ nextType: "all", nextStatus: "all", nextQ: "" })}>
              Show All Bookings
            </button>
            <button
              type="button"
              className="askai-btn-primary"
              onClick={() => onPrompt?.(activeType === "hotel" ? "Search hotels this weekend" : activeType === "bus" ? "Search buses tomorrow" : "Search flights tomorrow")}
            >
              Search {activeType === "hotel" ? "Hotels" : activeType === "bus" ? "Buses" : "Flights"}
            </button>
          </div>
        </div>
      ) : (
        <div className="askai-bh-list">
          {bookings.map((item, idx) => {
            const rowKey = item.bookingReference || `${item.bookingType}-${item.bookingId || idx}`;
            const bTypeLower = String(item.bookingType || "bus").toLowerCase();
            const isEligible = Boolean(item.isUpcoming || item.isToday);
            const manageRoute = item.manageRoute || `/dashboard/${bTypeLower}-bookings`;
            const cancelRoute = item.cancelRoute || manageRoute;
            const fetchTicketUrl = `/fetch-ticket?bookingReference=${encodeURIComponent(item.bookingReference || "")}&type=${encodeURIComponent(bTypeLower)}`;

            return (
              <div
                key={rowKey}
                className={`askai-bh-item ${item.isToday ? "is-today" : ""} ${item.isCancelled ? "is-cancelled" : ""}`}
              >
                <div className="askai-bh-item-top">
                  <div className="askai-bh-item-left">
                    <span className={`askai-bh-svc-icon ${bTypeLower}`}>
                      {getServiceIcon(item.bookingType)}
                    </span>
                    <div>
                      <div className="askai-bh-item-title">
                        {item.routeOrTitle || `${item.fromLocation} → ${item.toLocation}`}
                      </div>
                      <div className="askai-bh-item-sub">
                        <strong>{item.bookingType}</strong>
                        {item.subtitle ? ` · ${item.subtitle}` : ""}
                        {item.bookingReference ? ` · Ref: ${item.bookingReference}` : ""}
                      </div>
                    </div>
                  </div>
                  <div className="askai-bh-item-right">
                    <span className={getStatusBadgeClass(item.categoryStatus)}>
                      {item.isToday ? "Today · Travel Day" : item.categoryStatus || item.rawStatus}
                    </span>
                  </div>
                </div>

                <div className="askai-bh-dates-row">
                  <span>
                    <Calendar size={12} /> <strong>Travel Date:</strong> {item.travelDateFormatted || "-"}
                  </span>
                  {item.travelTime && (
                    <span>
                      <Clock size={12} /> <strong>Time:</strong> {item.travelTime}
                    </span>
                  )}
                </div>

                {isEligible && (
                  <div className="askai-bh-eligible-strip">
                    <ShieldCheck size={13} />
                    <span>Manage, download ticket, or request cancellation from your Pick&amp;Book dashboard.</span>
                  </div>
                )}

                <div className="askai-bh-actions">
                  {item.bookingReference && (
                    <button
                      type="button"
                      className="askai-btn-outline"
                      onClick={() => onNavigate?.(fetchTicketUrl)}
                    >
                      <Download size={13} /> Ticket / Receipt
                    </button>
                  )}

                  {isEligible && (
                    <button
                      type="button"
                      className="askai-btn-outline askai-bh-cancel-btn"
                      onClick={() => onNavigate?.(cancelRoute)}
                    >
                      Cancel in Dashboard
                    </button>
                  )}

                  <button
                    type="button"
                    className="askai-btn-outline"
                    onClick={() => onPrompt?.(`Show active ${bTypeLower} offers and coupons`)}
                  >
                    <Tag size={12} /> Offers
                  </button>

                  <button
                    type="button"
                    className="askai-btn-primary"
                    onClick={() => onNavigate?.(manageRoute)}
                  >
                    Manage <ExternalLink size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
