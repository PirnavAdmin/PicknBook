const HIDDEN_PATH_PREFIXES = [
  "/admin",
  "/admin_login",
  "/admin_pin",
  "/b2b",
  "/agent",
  "/login",
  "/register",
  "/verify",
  "/verify-otp",
  "/forgot-password",
  "/forget",
  "/reset-password",
  "/resetpassword",
  "/print-ticket",
  "/payment",
];

const PRIVILEGED_ROLES = new Set(["admin", "superadmin", "administrator", "agent", "b2b"]);

const ALLOWED_EXACT_ROUTES = new Set([
  "/",
  "/search/flights",
  "/flight/search",
  "/search/buses",
  "/bus/search",
  "/search/hotels",
  "/hotel/search",
  "/fetch-ticket",
  "/print-ticket",
  "/web-checkin",
  "/ask-ai",
  "/assistant",
  "/bus/seats",
  "/bus/seat-selection",
  "/flight/seats",
  "/flight/seat-selection",
  "/login",
  "/contact-us",
  "/contact",
  "/about-us",
  "/blog",
  "/blogs",
  "/travel-guide",
  "/notifications",
  "/dashboard",
  "/dashboard/flight-bookings",
  "/dashboard/flight-cancel",
  "/dashboard/bus-bookings",
  "/dashboard/bus-cancel",
  "/dashboard/hotel-bookings",
  "/dashboard/fetch-ticket",
  "/dashboard/web-checkin",
  "/dashboard/wallet",
  "/dashboard/account-statement",
  "/dashboard/traveler-list",
]);

export const TRAVEL_ASSISTANT_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "te", label: "తెలుగు" },
  { code: "ta", label: "தமிழ்" },
  { code: "kn", label: "ಕನ್ನಡ" },
];

export function shouldDisplayTravelAssistant(pathname, role = "") {
  const normalizedRole = String(role || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]/g, "");
  if (PRIVILEGED_ROLES.has(normalizedRole)) {
    return false;
  }

  const rawPath = String(pathname || "/").trim().toLowerCase();
  const cleanPath = rawPath.split("?")[0].split("#")[0] || "/";

  return !HIDDEN_PATH_PREFIXES.some(
    (prefix) => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`)
  );
}

function hasUnsafeUrlPattern(str) {
  if (!str) return true;
  if (/[\x00-\x1f\x7f]/.test(str)) return true;
  const lower = str.toLowerCase();
  return (
    !str.startsWith("/") ||
    str.startsWith("//") ||
    str.includes("\\") ||
    lower.includes("://") ||
    lower.includes("javascript:") ||
    lower.includes("vbscript:") ||
    lower.includes("data:") ||
    lower.includes("api_token") ||
    lower.includes("client_secret")
  );
}

function isApprovedPickNBookPath(pathOnly) {
  const lower = String(pathOnly || "").toLowerCase();
  const normalized = lower.length > 1 ? lower.replace(/\/+$/, "") : lower;
  if (!normalized || normalized.includes("@") || normalized.includes("..")) {
    return false;
  }
  if (
    normalized.startsWith("/api") ||
    normalized.startsWith("/admin") ||
    normalized.startsWith("/b2b") ||
    normalized.startsWith("/agent") ||
    normalized.startsWith("/payment")
  ) {
    return false;
  }
  return (
    ALLOWED_EXACT_ROUTES.has(normalized) ||
    /^\/legal\/[a-z0-9-]+$/i.test(normalized) ||
    /^\/online\/[a-z0-9-]+$/i.test(normalized)
  );
}

export function isSafeTravelAssistantRoute(rawPath) {
  const value = String(rawPath || "").trim();
  if (hasUnsafeUrlPattern(value)) {
    return false;
  }

  let decoded = value;
  for (let i = 0; i < 2; i += 1) {
    try {
      const next = decodeURIComponent(decoded);
      if (hasUnsafeUrlPattern(next)) {
        return false;
      }
      if (next === decoded) break;
      decoded = next;
    } catch {
      return false;
    }
  }

  const rawBase = value.split("?")[0].split("#")[0];
  const decBase = decoded.split("?")[0].split("#")[0];
  return isApprovedPickNBookPath(rawBase) && isApprovedPickNBookPath(decBase);
}

export function isSafeExternalMapUrl(rawUrl) {
  const val = String(rawUrl || "").trim();
  if (!val) return false;
  try {
    const parsed = new URL(val);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return host === "www.google.com" || host === "google.com" || host === "maps.google.com";
  } catch {
    return false;
  }
}

export function buildTravelAssistantStorageKey(identityKey) {
  const safeId = String(identityKey || "guest")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "_");
  return `picknbook_travel_assistant_v2_${safeId || "guest"}`;
}
