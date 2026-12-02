import assert from "node:assert/strict";
import { formatTerminal, formatTerminalChange } from "../flightSegmentUtils.js";

console.log("Running Flight Terminal Unit Tests...\n");

// 1. Required Display Requirements from Prompt
const promptCases = [
  { input: "Terminal 2", expected: "Terminal 2", desc: "API returns 'Terminal 2'" },
  { input: "terminal 2", expected: "Terminal 2", desc: "API returns 'terminal 2'" },
  { input: "T2", expected: "Terminal 2", desc: "API returns 'T2'" },
  { input: "2", expected: "Terminal 2", desc: "API returns '2'" },
  { input: null, expected: null, desc: "API returns null" },
  { input: undefined, expected: null, desc: "API returns undefined" },
  { input: "", expected: null, desc: "API returns empty string" },
  { input: "   ", expected: null, desc: "API returns whitespace" },
];

promptCases.forEach(({ input, expected, desc }) => {
  const result = formatTerminal(input);
  assert.equal(result, expected, `Failed for ${desc}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(result)}`);
  console.log(`✓ ${desc} -> ${JSON.stringify(result)}`);
});

// 2. Corrupted and Malformed Terminal Inputs (Root cause reproduction)
const corruptedCases = [
  { input: "Terminal erminal 2", expected: "Terminal 2", desc: "Corrupted 'Terminal erminal 2'" },
  { input: "Terminal erminal A", expected: "Terminal A", desc: "Corrupted 'Terminal erminal A'" },
  { input: "Terminal erminal 4", expected: "Terminal 4", desc: "Corrupted 'Terminal erminal 4'" },
  { input: "Terminal A", expected: "Terminal A", desc: "API returns 'Terminal A'" },
  { input: "Terminal 4", expected: "Terminal 4", desc: "API returns 'Terminal 4'" },
  { input: "A", expected: "Terminal A", desc: "API returns 'A'" },
  { input: "T-A", expected: "Terminal A", desc: "API returns 'T-A'" },
  { input: "T A", expected: "Terminal A", desc: "API returns 'T A'" },
  { input: "Tterminal A", expected: "Terminal A", desc: "Corrupted 'Tterminal A'" },
  { input: "T erminal A", expected: "Terminal A", desc: "Corrupted 'T erminal A'" },
  { input: "erminal 2", expected: "Terminal 2", desc: "Malformed 'erminal 2'" },
  { input: "erminal A", expected: "Terminal A", desc: "Malformed 'erminal A'" },
  { input: "Terminal Terminal 2", expected: "Terminal 2", desc: "Duplicate 'Terminal Terminal 2'" },
  { input: "Terminal erminal erminal A", expected: "Terminal A", desc: "Triple corrupted 'Terminal erminal erminal A'" },
  { input: "terminal erminal 2", expected: "Terminal 2", desc: "Lowercase 'terminal erminal 2'" },
];

corruptedCases.forEach(({ input, expected, desc }) => {
  const result = formatTerminal(input);
  assert.equal(result, expected, `Failed for ${desc}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(result)}`);
  console.log(`✓ ${desc} -> ${JSON.stringify(result)}`);
});

// 3. Various Terminal Formats and Identifiers
const variousFormats = [
  { input: "Terminal-2", expected: "Terminal 2", desc: "Hyphenated 'Terminal-2'" },
  { input: "Terminal - 2", expected: "Terminal 2", desc: "Spaced hyphen 'Terminal - 2'" },
  { input: "TERMINAL 2", expected: "Terminal 2", desc: "Uppercase 'TERMINAL 2'" },
  { input: "T-2", expected: "Terminal 2", desc: "T-prefix hyphenated 'T-2'" },
  { input: "t-2", expected: "Terminal 2", desc: "Lowercase t-prefix 't-2'" },
  { input: "T 2", expected: "Terminal 2", desc: "T-prefix spaced 'T 2'" },
  { input: "t2", expected: "Terminal 2", desc: "Lowercase 't2'" },
  { input: 2, expected: "Terminal 2", desc: "Numeric 2" },
  { input: "1A", expected: "Terminal 1A", desc: "Alphanumeric '1A'" },
  { input: "T1A", expected: "Terminal 1A", desc: "T-prefix alphanumeric 'T1A'" },
  { input: "Terminal 1A", expected: "Terminal 1A", desc: "Full 'Terminal 1A'" },
  { input: "2B", expected: "Terminal 2B", desc: "Alphanumeric '2B'" },
  { input: "T-2B", expected: "Terminal 2B", desc: "T-prefix 'T-2B'" },
  { input: "International Terminal", expected: "International Terminal", desc: "Named 'International Terminal'" },
  { input: "Domestic Terminal", expected: "Domestic Terminal", desc: "Named 'Domestic Terminal'" },
  { input: "Terminal 1 (Domestic)", expected: "Terminal 1 (Domestic)", desc: "Terminal with qualifier 'Terminal 1 (Domestic)'" },
];

variousFormats.forEach(({ input, expected, desc }) => {
  const result = formatTerminal(input);
  assert.equal(result, expected, `Failed for ${desc}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(result)}`);
  console.log(`✓ ${desc} -> ${JSON.stringify(result)}`);
});

