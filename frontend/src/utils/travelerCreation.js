export const COUNTRY_CALLING_CODES = [
  { code: "+91", label: "IN +91", country: "India" },
  { code: "+1", label: "US/CA +1", country: "United States / Canada" },
  { code: "+44", label: "UK +44", country: "United Kingdom" },
  { code: "+971", label: "AE +971", country: "UAE" },
  { code: "+65", label: "SG +65", country: "Singapore" },
  { code: "+61", label: "AU +61", country: "Australia" },
  { code: "+966", label: "SA +966", country: "Saudi Arabia" },
  { code: "+974", label: "QA +974", country: "Qatar" },
  { code: "+965", label: "KW +965", country: "Kuwait" },
  { code: "+968", label: "OM +968", country: "Oman" },
  { code: "+973", label: "BH +973", country: "Bahrain" },
  { code: "+49", label: "DE +49", country: "Germany" },
  { code: "+33", label: "FR +33", country: "France" },
  { code: "+81", label: "JP +81", country: "Japan" },
  { code: "+60", label: "MY +60", country: "Malaysia" },
  { code: "+66", label: "TH +66", country: "Thailand" },
  { code: "+94", label: "LK +94", country: "Sri Lanka" },
  { code: "+977", label: "NP +977", country: "Nepal" },
  { code: "+880", label: "BD +880", country: "Bangladesh" },
  { code: "+86", label: "CN +86", country: "China" },
  { code: "+82", label: "KR +82", country: "South Korea" },
  { code: "+39", label: "IT +39", country: "Italy" },
  { code: "+34", label: "ES +34", country: "Spain" },
  { code: "+31", label: "NL +31", country: "Netherlands" },
  { code: "+41", label: "CH +41", country: "Switzerland" },
  { code: "+64", label: "NZ +64", country: "New Zealand" },
  { code: "+27", label: "ZA +27", country: "South Africa" },
];

const SORTED_CALLING_CODES = [...COUNTRY_CALLING_CODES].sort((a, b) => b.code.length - a.code.length);

export function splitPhoneNumber(rawPhone, defaultCode = "+91") {
  const cleaned = String(rawPhone || "").trim().replace(/[\s\-()]/g, "");
  if (!cleaned) {
    return { countryCode: defaultCode, mobile: "" };
  }
  if (cleaned.startsWith("+")) {
    const matched = SORTED_CALLING_CODES.find((entry) => cleaned.startsWith(entry.code));
    if (matched) {
      return {
        countryCode: matched.code,
        mobile: cleaned.slice(matched.code.length),
      };
    }
    const genericMatch = cleaned.match(/^(\+\d{1,4})(\d{6,14})$/);
    if (genericMatch) {
      return { countryCode: genericMatch[1], mobile: genericMatch[2] };
    }
  }
  return { countryCode: defaultCode, mobile: cleaned.replace(/^\+/, "") };
}

export function combinePhoneNumber(countryCode, mobile) {
  const rawMobile = String(mobile || "").trim();
  if (!rawMobile) return "";
  if (rawMobile.startsWith("+")) {
    return rawMobile.replace(/[\s\-()]/g, "");
  }
  const digits = rawMobile.replace(/[\s\-()]/g, "");
  if (!digits) return "";
  const code = String(countryCode || "+91").trim() || "+91";
  return `${code}${digits}`;
}

export function isValidOptionalEmail(value) {
  const email = String(value || "").trim();
  if (!email) return true;
  if (email.length > 150) return false;
  return /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9-]+\.)*[a-zA-Z0-9-]{2,}\.[a-zA-Z]{2,}$/.test(email);
}

export function isValidOptionalDate(value) {
  const text = String(value || "").trim();
  if (!text) return true;
  const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!isoMatch) return false;
  const year = Number(isoMatch[1]);
  const month = Number(isoMatch[2]);
  const day = Number(isoMatch[3]);
  if (year < 1900 || year > 2100) return false;
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function validateOptionalTravelerFields(traveler) {
  const errors = {};

  const email = String(traveler?.email || "").trim();
  if (email && !isValidOptionalEmail(email)) {
    errors.email = "Enter a valid email address";
  }

  const rawMobile = String(traveler?.mobile || "").trim();
  if (rawMobile) {
    if (/[^\d\s\-()+]/.test(rawMobile)) {
      errors.mobile = "Enter a valid mobile number";
    } else {
      const countryCode = String(traveler?.countryCode || "+91").trim() || "+91";
      const localDigits = rawMobile.replace(/\D/g, "");
      const codeDigits = countryCode.replace(/\D/g, "");
      const combinedDigits = rawMobile.startsWith("+") ? localDigits : `${codeDigits}${localDigits}`;

      if (countryCode === "+91" && !rawMobile.startsWith("+")) {
        if (localDigits.length !== 10) {
          errors.mobile = "Enter a valid 10-digit mobile number";
        }
      } else if (localDigits.length < 6 || combinedDigits.length < 7 || combinedDigits.length > 15) {
        errors.mobile = "Enter a valid mobile number (7-15 digits with country code)";
      }
    }
  }

  const passportNo = String(traveler?.passportNo || "").trim();
  if (passportNo && !/^[A-Za-z0-9]{6,20}$/.test(passportNo)) {
    errors.passportNo = "Passport number must be 6 to 20 alphanumeric characters";
  }

  const passportExpiryDate = String(traveler?.passportExpiryDate || "").trim();
  if (passportExpiryDate && !isValidOptionalDate(passportExpiryDate)) {
    errors.passportExpiryDate = "Enter a valid passport expiry date";
  }

  return errors;
}

