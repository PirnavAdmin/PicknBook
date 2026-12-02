const HIDDEN_PATH_PREFIXES = [
  "/admin",
  "/b2b",
  "/agent",
  "/print-ticket",
  "/payment/cashfree/return",
];

const PRIVILEGED_ROLES = new Set(["admin", "superadmin", "agent"]);

/**
 * Determines whether the user-side travel assistant should render.
 * Hidden on admin/B2B/agent portals, ticket-print/payment-return pages,
 * and for authenticated Admin/SuperAdmin/Agent sessions.
 */
export function shouldDisplayChatbot(pathname, role = "") {
  const normalizedRole = String(role || "").trim().toLowerCase();
  if (PRIVILEGED_ROLES.has(normalizedRole)) {
    return false;
  }

  const rawPath = String(pathname || "/").trim().toLowerCase();
  const cleanPath = rawPath.split("?")[0].split("#")[0] || "/";

  return !HIDDEN_PATH_PREFIXES.some(
    (prefix) => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`)
  );
}

/**
 * Validates that an action link returned to the widget is a safe relative Pick&Book route.
 */
export function isSafeInternalActionPath(rawPath) {
  const value = String(rawPath || "").trim();
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return false;
  }
  const lower = value.toLowerCase();
  if (
    lower.includes("://") ||
    lower.startsWith("/api") ||
    lower.startsWith("/admin") ||
    lower.startsWith("/b2b") ||
    lower.startsWith("/agent") ||
    lower.includes("javascript:") ||
    lower.includes("data:")
  ) {
    return false;
  }
  return true;
}

export function buildChatStorageKey(identityKey) {
  const safeId = String(identityKey || "guest")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "_");
  return `picknbook_chat_v1_${safeId || "guest"}`;
}