// 4. Missing / Placeholder / Unassigned Terminal Formats
const placeholderCases = [
  { input: "0", expected: null, desc: "String '0'" },
  { input: 0, expected: null, desc: "Number 0" },
  { input: "--", expected: null, desc: "Placeholder '--'" },
  { input: "-", expected: null, desc: "Placeholder '-'" },
  { input: "null", expected: null, desc: "String 'null'" },
  { input: "undefined", expected: null, desc: "String 'undefined'" },
  { input: "none", expected: null, desc: "String 'none'" },
  { input: "N/A", expected: null, desc: "String 'N/A'" },
  { input: "na", expected: null, desc: "String 'na'" },
  { input: "Terminal", expected: null, desc: "Bare 'Terminal' without number" },
];

placeholderCases.forEach(({ input, expected, desc }) => {
  const result = formatTerminal(input);
  assert.equal(result, expected, `Failed for ${desc}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(result)}`);
  console.log(`✓ ${desc} -> ${JSON.stringify(result)}`);
});

// 5. Terminal Change Formats for Connecting Flights
console.log("\nTesting formatTerminalChange for Connecting Flights...");

assert.equal(
  formatTerminalChange("1", "2"),
  "Terminal Change: Terminal 1 → Terminal 2",
  "Connecting flight terminal change '1' -> '2'"
);
console.log("✓ '1' → '2' -> Terminal Change: Terminal 1 → Terminal 2");

assert.equal(
  formatTerminalChange("Terminal 1", "terminal 2"),
  "Terminal Change: Terminal 1 → Terminal 2",
  "Connecting flight terminal change 'Terminal 1' -> 'terminal 2'"
);
console.log("✓ 'Terminal 1' → 'terminal 2' -> Terminal Change: Terminal 1 → Terminal 2");

assert.equal(
  formatTerminalChange("T1", "T2"),
  "Terminal Change: Terminal 1 → Terminal 2",
  "Connecting flight terminal change 'T1' -> 'T2'"
);
console.log("✓ 'T1' → 'T2' -> Terminal Change: Terminal 1 → Terminal 2");

assert.equal(
  formatTerminalChange("Terminal 2", "Terminal 2"),
  "",
  "Same terminal should have no terminal change"
);
console.log("✓ 'Terminal 2' → 'Terminal 2' -> empty (no change)");

assert.equal(
  formatTerminalChange("2", "2"),
  "",
  "Same terminal '2' -> '2' should have no terminal change"
);
console.log("✓ '2' → '2' -> empty (no change)");

assert.equal(
  formatTerminalChange(null, "2"),
  "",
  "Missing arrival terminal should not produce change"
);
console.log("✓ null → '2' -> empty");

assert.equal(
  formatTerminalChange("1", null),
  "",
  "Missing departure terminal should not produce change"
);
console.log("✓ '1' → null -> empty");

// 6. Multi-segment Itinerary Simulation (Direct, Connecting, 3-Segment Flights)
console.log("\nTesting Itinerary Simulation (Direct, Connecting, Multi-segment)...");

// Direct flight
const directFlight = {
  originTerminal: "Terminal 2",
  destTerminal: "3",
};
assert.equal(formatTerminal(directFlight.originTerminal), "Terminal 2");
assert.equal(formatTerminal(directFlight.destTerminal), "Terminal 3");
console.log("✓ Direct flight: origin='Terminal 2', dest='Terminal 3'");

// Direct flight without terminal
const directFlightNoTerm = {
  originTerminal: null,
  destTerminal: "",
};
assert.equal(formatTerminal(directFlightNoTerm.originTerminal), null);
assert.equal(formatTerminal(directFlightNoTerm.destTerminal), null);
console.log("✓ Direct flight with no terminals: correctly returns null");

// Connecting flight (2 segments with terminal change)
const connectingSegments = [
  { originTerminal: "T1", destTerminal: "terminal 2" },
  { originTerminal: "Terminal 3", destTerminal: "2" },
];
assert.equal(formatTerminal(connectingSegments[0].originTerminal), "Terminal 1");
assert.equal(formatTerminal(connectingSegments[0].destTerminal), "Terminal 2");
assert.equal(formatTerminal(connectingSegments[1].originTerminal), "Terminal 3");
assert.equal(formatTerminal(connectingSegments[1].destTerminal), "Terminal 2");
assert.equal(
  formatTerminalChange(connectingSegments[0].destTerminal, connectingSegments[1].originTerminal),
  "Terminal Change: Terminal 2 → Terminal 3"
);
console.log("✓ Connecting flight (2 segments): all terminals formatted cleanly, layover terminal change detected");

// 3-Segment Flight (International connecting)
const multiSegments = [
  { originTerminal: "Terminal 2", destTerminal: "1" },
  { originTerminal: "1", destTerminal: "Terminal 4" },
  { originTerminal: "Terminal 4", destTerminal: "International Terminal" },
];
assert.equal(formatTerminal(multiSegments[0].originTerminal), "Terminal 2");
assert.equal(formatTerminal(multiSegments[0].destTerminal), "Terminal 1");
assert.equal(formatTerminalChange(multiSegments[0].destTerminal, multiSegments[1].originTerminal), ""); // 1 -> 1, no change
assert.equal(formatTerminal(multiSegments[1].originTerminal), "Terminal 1");
assert.equal(formatTerminal(multiSegments[1].destTerminal), "Terminal 4");
assert.equal(formatTerminalChange(multiSegments[1].destTerminal, multiSegments[2].originTerminal), ""); // 4 -> 4, no change
assert.equal(formatTerminal(multiSegments[2].originTerminal), "Terminal 4");
assert.equal(formatTerminal(multiSegments[2].destTerminal), "International Terminal");
console.log("✓ 3-Segment Flight: all segments and connections verified!");

console.log("\nALL TESTS PASSED SUCCESSFULLY! ✓\n");
