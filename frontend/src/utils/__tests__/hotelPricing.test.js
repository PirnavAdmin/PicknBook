import assert from "node:assert/strict";
import {
  calculateHotelStayPricing,
  extractRoomOptionDetails,
  extractRoomOptionPricing,
  findMatchingRoomOption,
  formatHotelInr,
  isSameRoomOption,
  normalizeHotelRoomOffer,
  roundHotelCurrency,
} from "../hotelPricing.js";

console.log("Running Hotel Pricing & Room Selection Tests...\n");

// Sample API room options matching PickNBook GetHotelRoom / BlockRoom contract
const deluxeBreakfastRaw = {
  optionId: "OPT-DLX-BB-01",
  roomId: "RM-DLX-101",
  roomIndex: "2",
  roomTypeCode: "DLX_BB",
  roomTypeName: "Deluxe Room",
  mealBasis: "Breakfast",
  optionTotalPrice: 0, // Must NOT be used blindly as booking total
  offeredPrice: 2650.0,
  b2CBasePrice: 2399.03,
  b2CTotalPrice: 2830.85,
  price: {
    currencyCode: "INR",
    roomPrice: 2217.2,
    tax: 431.82,
    totalGSTAmount: 431.82,
    offeredPrice: 2650.0,
    offeredPriceRoundedOff: 2831,
    agentMarkUp: 180.85,
    b2CBasePrice: 2399.03,
    b2CTotalPrice: 2830.85,
    b2cFinalFare: 2830.85,
  },
  supplierPricing: {
    totalPrice: 2650.0,
    basePrice: 2218.18,
    taxes: 431.82,
    currency: "INR",
  },
};

const deluxeRoomOnlyRaw = {
  optionId: "OPT-DLX-RO-02",
  roomId: "RM-DLX-101",
  roomIndex: "1",
  roomTypeCode: "DLX_RO",
  roomTypeName: "Deluxe Room",
  mealBasis: "Room Only",
  optionTotalPrice: 0,
  offeredPrice: 2200.0,
  b2CBasePrice: 1991.53,
  b2CTotalPrice: 2350.0,
  price: {
    currencyCode: "INR",
    tax: 358.47,
    totalGSTAmount: 358.47,
    offeredPrice: 2200.0,
    offeredPriceRoundedOff: 2350,
    agentMarkUp: 150.0,
    b2CBasePrice: 1991.53,
    b2CTotalPrice: 2350.0,
    b2cFinalFare: 2350.0,
  },
  supplierPricing: {
    totalPrice: 2200.0,
    basePrice: 1841.53,
    taxes: 358.47,
    currency: "INR",
  },
};

const standardRoomRaw = {
  optionId: "OPT-STD-RO-03",
  roomId: "RM-STD-201",
  roomIndex: "3",
  roomTypeCode: "STD_RO",
  roomTypeName: "Standard Room",
  mealBasis: "Room Only",
  optionTotalPrice: 0,
  offeredPrice: 1750.0,
  b2CBasePrice: 1584.75,
  b2CTotalPrice: 1870.0,
  price: {
    currencyCode: "INR",
    tax: 285.25,
    totalGSTAmount: 285.25,
    offeredPrice: 1750.0,
    b2CBasePrice: 1584.75,
    b2CTotalPrice: 1870.0,
  },
};

const normalizedOffers = [
  normalizeHotelRoomOffer(deluxeRoomOnlyRaw, "Deluxe Room", 0),
  normalizeHotelRoomOffer(deluxeBreakfastRaw, "Deluxe Room", 1),
  normalizeHotelRoomOffer(standardRoomRaw, "Standard Room", 2),
];

// 1. Verify metadata extraction
{
  const meta = extractRoomOptionDetails(normalizedOffers[1]);
  assert.equal(meta.categoryName, "Deluxe Room");
  assert.equal(meta.roomTypeName, "Deluxe Room");
  assert.equal(meta.displayRoomName, "Deluxe Room");
  assert.equal(meta.optionId, "OPT-DLX-BB-01");
  assert.equal(meta.roomId, "RM-DLX-101");
  assert.equal(meta.mealBasis, "Breakfast");
  assert.equal(meta.roomTypeCode, "DLX_BB");
  assert.equal(meta.roomIndex, "2");
  console.log("✓ Extracts all required room metadata fields cleanly");
}

