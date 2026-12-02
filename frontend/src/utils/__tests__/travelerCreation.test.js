import assert from "node:assert/strict";
import {
  combinePhoneNumber,
  getTravelerCreationErrors,
  splitPhoneNumber,
  toNewTravelerData,
  validateNewTraveler,
  validateOptionalTravelerFields,
} from "../travelerCreation.js";

console.log("Running Traveler Creation & Optional Field Tests...\n");

// 1. Mandatory fields only (all four new optional fields blank, default +91 countryCode)
const minimalTraveler = {
  title: "Mr",
  fullName: "Rahul Sharma",
  age: "29",
  gender: "Male",
  email: "",
  countryCode: "+91",
  mobile: "",
  passportNo: "",
  passportExpiryDate: "",
};
assert.deepEqual(validateNewTraveler(minimalTraveler), {});
const minimalData = toNewTravelerData(minimalTraveler);
assert.equal(minimalData.email, "");
assert.equal(minimalData.mobile, "");
assert.equal(minimalData.phoneNo, "");
assert.equal(minimalData.passportNo, "");
assert.equal(minimalData.passportExpiryDate, "");
console.log("✓ Minimal traveler with empty optional fields passes validation and keeps mobile empty (not +91)");

// 2. Mandatory field validation remains unchanged
assert.deepEqual(
  Object.keys(validateNewTraveler({ title: "", fullName: "", age: "", gender: "" })).sort(),
  ["age", "fullName", "gender", "title"]
);
console.log("✓ Mandatory fields still enforce title, fullName, age, and gender");

// 3. Valid optional fields
const fullTraveler = {
  title: "Ms",
  fullName: "Ananya Iyer",
  age: "27",
  gender: "Female",
  email: "ananya.iyer@example.com",
  countryCode: "+91",
  mobile: "9876543210",
  passportNo: "Z1234567",
  passportExpiryDate: "2032-08-15",
};
assert.deepEqual(validateNewTraveler(fullTraveler), {});
const fullData = toNewTravelerData(fullTraveler);
assert.equal(fullData.email, "ananya.iyer@example.com");
assert.equal(fullData.mobile, "+919876543210");
assert.equal(fullData.phoneNo, "+919876543210");
assert.equal(fullData.passportNo, "Z1234567");
assert.equal(fullData.passportExpiryDate, "2032-08-15");
console.log("✓ Valid optional fields pass and format payload correctly");

// 4. International phone number
const intlTraveler = {
  ...minimalTraveler,
  countryCode: "+971",
  mobile: "501234567",
};
assert.deepEqual(validateNewTraveler(intlTraveler), {});
assert.equal(toNewTravelerData(intlTraveler).phoneNo, "+971501234567");
console.log("✓ International country code + mobile number passes");

// 5. Invalid optional fields trigger format validation ONLY when entered
assert.ok(validateOptionalTravelerFields({ email: "not-an-email" }).email);
assert.ok(validateOptionalTravelerFields({ countryCode: "+91", mobile: "12345" }).mobile);
assert.ok(validateOptionalTravelerFields({ countryCode: "+91", mobile: "98765abcde" }).mobile);
assert.ok(validateOptionalTravelerFields({ passportNo: "AB" }).passportNo);
assert.ok(validateOptionalTravelerFields({ passportNo: "AB-12345" }).passportNo);
assert.ok(validateOptionalTravelerFields({ passportExpiryDate: "2026-02-30" }).passportExpiryDate);
assert.ok(validateOptionalTravelerFields({ passportExpiryDate: "not-a-date" }).passportExpiryDate);
console.log("✓ Invalid optional field formats are caught when entered");

// 6. splitPhoneNumber & combinePhoneNumber round-trip
assert.deepEqual(splitPhoneNumber("+919876543210"), { countryCode: "+91", mobile: "9876543210" });
assert.deepEqual(splitPhoneNumber("+971501234567"), { countryCode: "+971", mobile: "501234567" });
assert.deepEqual(splitPhoneNumber(""), { countryCode: "+91", mobile: "" });
assert.equal(combinePhoneNumber("+91", ""), "");
assert.equal(combinePhoneNumber("+44", "7911123456"), "+447911123456");
console.log("✓ splitPhoneNumber and combinePhoneNumber handle empty, domestic, and international numbers");

// 7. Server-side validation field mapping
const mapped = getTravelerCreationErrors(
  {
    errors: {
      Email: ["Email format is invalid."],
      PhoneNo: ["Invalid phone number."],
      PassportNo: ["Invalid passport."],
      PassportExpiryDate: ["Invalid passport expiry date."],
    },
  },
  1
);
assert.deepEqual(mapped[0], {
  email: "Email format is invalid.",
  mobile: "Invalid phone number.",
  passportNo: "Invalid passport.",
  passportExpiryDate: "Invalid passport expiry date.",
});
console.log("✓ Server error mapping supports optional fields");

console.log("\nALL TRAVELER TESTS PASSED SUCCESSFULLY! ✓\n");