export function validateNewTraveler(traveler) {
  const errors = {};
  if (!["Mr", "Mrs", "Ms"].includes(traveler.title)) errors.title = "Select a valid title (Mr, Mrs, or Ms)";
  if (!String(traveler.fullName || "").trim()) errors.fullName = "Full name required";
  if (traveler.age == null || String(traveler.age).trim() === "") {
    errors.age = "Age required";
  } else if (!Number.isInteger(Number(traveler.age)) || Number(traveler.age) < 0 || Number(traveler.age) > 120) {
    errors.age = "Enter a valid whole-number age (0-120)";
  }
  if (!traveler.gender) errors.gender = "Select gender";
  else if (!["Male", "Female", "Other"].includes(traveler.gender)) errors.gender = "Gender must be Male, Female, or Other";

  return { ...errors, ...validateOptionalTravelerFields(traveler) };
}

export function toNewTravelerData(traveler) {
  const name = traveler.fullName;
  const age = Number(traveler.age);
  const dob = `${new Date().getFullYear() - age}-01-01`;
  const email = String(traveler.email || "").trim();
  const fullMobile = combinePhoneNumber(traveler.countryCode, traveler.mobile);
  const passportNo = String(traveler.passportNo || "").trim().toUpperCase();
  const passportExpiryDate = String(traveler.passportExpiryDate || "").trim();

  return {
    name, firstName: name, lastName: "", age, gender: traveler.gender,
    type: age < 18 ? "Child" : "Adult",
    title: traveler.title,
    dob, dobInput: dob,
    email,
    countryCode: traveler.countryCode || "+91",
    phone: fullMobile,
    phoneNo: fullMobile,
    mobile: fullMobile,
    passportNo,
    passportExpiryDate,
    country: "India",
  };
}

// Supports indexed model-validation paths such as $[1].Age and per-item error objects.
export function getTravelerCreationErrors(payload, count) {
  const fields = Array.from({ length: count }, () => ({}));
  const fieldName = (name) => {
    const key = String(name).replace(/[^a-z]/gi, "").toLowerCase();
    if (["fullname", "name", "firstname", "lastname"].includes(key)) return "fullName";
    if (["title", "age", "gender", "email"].includes(key)) return key;
    if (["phoneno", "phone", "mobile"].includes(key)) return "mobile";
    if (["passportno", "passportnumber"].includes(key)) return "passportNo";
    if (["passportexpirydate", "passportexpiry"].includes(key)) return "passportExpiryDate";
    return "form";
  };
  const assign = (index, name, value) => {
    if (!Number.isInteger(index) || index < 0 || index >= count) return;
    const message = Array.isArray(value) ? value.join(" ") : typeof value === "string" ? value : "";
    if (message) fields[index][fieldName(name)] = message;
  };
  const errors = Array.isArray(payload) ? payload : payload?.errors || payload?.validationErrors || payload?.itemErrors;
  if (Array.isArray(errors)) {
    errors.forEach((item, position) => {
      if (!item || typeof item !== "object") return;
      const index = Number(item.index ?? item.itemIndex ?? item.travelerIndex ?? position);
      if (item.field || item.fieldName) assign(index, item.field || item.fieldName, item.message || item.error);
      const details = item.errors || item;
      Object.entries(details).forEach(([name, value]) => assign(index, name, value));
    });
  } else if (errors && typeof errors === "object") {
    Object.entries(errors).forEach(([path, value]) => {
      const indexed = path.match(/\[(\d+)\]/) || path.match(/^(\d+)\./);
      const index = indexed ? Number(indexed[1]) : count === 1 ? 0 : -1;
      const name = path.split(/[.\[\]]/).filter(Boolean).pop();
      if (value && typeof value === "object" && !Array.isArray(value)) {
        const itemIndex = /^\d+$/.test(path) ? Number(path) : index;
        Object.entries(value).forEach(([field, message]) => assign(itemIndex, field, message));
      } else assign(index, name, value);
    });
  }
  return fields;
}
