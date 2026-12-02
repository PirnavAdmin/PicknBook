export function isMatchingCityOrAirport(codeA, codeB) {
  if (!codeA || !codeB) return false;
  const a = String(codeA).trim().toUpperCase();
  const b = String(codeB).trim().toUpperCase();
  if (a === b) return true;
  
  const cityGroups = [
    ["DXB", "XNB", "DWC", "SHJ", "DUBAI"],
    ["DEL", "NDLS", "DELHI", "NEW DELHI"],
    ["BOM", "MUMBAI"],
    ["LHR", "LGW", "LCY", "STN", "LTN", "SEN", "LON", "LONDON"],
    ["JFK", "EWR", "LGA", "NYC", "NEW YORK"],
    ["HND", "NRT", "TYO", "TOKYO"],
    ["DOH", "DOHA"],
    ["BLR", "BENGALURU", "BANGALORE"],
    ["HYD", "HYDERABAD"],
    ["MAA", "CHENNAI", "MADRAS"],
    ["CCU", "KOLKATA", "CALCUTTA"],
  ];
  
  for (const group of cityGroups) {
    if (group.includes(a) && group.includes(b)) {
      return true;
    }
  }
  return false;
}

export function extractRelevantSegments(allSegments, requestedOrigin, requestedDestination) {
  if (!Array.isArray(allSegments) || allSegments.length === 0) return [];
  
  const flatSegments = allSegments.flat(2).filter(Boolean);
  if (flatSegments.length === 0) return [];

  let startIndex = -1;
  for (let i = 0; i < flatSegments.length; i++) {
    const seg = flatSegments[i];
    const segOrigin =
      seg.Origin?.Airport?.AirportCode ||
      seg.Origin?.AirportCode ||
      seg.FromAirportCode ||
      seg.Origin?.Airport?.CityName ||
      seg.Origin?.CityName ||
      seg.FromCity ||
      "";
    if (isMatchingCityOrAirport(segOrigin, requestedOrigin)) {
      startIndex = i;
      break;
    }
  }
  
  if (startIndex === -1) return flatSegments;
  
  let endIndex = -1;
  for (let i = startIndex; i < flatSegments.length; i++) {
    const seg = flatSegments[i];
    const segDest =
      seg.Destination?.Airport?.AirportCode ||
      seg.Destination?.AirportCode ||
      seg.ToAirportCode ||
      seg.Destination?.Airport?.CityName ||
      seg.Destination?.CityName ||
      seg.ToCity ||
      "";
    if (isMatchingCityOrAirport(segDest, requestedDestination)) {
      endIndex = i;
      break;
    }
  }
  
  if (endIndex === -1) {
    return flatSegments.slice(startIndex);
  }
  
  return flatSegments.slice(startIndex, endIndex + 1);
}

/**
 * Formats airport terminal information cleanly for display across flight itineraries.
 * Ensures consistent "Terminal <ID>" format without duplicate or malformed prefixes.
 *
 * Requirements:
 * - "Terminal 2" -> "Terminal 2"
 * - "terminal 2" -> "Terminal 2"
 * - "T2" -> "Terminal 2"
 * - "2" -> "Terminal 2"
 * - null / empty / undefined / "0" / "--" -> null (do not display)
 * - Checks if API already returned the word "Terminal" before adding a prefix
 * - Does not blindly prepend "Terminal" to existing terminal labels
 * - Cleans up corrupted/malformed prefixes like "Terminal erminal 2" or "erminal 2"
 * - Handles domestic and international terminals
 *
 * @param {string|number|null|undefined} val - Raw terminal value from API
 * @returns {string|null} Cleanly formatted terminal string (e.g. "Terminal 2"), or null if missing/empty
 */
export function formatTerminal(val) {
  if (val == null) return null;
  const s = String(val).trim();
  if (!s) return null;

  const lower = s.toLowerCase();
  // Filter out empty, placeholder, or unassigned supplier values
  if (
    lower === "undefined" ||
    lower === "null" ||
    lower === "--" ||
    lower === "-" ||
    lower === "0" ||
    lower === "none" ||
    lower === "n/a" ||
    lower === "na"
  ) {
    return null;
  }

  // Handle any repeated or corrupted prefixes like "Terminal erminal A", "erminal 2",
  // "Terminal Terminal 2", "Tterminal A", "T erminal A", or standard "Terminal 2", "terminal A"
  const terminalPrefixMatch = s.match(/^(?:(?:t[\s\-_:]*)?(?:terminal|erminal)[\s\-_:]*)+(.*)$/i);
  if (terminalPrefixMatch) {
    const rawRemainder = terminalPrefixMatch[1].trim();
    if (!rawRemainder) return null;
    return `Terminal ${rawRemainder}`;
  }

  // Check if string contains "Terminal" anywhere else (e.g. "International Terminal", "Domestic Terminal")
  // Rule: Check whether the API already returns the word Terminal before adding a prefix
  if (/\bterminal\b/i.test(s)) {
    // Already contains the word Terminal; normalize casing to "Terminal" without prepending duplicate
    return s.replace(/\bterminal\b/gi, "Terminal").replace(/\s+/g, " ").trim();
  }

  // Check for "T" or "T-" prefix e.g. "T2", "t2", "T-2", "T 2", "T1A", "T-A", "T A"
  // Note: Treat leading T without separator as "Terminal" only when followed by digits (e.g. T2, T1A)
  const tPrefixMatch = s.match(/^(?:t[\s\-_:]+([a-z0-9][a-z0-9\-_]*(?:\s*\(?.*\)?)?)|t([0-9]+[a-z0-9\-_]*(?:\s*\(?.*\)?)?))$/i);
  if (tPrefixMatch) {
    const rawRemainder = (tPrefixMatch[1] || tPrefixMatch[2] || "").trim();
    if (rawRemainder) {
      return `Terminal ${rawRemainder}`;
    }
  }

  // Plain identifier: e.g. "2", "3", "1A", "2B", "D"
  return `Terminal ${s}`;
}

/**
 * Formats terminal change message for connecting flights.
 * e.g. "Terminal Change: Terminal 1 → Terminal 2"
 *
 * @param {string|number|null|undefined} arrTerminal - Arrival terminal of current segment
 * @param {string|number|null|undefined} depTerminal - Departure terminal of next segment
 * @returns {string} Clean terminal change string or empty string
 */
export function formatTerminalChange(arrTerminal, depTerminal) {
  const arr = formatTerminal(arrTerminal);
  const dep = formatTerminal(depTerminal);
  if (arr && dep && arr.toLowerCase() !== dep.toLowerCase()) {
    return `Terminal Change: ${arr} → ${dep}`;
  }
  return "";
}

