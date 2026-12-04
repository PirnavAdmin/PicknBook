import assert from "node:assert/strict";
import {
  buildTravelAssistantStorageKey,
  isSafeExternalMapUrl,
  isSafeTravelAssistantRoute,
  shouldDisplayTravelAssistant,
} from "../travelAssistantSafety.js";

console.log("Running Travel Assistant V2 Safety & Routing Tests...");

assert.equal(shouldDisplayTravelAssistant("/", ""), true);
assert.equal(shouldDisplayTravelAssistant("/search/buses", "User"), true);
assert.equal(shouldDisplayTravelAssistant("/admin/dashboard", "Admin"), false);
assert.equal(shouldDisplayTravelAssistant("/b2b/dashboard", ""), false);
assert.equal(shouldDisplayTravelAssistant("/", "Agent"), false);
assert.equal(shouldDisplayTravelAssistant("/", "SUPER_ADMIN"), false);
assert.equal(shouldDisplayTravelAssistant("/", "Administrator"), false);
assert.equal(shouldDisplayTravelAssistant("/", "B2B"), false);
assert.equal(shouldDisplayTravelAssistant("/login", ""), false);
assert.equal(shouldDisplayTravelAssistant("/reset-password", ""), false);
assert.equal(shouldDisplayTravelAssistant("/payment/checkout", ""), false);

assert.equal(isSafeTravelAssistantRoute("/search/buses?source=Hyderabad&destination=Bengaluru"), true);
assert.equal(isSafeTravelAssistantRoute("/search/flights?source=HYD&destination=DEL"), true);
assert.equal(isSafeTravelAssistantRoute("/search/hotels?destination=Hyderabad"), true);
assert.equal(isSafeTravelAssistantRoute("https://evil.example/redirect"), false);
assert.equal(isSafeTravelAssistantRoute("//evil.example"), false);
assert.equal(isSafeTravelAssistantRoute("/\\evil.example"), false);
assert.equal(isSafeTravelAssistantRoute("javascript:alert(1)"), false);
assert.equal(isSafeTravelAssistantRoute("vbscript:msgbox(1)"), false);
assert.equal(isSafeTravelAssistantRoute("/api/public/travel-assistant/chat"), false);
assert.equal(isSafeTravelAssistantRoute("/search/buses?api_token=secret"), false);
assert.equal(isSafeTravelAssistantRoute("/payment/cashfree/return"), false);
assert.equal(isSafeTravelAssistantRoute("/legal/privacy-policy"), true);
assert.equal(isSafeTravelAssistantRoute("/%2f%2fevil.example"), false);
assert.equal(isSafeTravelAssistantRoute("/%5cevil.example"), false);
assert.equal(isSafeTravelAssistantRoute("/search/buses/..%2fadmin"), false);
assert.equal(isSafeTravelAssistantRoute("/search/buses\r\nX-Inject:1"), false);
assert.equal(isSafeTravelAssistantRoute("/unknown-unlisted-page"), false);
assert.equal(isSafeTravelAssistantRoute("/search/%ZZ"), false);
assert.equal(isSafeTravelAssistantRoute("/ask-ai"), true);
assert.equal(isSafeTravelAssistantRoute("/dashboard/bus-cancel"), true);
assert.equal(isSafeExternalMapUrl("https://www.google.com/maps/dir/?api=1&destination=12.3,76.6"), true);
assert.equal(isSafeExternalMapUrl("https://evil.example.com/maps"), false);
assert.equal(isSafeExternalMapUrl("javascript:alert(1)"), false);

assert.notEqual(buildTravelAssistantStorageKey("guest"), buildTravelAssistantStorageKey("user_10"));
console.log("ALL TRAVEL ASSISTANT V2 FRONTEND SAFETY TESTS PASSED!");
