import assert from "node:assert/strict";
import { shouldDisplayFooter } from "../footerVisibility.js";

console.log("Running 3-Landing-Pages Footer Visibility Tests...\n");

// 1. Visible ONLY on the 3 landing pages (Bus, Flight, Hotel)
const allowedCases = [
  { pathname: "/", search: "", label: "/ (default Bus landing)" },
  { pathname: "/", search: "?tab=buses", label: "/?tab=buses" },
  { pathname: "/", search: "?tab=flights", label: "/?tab=flights" },
  { pathname: "/", search: "?tab=hotels", label: "/?tab=hotels" },
  { pathname: "/?tab=flights", search: "", label: "/?tab=flights (inline query)" },
  { pathname: "/", search: "?tab=BUSES&utm_source=test", label: "/?tab=BUSES&utm_source=test" },
];

allowedCases.forEach(({ pathname, search, label }) => {
  assert.equal(shouldDisplayFooter(pathname, search), true, `Expected footer to be VISIBLE on '${label}'`);
  console.log(`✓ Visible on ${label}`);
});

// 2. Hidden on Search Results and ALL subsequent booking / internal routes
const hiddenCases = [
  { pathname: "/search/buses", search: "?from=HYD&to=BLR", label: "/search/buses (Bus search results)" },
  { pathname: "/search/flights", search: "?from=HYD&to=DEL", label: "/search/flights (Flight search results)" },
  { pathname: "/search/hotels", search: "?city=Goa", label: "/search/hotels (Hotel search results)" },
  { pathname: "/bus/search", search: "", label: "/bus/search" },
  { pathname: "/flight/search", search: "", label: "/flight/search" },
  { pathname: "/hotel/search", search: "", label: "/hotel/search" },
  { pathname: "/bus/seats", search: "", label: "/bus/seats" },
  { pathname: "/bus/seat-selection", search: "", label: "/bus/seat-selection" },
  { pathname: "/bus/passenger-details", search: "", label: "/bus/passenger-details" },
  { pathname: "/bus/payment", search: "", label: "/bus/payment" },
  { pathname: "/flight/seats", search: "", label: "/flight/seats" },
  { pathname: "/flight/seat-selection", search: "", label: "/flight/seat-selection" },
  { pathname: "/flight/passenger-details", search: "", label: "/flight/passenger-details" },
  { pathname: "/flight/payment", search: "", label: "/flight/payment" },
  { pathname: "/hotel/passenger-details", search: "", label: "/hotel/passenger-details" },
  { pathname: "/hotel/payment", search: "", label: "/hotel/payment" },
  { pathname: "/payment/cashfree/return", search: "", label: "/payment/cashfree/return" },
  { pathname: "/booking/confirmation", search: "", label: "/booking/confirmation" },
  { pathname: "/ticket/confirmation", search: "", label: "/ticket/confirmation" },
  { pathname: "/fetch-ticket", search: "", label: "/fetch-ticket" },
  { pathname: "/dashboard/fetch-ticket", search: "", label: "/dashboard/fetch-ticket" },
  { pathname: "/web-checkin", search: "", label: "/web-checkin" },
  { pathname: "/print-ticket", search: "", label: "/print-ticket" },
  { pathname: "/dashboard", search: "", label: "/dashboard" },
  { pathname: "/dashboard/flight-bookings", search: "", label: "/dashboard/flight-bookings" },
  { pathname: "/dashboard/bus-bookings", search: "", label: "/dashboard/bus-bookings" },
  { pathname: "/dashboard/hotel-bookings", search: "", label: "/dashboard/hotel-bookings" },
  { pathname: "/dashboard/traveler-list", search: "", label: "/dashboard/traveler-list" },
  { pathname: "/dashboard/my-account", search: "", label: "/dashboard/my-account" },
  { pathname: "/edit-profile", search: "", label: "/edit-profile" },
  { pathname: "/change-password", search: "", label: "/change-password" },
  { pathname: "/login", search: "", label: "/login" },
  { pathname: "/register", search: "", label: "/register" },
  { pathname: "/admin", search: "", label: "/admin" },
  { pathname: "/admin/login", search: "", label: "/admin/login" },
  { pathname: "/admin/dashboard", search: "", label: "/admin/dashboard" },
  { pathname: "/about-us", search: "", label: "/about-us" },
  { pathname: "/contact-us", search: "", label: "/contact-us" },
  { pathname: "/blogs", search: "", label: "/blogs" },
  { pathname: "/legal/privacy-policy", search: "", label: "/legal/privacy-policy" },
];

hiddenCases.forEach(({ pathname, search, label }) => {
  assert.equal(shouldDisplayFooter(pathname, search), false, `Expected footer to be HIDDEN on '${label}'`);
  console.log(`✓ Hidden on ${label}`);
});

console.log("\nALL 3-LANDING-PAGES FOOTER TESTS PASSED SUCCESSFULLY! ✓\n");
