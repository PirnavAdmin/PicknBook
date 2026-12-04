/* eslint-disable */

/**
 * Rounds a numeric amount to 2 decimal places safely.
 */
export function roundHotelCurrency(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Safely parses a finite number, returning null for null/undefined/empty/boolean/NaN/Infinity.
 */
export function toFiniteNumber(value) {
  if (value === null || value === undefined || value === "" || typeof value === "boolean") {
    return null;
  }
  if (typeof value === "object") {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

/**
 * Returns the first strictly positive (> 0) finite number from candidates, or null.
 */
export function firstPositiveNumber(...candidates) {
  for (const candidate of candidates) {
    const num = toFiniteNumber(candidate);
    if (num !== null && num > 0) {
      return num;
    }
  }
  return null;
}

/**
 * Returns the first non-negative (>= 0) finite number from candidates, or null.
 */
export function firstNonNegativeNumber(...candidates) {
  for (const candidate of candidates) {
    const num = toFiniteNumber(candidate);
    if (num !== null && num >= 0) {
      return num;
    }
  }
  return null;
}

/**
 * Formats an amount in INR using Intl.NumberFormat.
 * Returns formatted INR string like "₹2,830.85".
 */
export function formatHotelInr(amount, options = {}) {
  const {
    minimumFractionDigits = 2,
    maximumFractionDigits = 2,
    fallback = "—",
  } = options;

  const num = toFiniteNumber(amount);
  if (num === null || num < 0) {
    return fallback;
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(roundHotelCurrency(num));
}

function cleanText(value) {
  return String(value ?? "").replace(/_/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Extracts normalized room option identity & display metadata from any hotel room API item or offer object.
 */
export function extractRoomOptionDetails(room, fallbackCategoryName = "") {
  if (!room || typeof room !== "object") {
    return {
      categoryName: "",
      roomTypeName: "",
      displayRoomName: "",
      optionId: "",
      roomId: "",
      mealBasis: "",
      roomTypeCode: "",
      roomIndex: "",
      ratePlanCode: "",
      selectionKey: "",
      offerId: "",
    };
  }

  const rawCategory = cleanText(
    room.categoryName ??
    room.CategoryName ??
    room._categoryName ??
    fallbackCategoryName ??
    room.roomTypeCategory ??
    room.RoomTypeCategory ??
    ""
  );

  const rawRoomType = cleanText(
    room.roomTypeName ??
    room.RoomTypeName ??
    room.roomCategory ??
    ""
  );

  // Avoid letting backend default "Standard" category override a specific roomTypeName like "Deluxe Room"
  const categoryName = rawCategory || rawRoomType;
  const roomTypeName = rawRoomType || rawCategory;
  const displayRoomName =
    rawRoomType && (!rawCategory || rawCategory.toLowerCase() === "standard")
      ? rawRoomType
      : (rawRoomType || rawCategory || "");

  const optionId = String(room.optionId ?? room.OptionId ?? "").trim();
  const roomId = String(room.roomId ?? room.RoomId ?? "").trim();
  const mealBasis = cleanText(
    room.mealBasis ??
    room.MealBasis ??
    room.boardBasis ??
    room.BoardBasis ??
    room.mealPlan ??
    room.MealPlan ??
    ""
  );
  const roomTypeCode = String(room.roomTypeCode ?? room.RoomTypeCode ?? "").trim();
  const roomIndex = String(room.roomIndex ?? room.RoomIndex ?? "").trim();
  const ratePlanCode = String(room.ratePlanCode ?? room.RatePlanCode ?? "").trim();

  const existingSelectionKey = String(room.selectionKey ?? "").trim();
  const selectionKey =
    (optionId ? `opt-${optionId}` : "") ||
    existingSelectionKey ||
    [roomId, roomTypeCode, roomIndex, ratePlanCode, mealBasis]
      .filter(Boolean)
      .join("|");

  const offerId =
    optionId ||
    String(room.offerId ?? "").trim() ||
    roomId ||
    ratePlanCode ||
    selectionKey;

  return {
    categoryName,
    roomTypeName,
    displayRoomName,
    optionId,
    roomId,
    mealBasis,
    roomTypeCode,
    roomIndex,
    ratePlanCode,
    selectionKey,
    offerId,
  };
}

/**
 * Matches two room options strictly by optionId first, then by composite room identity.
 * Never matches by categoryName alone.
 */
export function isSameRoomOption(a, b) {
  if (!a || !b) return false;

  const optA = String(a.optionId ?? a.OptionId ?? "").trim();
  const optB = String(b.optionId ?? b.OptionId ?? "").trim();
  if (optA && optB) {
    return optA === optB;
  }
  // If one has an optionId and the other doesn't, they can only match via explicit selectionKey/offerId when optionId wasn't stored
  if ((optA && !optB) || (!optA && optB)) {
    const keyA = String(a.selectionKey ?? a.offerId ?? "").trim();
    const keyB = String(b.selectionKey ?? b.offerId ?? "").trim();
    if (keyA && keyB && (keyA === optB || keyB === optA || keyA === keyB)) {
      return true;
    }
    return false;
  }

  const keyA = String(a.selectionKey ?? "").trim();
  const keyB = String(b.selectionKey ?? "").trim();
  if (keyA && keyB) {
    return keyA === keyB;
  }

  const idA = String(a.offerId ?? a.roomId ?? "").trim();
  const idB = String(b.offerId ?? b.roomId ?? "").trim();
  const codeA = String(a.roomTypeCode ?? a.RoomTypeCode ?? "").trim();
  const codeB = String(b.roomTypeCode ?? b.RoomTypeCode ?? "").trim();
  const idxA = String(a.roomIndex ?? a.RoomIndex ?? "").trim();
  const idxB = String(b.roomIndex ?? b.RoomIndex ?? "").trim();
  const mealA = cleanText(a.mealBasis ?? a.MealBasis ?? "").toLowerCase();
  const mealB = cleanText(b.mealBasis ?? b.MealBasis ?? "").toLowerCase();

  if (idA && idB) {
    if (idA !== idB) return false;
    if (codeA && codeB && codeA !== codeB) return false;
    if (idxA && idxB && idxA !== idxB) return false;
    if (mealA && mealB && mealA !== mealB) return false;
    return true;
  }

  return false;
}

/**
 * Finds a matching room option in a list of offers using optionId first (or offerId/selectionKey).
 * Never matches by categoryName alone and never falls back to the first item.
 */
export function findMatchingRoomOption(offers = [], target) {
  if (!Array.isArray(offers) || offers.length === 0 || !target) {
    return null;
  }

  if (typeof target === "string") {
    const id = target.trim();
    if (!id) return null;
    return (
      offers.find((o) => String(o.optionId ?? o.OptionId ?? "").trim() === id) ||
      offers.find((o) => String(o.selectionKey ?? "").trim() === id) ||
      offers.find((o) => String(o.offerId ?? "").trim() === id) ||
      offers.find((o) => String(o.roomId ?? o.RoomId ?? "").trim() === id) ||
      null
    );
  }

  if (typeof target === "object") {
    return offers.find((o) => isSameRoomOption(o, target)) || null;
  }

  return null;
}

function getPriceObject(room) {
  if (!room || typeof room !== "object") return {};
  if (room.price && typeof room.price === "object") return room.price;
  if (room.Price && typeof room.Price === "object") return room.Price;
  if (room.originalPrice && typeof room.originalPrice === "object") return room.originalPrice;
  return {};
}

function extractDeclaredTax(room, priceObj, supplierPricing) {
  const gst = priceObj.gst ?? priceObj.GST ?? {};
  const gstBreakup = [
    gst.cgstAmount, gst.CGSTAmount,
    gst.sgstAmount, gst.SGSTAmount,
    gst.igstAmount, gst.IGSTAmount,
    gst.cessAmount, gst.CessAmount,
  ].reduce((sum, val) => {
    const n = toFiniteNumber(val);
    return sum + (n !== null && n > 0 ? n : 0);
  }, 0);

  const supplierTaxSum = (() => {
    if (!supplierPricing || typeof supplierPricing !== "object") return null;
    const taxes = toFiniteNumber(supplierPricing.taxes ?? supplierPricing.Taxes) ?? 0;
    const mgmtTax = toFiniteNumber(supplierPricing.managementFeeTax ?? supplierPricing.ManagementFeeTax) ?? 0;
    const total = taxes + mgmtTax;
    return total > 0 ? roundHotelCurrency(total) : null;
  })();

  const tax = firstPositiveNumber(
    priceObj.totalGSTAmount,
    priceObj.TotalGSTAmount,
    priceObj.tax,
    priceObj.Tax,
    gstBreakup > 0 ? roundHotelCurrency(gstBreakup) : null,
    supplierTaxSum
  );

  return tax ?? 0;
}

/**
 * Centralized B2C/B2B pricing extraction for a single hotel room option.
 *
 * Rules:
 * - Prioritizes applicable B2C total fields (b2CTotalPrice, b2cFinalFare, b2cDisplayFare) which
 *   already include base + taxes + markup per the PickNBook API contract.
 * - Never treats optionTotalPrice = 0 as a valid booking total.
 * - Handles 0, null, undefined, and missing values safely without replacing valid prices with 0.
 * - Never double-adds taxes or fees onto an already tax-inclusive total.
 */
export function extractRoomOptionPricing(room, options = {}) {
  const { isAgent = false } = options;

  if (!room || typeof room !== "object") {
    return {
      hasValidPricing: false,
      hasBackendB2CPrice: false,
      basePrice: 0,
      tax: 0,
      markup: 0,
      couponDiscount: 0,
      convenienceFee: 0,
      totalPayable: 0,
      currency: "INR",
      priceSource: "missing",
    };
  }

  const priceObj = getPriceObject(room);
  const originalPriceObj =
    room.originalPrice && typeof room.originalPrice === "object" ? room.originalPrice : {};
  // Merge priceObj with originalPriceObj so normalized offers retain nested B2C fields
  const mergedPrice = { ...originalPriceObj, ...priceObj };
  const supplierPricing = room.supplierPricing ?? room.SupplierPricing ?? null;

  const currency =
    String(
      mergedPrice.currencyCode ??
      mergedPrice.CurrencyCode ??
      room.currency ??
      supplierPricing?.currency ??
      supplierPricing?.Currency ??
      "INR"
    ).trim() || "INR";

  const declaredTax = extractDeclaredTax(room, mergedPrice, supplierPricing);
  const rawMarkup =
    firstNonNegativeNumber(
      mergedPrice.agentMarkUp,
      mergedPrice.AgentMarkUp,
      mergedPrice.agentMarkup,
      room.agentMarkUp,
      room.AgentMarkUp
    ) ?? 0;
  const couponDiscount =
    firstNonNegativeNumber(
      mergedPrice.couponDiscount,
      mergedPrice.CouponDiscount,
      room.couponDiscount,
      room.CouponDiscount
    ) ?? 0;
  const convenienceFee =
    firstNonNegativeNumber(
      mergedPrice.convenienceFee,
      mergedPrice.ConvenienceFee,
      room.convenienceFee,
      room.ConvenienceFee
    ) ?? 0;

  // 1. Applicable B2C total price (already includes base + tax + markup)
  const b2cTotal = firstPositiveNumber(
    room.b2CTotalPrice,
    room.B2CTotalPrice,
    room.b2cTotalPrice,
    mergedPrice.b2CTotalPrice,
    mergedPrice.B2CTotalPrice,
    mergedPrice.b2cTotalPrice,
    mergedPrice.b2cFinalFare,
    mergedPrice.B2CFinalFare,
    mergedPrice.b2CFinalFare,
    room.b2cFinalFare,
    room.B2CFinalFare,
    room.b2CFinalFare,
    mergedPrice.b2cDisplayFare,
    mergedPrice.B2CDisplayFare,
    mergedPrice.b2CDisplayFare,
    room.b2cDisplayFare,
    room.B2CDisplayFare,
    room.b2CDisplayFare
  );

  // 2. Numeric scalar price on normalized offer (if positive and no B2C total field)
  const scalarOfferPrice = typeof room.price === "number" ? firstPositiveNumber(room.price) : null;

  // 3. Supplier/Room offered price (tax-inclusive in SRDV; note: optionTotalPrice=0 is ignored)
  const offeredPrice = firstPositiveNumber(
    mergedPrice.offeredPrice,
    mergedPrice.OfferedPrice,
    room.offeredPrice,
    room.OfferedPrice
  );

  const optionTotalPrice = firstPositiveNumber(
    room.optionTotalPrice,
    room.OptionTotalPrice
  );

  const supplierTotal = firstPositiveNumber(
    supplierPricing?.totalPrice,
    supplierPricing?.TotalPrice
  );

  const publishedPrice = firstPositiveNumber(
    mergedPrice.publishedPrice,
    mergedPrice.PublishedPrice
  );

  const roundedTotalFallback = firstPositiveNumber(
    mergedPrice.offeredPriceRoundedOff,
    mergedPrice.OfferedPriceRoundedOff,
    mergedPrice.publishedPriceRoundedOff,
    mergedPrice.PublishedPriceRoundedOff
  );

  const explicitB2CBase = firstPositiveNumber(
    room.b2CBasePrice,
    room.B2CBasePrice,
    room.b2cBasePrice,
    mergedPrice.b2CBasePrice,
    mergedPrice.B2CBasePrice,
    mergedPrice.b2cBasePrice
  );

  const rawRoomPrice = firstPositiveNumber(
    mergedPrice.roomPrice,
    mergedPrice.RoomPrice,
    supplierPricing?.basePrice,
    supplierPricing?.BasePrice
  );

  let totalPayable = null;
  let priceSource = "missing";
  let hasBackendB2CPrice = false;

  if (b2cTotal !== null) {
    totalPayable = b2cTotal;
    priceSource = "b2CTotalPrice";
    hasBackendB2CPrice = true;
  } else if (offeredPrice !== null) {
    // Only use scalarOfferPrice if it differs meaningfully (e.g. already resolved B2C) and is positive
    totalPayable = offeredPrice;
    priceSource = "offeredPrice";
  } else if (optionTotalPrice !== null) {
    totalPayable = optionTotalPrice;
    priceSource = "optionTotalPrice";
  } else if (supplierTotal !== null) {
    totalPayable = supplierTotal;
    priceSource = "supplierPricing.totalPrice";
  } else if (publishedPrice !== null) {
    totalPayable = publishedPrice;
    priceSource = "publishedPrice";
  } else if (scalarOfferPrice !== null) {
    totalPayable = scalarOfferPrice;
    priceSource = "offer.price";
  } else if (roundedTotalFallback !== null) {
    totalPayable = roundedTotalFallback;
    priceSource = "roundedPrice";
  } else if (explicitB2CBase !== null) {
    totalPayable = roundHotelCurrency(explicitB2CBase + declaredTax);
    priceSource = "b2CBasePrice+tax";
  } else if (rawRoomPrice !== null) {
    totalPayable = roundHotelCurrency(rawRoomPrice + declaredTax);
    priceSource = "roomPrice+tax";
  }

  if (totalPayable === null || totalPayable <= 0) {
    return {
      hasValidPricing: false,
      hasBackendB2CPrice: false,
      basePrice: 0,
      tax: 0,
      markup: 0,
      couponDiscount: 0,
      convenienceFee: 0,
      totalPayable: 0,
      currency,
      priceSource: "missing",
    };
  }

  totalPayable = roundHotelCurrency(totalPayable);

  // Derive basePrice and tax breakdown cleanly without ever modifying totalPayable
  let basePrice = 0;
  let tax = 0;
  let markup = rawMarkup;

  const supplierBase = firstPositiveNumber(
    supplierPricing?.basePrice,
    supplierPricing?.BasePrice
  );

  if (supplierPricing && supplierTotal !== null && !isAgent) {
    // B2C view: hidden markup is included inside base charges so base + tax === totalPayable
    const effectiveBase =
      explicitB2CBase !== null && explicitB2CBase <= totalPayable
        ? explicitB2CBase
        : (supplierBase !== null
            ? roundHotelCurrency(Math.max(0, supplierBase + (totalPayable - supplierTotal)))
            : roundHotelCurrency(Math.max(0, totalPayable - declaredTax)));
    basePrice = roundHotelCurrency(effectiveBase);
    tax = roundHotelCurrency(Math.max(0, totalPayable - basePrice));
    markup = 0;
  } else if (supplierPricing && supplierTotal !== null && isAgent) {
    basePrice = roundHotelCurrency(supplierBase ?? Math.max(0, totalPayable - declaredTax - rawMarkup));
    tax = roundHotelCurrency(Math.max(0, totalPayable - basePrice - rawMarkup));
  } else if (explicitB2CBase !== null && !isAgent) {
    basePrice = roundHotelCurrency(Math.min(explicitB2CBase, totalPayable));
    // Prefer declaredTax when consistent, otherwise derive remainder so breakdown sums cleanly
    tax =
      declaredTax > 0 && Math.abs(basePrice + declaredTax - totalPayable) <= 0.05
        ? roundHotelCurrency(declaredTax)
        : roundHotelCurrency(Math.max(0, totalPayable - basePrice));
    markup = 0;
  } else {
    tax = roundHotelCurrency(Math.min(declaredTax, totalPayable));
    if (isAgent) {
      basePrice = roundHotelCurrency(Math.max(0, totalPayable - tax - rawMarkup));
    } else {
      basePrice = roundHotelCurrency(Math.max(0, totalPayable - tax));
      markup = 0;
    }
  }

  return {
    hasValidPricing: true,
    hasBackendB2CPrice,
    basePrice,
    tax,
    markup: roundHotelCurrency(markup),
    couponDiscount: roundHotelCurrency(couponDiscount),
    convenienceFee: roundHotelCurrency(convenienceFee),
    totalPayable,
    currency,
    priceSource,
  };
}

/**
 * Computes aggregated hotel stay pricing across blockedRooms (if valid) or selected offer(s).
 */
export function calculateHotelStayPricing({
  blockedRooms = [],
  offer = null,
  selectedMultiRooms = [],
  roomsCount = 1,
  isAgent = false,
  manualMarkupSettings = null,
} = {}) {
  const roomsFromBlock = Array.isArray(blockedRooms) && blockedRooms.length > 0 ? blockedRooms : [];
  const roomsFromOffer =
    Array.isArray(selectedMultiRooms) && selectedMultiRooms.length >= Math.max(1, Number(roomsCount) || 1)
      ? selectedMultiRooms
      : offer
        ? [offer]
        : [];

  // Prefer blockedRooms only when it yields valid positive pricing; never let a 0-priced block response wipe out valid offer pricing
  let activeBreakdowns = [];
  if (roomsFromBlock.length > 0) {
    const blockBreakdowns = roomsFromBlock.map((r) => extractRoomOptionPricing(r, { isAgent }));
    const blockAllValid = blockBreakdowns.every((b) => b.hasValidPricing && b.totalPayable > 0);
    if (blockAllValid) {
      activeBreakdowns = blockBreakdowns;
    }
  }

  if (activeBreakdowns.length === 0 && roomsFromOffer.length > 0) {
    activeBreakdowns = roomsFromOffer.map((r) => extractRoomOptionPricing(r, { isAgent }));
  }

  if (activeBreakdowns.length === 0) {
    return {
      hasSelection: false,
      hasValidPricing: false,
      basePrice: 0,
      tax: 0,
      markup: 0,
      couponDiscount: 0,
      convenienceFee: 0,
      finalPayable: 0,
      currency: "INR",
      errorMessage: "",
    };
  }

  const allValid = activeBreakdowns.every((b) => b.hasValidPricing && b.totalPayable > 0);
  if (!allValid) {
    return {
      hasSelection: true,
      hasValidPricing: false,
      basePrice: 0,
      tax: 0,
      markup: 0,
      couponDiscount: 0,
      convenienceFee: 0,
      finalPayable: 0,
      currency: activeBreakdowns[0]?.currency || "INR",
      errorMessage: "Pricing information is missing or invalid for the selected room option. Please choose another room or refresh availability.",
    };
  }

  let basePrice = roundHotelCurrency(activeBreakdowns.reduce((sum, b) => sum + b.basePrice, 0));
  const tax = roundHotelCurrency(activeBreakdowns.reduce((sum, b) => sum + b.tax, 0));
  let markup = roundHotelCurrency(activeBreakdowns.reduce((sum, b) => sum + b.markup, 0));
  const couponDiscount = roundHotelCurrency(activeBreakdowns.reduce((sum, b) => sum + b.couponDiscount, 0));
  const convenienceFee = roundHotelCurrency(activeBreakdowns.reduce((sum, b) => sum + b.convenienceFee, 0));
  let finalPayable = roundHotelCurrency(activeBreakdowns.reduce((sum, b) => sum + b.totalPayable, 0));
  const hasAnyBackendB2CPrice = activeBreakdowns.some((b) => b.hasBackendB2CPrice);

  // Only apply manual fallback markup when backend did not already provide a B2C total or agent markup
  if (!hasAnyBackendB2CPrice && markup === 0 && !isAgent && manualMarkupSettings) {
    const val = toFiniteNumber(manualMarkupSettings.hotelValue);
    if (val !== null && val > 0) {
      if (manualMarkupSettings.hotelType === "percentage") {
        markup = roundHotelCurrency(basePrice * (val / 100));
      } else if (manualMarkupSettings.hotelType === "fixed") {
        markup = roundHotelCurrency(val * Math.max(1, Number(roomsCount) || 1));
      }
      finalPayable = roundHotelCurrency(finalPayable + markup);
    }
  }

  return {
    hasSelection: true,
    hasValidPricing: finalPayable > 0,
    basePrice,
    tax,
    markup,
    couponDiscount,
    convenienceFee,
    finalPayable,
    currency: activeBreakdowns[0]?.currency || "INR",
    errorMessage: "",
  };
}

/**
 * Normalizes a raw room record from getHotelRoom API into a consistent room offer object.
 */
export function normalizeHotelRoomOffer(rawRoom, categoryName = "", index = 0, extra = {}) {
  const meta = extractRoomOptionDetails(rawRoom, categoryName);
  const pricing = extractRoomOptionPricing(rawRoom, { isAgent: Boolean(extra.isAgent) });
  const priceObj = getPriceObject(rawRoom);

  const cancelPolicies = rawRoom?.cancellationPolicies || rawRoom?.CancellationPolicies || [];
  const cancellationObj = rawRoom?.cancellation || rawRoom?.Cancellation || null;
  const lastCancelDate =
    rawRoom?.lastCancellationDate ||
    rawRoom?.LastCancellationDate ||
    cancellationObj?.freeCancellationUntil ||
    "";
  const isFullRefund =
    rawRoom?.fullRefundAllowed ??
    rawRoom?.FullRefundAllowed ??
    cancellationObj?.isRefundable ??
    (Array.isArray(cancelPolicies) && cancelPolicies.some((p) => Number(p.charge || p.Charge || 0) === 0));

  let policySummary = "Cancellation terms apply";
  const freeSlab = Array.isArray(cancelPolicies)
    ? cancelPolicies.find((p) => Number(p.charge || p.Charge || 0) === 0)
    : null;

  if (freeSlab && freeSlab.toDate) {
    try {
      const d = new Date(freeSlab.toDate);
      const dateFormatted = Number.isNaN(d.getTime())
        ? freeSlab.toDate
        : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
      policySummary = `Free cancellation until ${dateFormatted}`;
    } catch {
      policySummary = `Free cancellation until ${freeSlab.toDate}`;
    }
  } else if (lastCancelDate) {
    try {
      const d = new Date(lastCancelDate);
      const dateFormatted = Number.isNaN(d.getTime())
        ? lastCancelDate
        : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
      policySummary = `Free cancellation until ${dateFormatted}`;
    } catch {
      policySummary = `Free cancellation until ${lastCancelDate}`;
    }
  } else if (isFullRefund) {
    policySummary = "Free cancellation available";
  } else if (rawRoom?.cancellationPolicy) {
    policySummary = rawRoom.cancellationPolicy;
  } else {
    policySummary = "Non-refundable / Cancellation charges apply";
  }

  const fallbackKey = meta.selectionKey || `room-${index}-${meta.roomId || meta.ratePlanCode || meta.roomTypeCode || "option"}`;

  return {
    ...rawRoom,
    categoryName: meta.categoryName,
    roomTypeName: meta.roomTypeName,
    displayRoomName: meta.displayRoomName,
    optionId: meta.optionId,
    roomId: meta.roomId,
    mealBasis: meta.mealBasis,
    roomTypeCode: meta.roomTypeCode,
    roomIndex: meta.roomIndex,
    ratePlanCode: meta.ratePlanCode,
    offerId: meta.offerId || `room-${index}`,
    selectionKey: fallbackKey,
    price: pricing.hasValidPricing ? pricing.totalPayable : 0,
    hasValidPricing: pricing.hasValidPricing,
    originalPrice: priceObj,
    currency: pricing.currency,
    roomCategory: meta.displayRoomName || meta.roomTypeName || meta.categoryName || "",
    cancellationPolicy: policySummary,
    cancellationPolicies: cancelPolicies,
    cancellationPoliciesData: cancelPolicies,
    cancellation: cancellationObj,
    lastCancellationDate: lastCancelDate,
    fullRefundAllowed: Boolean(isFullRefund),
    isRefundable: Boolean(isFullRefund),
    bedType: rawRoom?.bedTypes || rawRoom?.BedTypes || rawRoom?.bedType || "",
    amenities: rawRoom?.amenities || rawRoom?.Amenities || [],
    hotelSupplements: rawRoom?.hotelSupplements || rawRoom?.HotelSupplements || "",
    servicesStatus: rawRoom?.servicesStatus || rawRoom?.ServicesStatus || [],
    ...(extra.isPANMandatory !== undefined ? { isPANMandatory: Boolean(extra.isPANMandatory || rawRoom?.isPANMandatory) } : {}),
    ...(extra.isPassportMandatory !== undefined ? { isPassportMandatory: Boolean(extra.isPassportMandatory || rawRoom?.isPassportMandatory) } : {}),
    ...(extra.checkInDate ? { checkInDate: extra.checkInDate } : {}),
    ...(extra.checkOutDate ? { checkOutDate: extra.checkOutDate } : {}),
  };
}