// 2. Verify matching by optionId (NOT category name alone)
{
  // Both Deluxe options share categoryName "Deluxe Room" and roomId "RM-DLX-101"
  assert.equal(isSameRoomOption(normalizedOffers[0], normalizedOffers[1]), false);
  const matchedBreakfast = findMatchingRoomOption(normalizedOffers, "OPT-DLX-BB-01");
  assert.equal(matchedBreakfast?.mealBasis, "Breakfast");
  assert.equal(matchedBreakfast?.optionId, "OPT-DLX-BB-01");

  const matchedRoomOnly = findMatchingRoomOption(normalizedOffers, { optionId: "OPT-DLX-RO-02", categoryName: "Deluxe Room" });
  assert.equal(matchedRoomOnly?.mealBasis, "Room Only");
  assert.equal(matchedRoomOnly?.optionId, "OPT-DLX-RO-02");

  // Unknown optionId must NOT fall back to first room
  assert.equal(findMatchingRoomOption(normalizedOffers, "NON-EXISTENT-OPT"), null);
  assert.equal(findMatchingRoomOption(normalizedOffers, { categoryName: "Deluxe Room" }), null);
  console.log("✓ Matches room options strictly by optionId without falling back to first room");
}

// 3. Verify Deluxe Room with Breakfast pricing (₹2,830.85) & no double taxation
{
  const pricing = extractRoomOptionPricing(normalizedOffers[1]);
  assert.equal(pricing.hasValidPricing, true);
  assert.equal(pricing.totalPayable, 2830.85);
  assert.equal(pricing.basePrice, 2399.03);
  assert.equal(pricing.tax, 431.82);
  assert.equal(formatHotelInr(pricing.totalPayable), "₹2,830.85");

  const stay = calculateHotelStayPricing({ offer: normalizedOffers[1] });
  assert.equal(stay.hasValidPricing, true);
  assert.equal(stay.finalPayable, 2830.85);
  assert.equal(roundHotelCurrency(stay.basePrice + stay.tax), 2830.85);
  assert.equal(formatHotelInr(stay.finalPayable), "₹2,830.85");
  console.log("✓ Deluxe Room + Breakfast calculates exact ₹2,830.85 without double-adding taxes");
}

// 4. Verify switching between Deluxe Room Only, Deluxe Breakfast, and Standard Room
{
  const stayRoomOnly = calculateHotelStayPricing({ offer: normalizedOffers[0] });
  assert.equal(stayRoomOnly.finalPayable, 2350.0);
  assert.equal(formatHotelInr(stayRoomOnly.finalPayable), "₹2,350.00");

  const stayBreakfast = calculateHotelStayPricing({ offer: normalizedOffers[1] });
  assert.equal(stayBreakfast.finalPayable, 2830.85);

  const stayStandard = calculateHotelStayPricing({ offer: normalizedOffers[2] });
  assert.equal(stayStandard.finalPayable, 1870.0);
  assert.equal(formatHotelInr(stayStandard.finalPayable), "₹1,870.00");
  console.log("✓ Switching meal plans and room categories updates total accurately");
}

// 5. Verify blockRoom response with 0 pricing never replaces valid offer pricing
{
  const zeroBlockRoom = [{ optionId: "OPT-DLX-BB-01", optionTotalPrice: 0, b2CTotalPrice: 0, price: { b2CTotalPrice: 0, offeredPrice: 0 } }];
  const stay = calculateHotelStayPricing({
    blockedRooms: zeroBlockRoom,
    offer: normalizedOffers[1],
  });
  assert.equal(stay.hasValidPricing, true);
  assert.equal(stay.finalPayable, 2830.85);
  console.log("✓ Zero-priced BlockRoom response does not overwrite valid offer price");
}

// 6. Verify missing, zero, null, undefined, and invalid pricing cases
{
  const invalidCases = [
    null,
    undefined,
    {},
    { optionTotalPrice: 0, b2CTotalPrice: 0, offeredPrice: 0, price: { b2CTotalPrice: 0, offeredPrice: 0 } },
    { optionTotalPrice: null, b2CTotalPrice: undefined, price: { b2CTotalPrice: "NaN", offeredPrice: -100 } },
  ];

  invalidCases.forEach((rawCase, idx) => {
    const pricing = extractRoomOptionPricing(rawCase);
    assert.equal(pricing.hasValidPricing, false, `Case ${idx} should be invalid`);
    assert.equal(pricing.totalPayable, 0, `Case ${idx} totalPayable should be 0`);
  });

  const missingStay = calculateHotelStayPricing({ offer: { optionId: "OPT-BROKEN", optionTotalPrice: 0 } });
  assert.equal(missingStay.hasSelection, true);
  assert.equal(missingStay.hasValidPricing, false);
  assert.ok(missingStay.errorMessage.length > 0);
  console.log("✓ Missing, zero, null, undefined, and negative pricing return hasValidPricing=false with error");
}

// 7. Verify manual b2b_markup_settings is NOT added when backend B2C total is already present
{
  const stayWithLocalMarkup = calculateHotelStayPricing({
    offer: normalizedOffers[1],
    isAgent: false,
    manualMarkupSettings: { hotelType: "fixed", hotelValue: 500 },
  });
  assert.equal(stayWithLocalMarkup.finalPayable, 2830.85);
  console.log("✓ Does not double-add manual markup when backend B2C price is already present");
}

console.log("\nALL HOTEL PRICING & ROOM SELECTION TESTS PASSED! ✓\n");
