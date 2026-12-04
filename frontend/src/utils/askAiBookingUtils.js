/* eslint-disable */

export function buildBookingSummary(items = []) {
  return {
    totalBookings: items.length,
    upcomingCount: items.filter((x) => x.isUpcoming).length,
    completedCount: items.filter((x) => x.isCompleted).length,
    todayCount: items.filter((x) => x.isToday).length,
    cancelledCount: items.filter((x) => x.isCancelled).length,
    cancellationEligibleCount: items.filter((x) => x.isUpcoming || x.isToday).length,
    busCount: items.filter((x) => String(x.bookingType).toLowerCase() === "bus").length,
    flightCount: items.filter((x) => String(x.bookingType).toLowerCase() === "flight").length,
    hotelCount: items.filter((x) => String(x.bookingType).toLowerCase() === "hotel").length,
  };
}

export function filterBookingItems(items = [], { type = "all", status = "all", q = "" } = {}) {
  let result = [...items];
  const normType = String(type || "all").toLowerCase();
  const normStatus = String(status || "all").toLowerCase().replace(/[\s-]+/g, "_");

  if (normType !== "all") {
    result = result.filter((x) => String(x.bookingType).toLowerCase() === normType.replace(/s$/, ""));
  }

  if (normStatus === "today") result = result.filter((x) => x.isToday);
  else if (normStatus === "upcoming") result = result.filter((x) => x.isUpcoming);
  else if (normStatus === "completed") result = result.filter((x) => x.isCompleted);
  else if (normStatus === "cancelled" || normStatus === "canceled") result = result.filter((x) => x.isCancelled);
  else if (normStatus === "cancellation_eligible" || normStatus === "eligible") {
    result = result.filter((x) => x.isUpcoming || x.isToday);
  }

  if (q && String(q).trim()) {
    const terms = String(q).trim().toLowerCase().split(/\s+/).filter(Boolean);
    result = result.filter((x) => {
      const hay = [
        x.bookingReference,
        x.bookingType,
        x.routeOrTitle,
        x.subtitle,
        x.fromLocation,
        x.toLocation,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }

  return result;
}
