import { matchPath } from "react-router-dom";

const LANDING_TABS = new Set(["buses", "flights", "hotels"]);

/**
 * Exact application route where the three landing/search pages live:
 * - Bus Landing Page: "/" or "/?tab=buses"
 * - Flight Landing Page: "/?tab=flights"
 * - Hotel Landing Page: "/?tab=hotels"
 */
export const FOOTER_VISIBLE_ROUTE_PATTERNS = ["/"];

/**
 * Determines whether the global SiteFooter should render for the current location.
 * Uses exact React Router matching for "/" and verifies the query tab corresponds
 * to one of the three landing pages (buses default, flights, hotels).
 * All search results (/search/buses, /search/flights, /search/hotels) and all
 * booking/account/auth/admin routes return false.
 *
 * @param {string} pathname - Current router location.pathname (or full path+query)
 * @param {string} [search] - Current router location.search (e.g. "?tab=flights")
 * @returns {boolean}
 */
export function shouldDisplayFooter(pathname, search = "") {
  const rawPath = String(pathname || "/").trim() || "/";
  const [pathOnly, embeddedQuery = ""] = rawPath.split("?");
  const cleanPath = pathOnly.split("#")[0].trim() || "/";

  const isLandingRoute = FOOTER_VISIBLE_ROUTE_PATTERNS.some((pattern) =>
    Boolean(matchPath({ path: pattern, end: true, caseSensitive: false }, cleanPath))
  );
  if (!isLandingRoute) {
    return false;
  }

  const queryString = search || (embeddedQuery ? `?${embeddedQuery.split("#")[0]}` : "");
  if (!queryString) {
    return true;
  }

  const params = new URLSearchParams(queryString);
  if (!params.has("tab")) {
    return true;
  }

  const tab = String(params.get("tab") || "").trim().toLowerCase();
  return tab === "" || LANDING_TABS.has(tab);
}
