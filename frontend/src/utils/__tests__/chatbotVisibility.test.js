import assert from "node:assert/strict";
import {
  buildChatStorageKey,
  isSafeInternalActionPath,
  shouldDisplayChatbot,
} from "../chatbotVisibility.js";

console.log("Running Travel Chatbot Visibility & Safety Tests...\n");

// 1. Visible on public/customer pages for guests and standard users
const visibleCases = [
  { pathname: "/", role: "", label: "home guest" },
  { pathname: "/?tab=flights", role: "User", label: "flights tab user" },
  { pathname: "/search/flights", role: "", label: "flight search results" },
  { pathname: "/search/buses", role: "User", label: "bus search results" },
  { pathname: "/search/hotels", role: "", label: "hotel search results" },
  { pathname: "/fetch-ticket", role: "", label: "fetch ticket" },
  { pathname: "/web-checkin", role: "User", label: "web checkin" },
  { pathname: "/contact-us", role: "", label: "contact us" },
  { pathname: "/dashboard/flight-bookings", role: "User", label: "customer dashboard" },
];

visibleCases.forEach(({ pathname, role, label }) => {
  assert.equal(shouldDisplayChatbot(pathname, role), true, `Expected widget visible for ${label}`);
  console.log(`✓ Visible for ${label}`);
});

// 2. Hidden on admin/B2B/agent/print/payment-return routes or privileged roles
const hiddenCases = [
  { pathname: "/admin", role: "", label: "/admin route" },
  { pathname: "/admin/login", role: "", label: "/admin/login route" },
  { pathname: "/admin/dashboard", role: "Admin", label: "/admin/dashboard" },
  { pathname: "/b2b/dashboard", role: "", label: "/b2b route" },
  { pathname: "/agent/portal", role: "", label: "/agent route" },
  { pathname: "/print-ticket", role: "", label: "/print-ticket route" },
  { pathname: "/payment/cashfree/return", role: "", label: "cashfree return" },
  { pathname: "/", role: "Admin", label: "Admin role on home" },
  { pathname: "/", role: "SuperAdmin", label: "SuperAdmin role on home" },
  { pathname: "/", role: "Agent", label: "Agent role on home" },
];

hiddenCases.forEach(({ pathname, role, label }) => {
  assert.equal(shouldDisplayChatbot(pathname, role), false, `Expected widget hidden for ${label}`);
  console.log(`✓ Hidden for ${label}`);
});

// 3. Action path sanitization prevents external redirects, XSS schemes, and admin/api pivots
const safePaths = [
  "/?tab=flights",
  "/search/flights?source=Hyderabad+%28HYD%29&destination=Goa+%28GOI%29",
  "/search/buses?source=Hyderabad&destination=Bengaluru",
  "/print-ticket",
  "/contact-us",
];

safePaths.forEach((p) => {
  assert.equal(isSafeInternalActionPath(p), true, `Expected safe path: ${p}`);
});

const unsafePaths = [
  "https://evil.example/phish",
  "http://localhost:8080/api/admin",
  "//evil.com",
  "javascript:alert(1)",
  "data:text/html,<script>",
  "/admin/payments",
  "/api/public/chat",
  "/b2b/ledger",
  "",
];

unsafePaths.forEach((p) => {
  assert.equal(isSafeInternalActionPath(p), false, `Expected unsafe path rejected: ${p}`);
});
console.log("✓ Action path sanitizer blocks external/XSS/admin/api URLs");

// 4. Storage key scoping isolates guest and user conversations
assert.notEqual(buildChatStorageKey("guest"), buildChatStorageKey("user_42"));
assert.equal(buildChatStorageKey("user@42"), "picknbook_chat_v1_user_42");
console.log("✓ Storage keys isolate user sessions cleanly");

console.log("\nALL CHATBOT VISIBILITY & SAFETY TESTS PASSED! ✓\n");
