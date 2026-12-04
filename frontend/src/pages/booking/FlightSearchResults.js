import { CityAirportDisplay } from "../../components/flights";
import { formatTerminal, formatTerminalChange } from "../../utils/flightSegmentUtils";
function safeFindFlight(leg, id) {
  if (Array.isArray(leg)) {
    return (id ? leg.find((f) => f && f.id === id) : null) || leg[0] || null;
  }
  if (leg && typeof leg === "object" && leg.id) {
    return leg;
  }
  return null;
}

import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  ArrowLeftRight,
  ArrowDown,
  ArrowRight,
  Activity,
  Calendar,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  IndianRupee,
  LineChart,
  Loader2,
  MapPin,
  Minus,
  Moon,
  Plane,
  PlaneTakeoff,
  Plus,
  Search,
  Sun,
  Sunrise,
  Sunset,
  Users,
  X,
  XCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Lock,
  Briefcase,
  Undo,
  Utensils,
  Armchair,
  ZapOff,
  Check,
  AlertTriangle,
  Info,
  RotateCcw,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";
import { searchFlights, getFareRule, getFlightFareQuote, parseValidSeatCount } from "../../services/flightBookingService";
import { supplierBoolean } from "../../utils/flightContract";

import FareCalendarModal from "../../components/FareCalendarModal";
import FlightLoadingScreen from "../../components/FlightLoadingScreen";
import PlaceAutocomplete from "../../components/PlaceAutocomplete";
import CustomDatePicker from "../../components/CustomDatePicker";
import StructuredFareRules from "../../components/StructuredFareRules";
import BookingPagination from "../../components/booking/BookingPagination";
import "../../STYLES/FlightSearchResults.css";
import { toDisplayDate, toYyyyMmDd } from "../../utils/apiDateFormat";
import { writeFlightBookingFlowState, clearFlightBookingFlowState, readFlightBookingFlowState } from "./flightBookingFlowStore";
import FlightStepperHeader from "../../components/booking/FlightStepperHeader";
import FlightSingleRangeSlider from "../../components/booking/FlightSingleRangeSlider";
import { lookupAirport } from "../../utils/flightAirports";

function formatFlightPillDate(dateStr) {
  if (!dateStr) return { date: "Select Date", day: "DATE OF TRAVEL" };
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return { date: dateStr, day: "DATE OF TRAVEL" };
  const dateFormatted = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const dayName = d.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();
  return { date: dateFormatted, day: dayName };
}

import {
  formatFlightTime,
  formatFlightDate as formatFlightDateUtil,
  isDayTime as isDayTimeUtil,
  getFlightMinutesFromMidnight,
  isArrivalNextDay,
} from "../../utils/flightDateTimeUtils";

function isDayTime(timeStr) {
  return isDayTimeUtil(timeStr);
}

import airIndiaExpress from "../../assets/images/airlines/Air-India_express.jpg";
import airIndia from "../../assets/images/airlines/air-india.png";
import akasaAir from "../../assets/images/airlines/AkasaAir.png";
import emirates from "../../assets/images/airlines/Emirates.png";
import indigo from "../../assets/images/airlines/indigo.png";
import qatarAirways from "../../assets/images/airlines/qatarairways.png";
import spiceJet from "../../assets/images/airlines/Spicejet.png";

const LOADING_STATUSES = [
  "Connecting to major airline databases...",
  "Scanning seat maps and class options...",
  "Finding lowest fare guarantees...",
  "Checking luggage allowances and policy...",
  "Applying student and corporate deals...",
  "Securing optimal route options..."
];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const DEPARTURE_WINDOWS = [
  { key: "earlyMorning", label: "Early Morning", subLabel: "12am - 6am", min: 0, max: 6, Icon: Moon },
  { key: "morning", label: "Morning", subLabel: "6am - 12pm", min: 6, max: 12, Icon: Sunrise },
  { key: "afternoon", label: "Afternoon", subLabel: "12pm - 6pm", min: 12, max: 18, Icon: Sun },
  { key: "evening", label: "Evening", subLabel: "6pm - 12am", min: 18, max: 24, Icon: Sunset },
];

const FARE_TYPE_FILTERS = [
  { key: "refundable", label: "Refundable" },
  { key: "nonRefundable", label: "Non Refundable" },
];

const STOP_FILTERS = [
  { key: "nonStop", label: "Non Stop" },
  { key: "oneStop", label: "1 Stop" },
];


const SORT_OPTIONS = [
  { key: "price", label: "Price", Icon: LineChart },
  { key: "departure", label: "Departure", Icon: Calendar },
  { key: "arrival", label: "Arrival", Icon: MapPin },
  { key: "duration", label: "Duration", Icon: Clock },
  { key: "airline", label: "Airline", Icon: Activity },
];

function compareFlightsMultiCriteria(a, b, criteria) {
  for (const criterion of criteria) {
    let diff = 0;
    if (criterion === "price") {
      const fareA = Number(a.fare);
      const fareB = Number(b.fare);
      const validA = Number.isFinite(fareA);
      const validB = Number.isFinite(fareB);
      if (validA && validB) {
        diff = fareA - fareB;
      } else if (validA) {
        diff = -1;
      } else if (validB) {
        diff = 1;
      }
    } else if (criterion === "departure") {
      const depA = a.departureTimestamp ?? (Number.isFinite(a.departureMinutes) ? a.departureMinutes : null);
      const depB = b.departureTimestamp ?? (Number.isFinite(b.departureMinutes) ? b.departureMinutes : null);
      const validA = depA !== null && Number.isFinite(depA);
      const validB = depB !== null && Number.isFinite(depB);
      if (validA && validB) {
        diff = depA - depB;
      } else if (validA) {
        diff = -1;
      } else if (validB) {
        diff = 1;
      }
    } else if (criterion === "arrival") {
      const arrA = a.arrivalTimestamp ?? (Number.isFinite(a.arrivalMinutes) ? a.arrivalMinutes : null);
      const arrB = b.arrivalTimestamp ?? (Number.isFinite(b.arrivalMinutes) ? b.arrivalMinutes : null);
      const validA = arrA !== null && Number.isFinite(arrA);
      const validB = arrB !== null && Number.isFinite(arrB);
      if (validA && validB) {
        diff = arrA - arrB;
      } else if (validA) {
        diff = -1;
      } else if (validB) {
        diff = 1;
      }
    } else if (criterion === "duration") {
      const durA = Number(a.durationMinutes);
      const durB = Number(b.durationMinutes);
      const validA = Number.isFinite(durA);
      const validB = Number.isFinite(durB);
      if (validA && validB) {
        diff = durA - durB;
      } else if (validA) {
        diff = -1;
      } else if (validB) {
        diff = 1;
      }
    } else if (criterion === "airline") {
      const airA = String(a.airlineName || "");
      const airB = String(b.airlineName || "");
      diff = airA.localeCompare(airB, undefined, { sensitivity: "base" });
    }

    if (diff !== 0) {
      return diff;
    }
  }

  return (a._originalIndex ?? 0) - (b._originalIndex ?? 0);
}

const CABIN_CLASS_FILTERS = [
  { key: "Economy", label: "Economy" },
  { key: "Premium Economy", label: "Premium Economy" },
  { key: "Business", label: "Business" },
  { key: "Premium Business", label: "Premium Business" },
  { key: "First Class", label: "First Class" },
];

const TRAVEL_CLASS_ORDER = [
  "All cabins",
  "Economy",
  "Premium Economy",
  "Business",
  "Premium Business",
  "First Class",
];

const AIRLINE_LOGOS = {
  "air india": airIndia,
  "air india express": airIndiaExpress,
  "ai express": airIndiaExpress,
  indigo,
  spicejet: spiceJet,
  "akasa air": akasaAir,
  emirates,
  "qatar airways": qatarAirways,
};

function readValue(params, state, key) {
  const queryValue = params.get(key);

  if (typeof queryValue === "string" && queryValue.trim()) {
    return queryValue.trim();
  }

  const stateValue = state?.[key];
  return typeof stateValue === "string" ? stateValue.trim() : "";
}

function parseDateInput(value) {
  const [year, month, day] = String(value || "")
    .split("-")
    .map((part) => Number(part));

  if (!year || !month || !day) {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), today.getDate());
  }

  return new Date(year, month - 1, day);
}

function addDays(date, offset) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + offset);
  return copy;
}

function formatDateInput(date) {
  const tzOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 10);
}

function formatLongDate(date) {
  return `${String(date.getDate()).padStart(2, "0")} ${MONTHS[date.getMonth()]
    } ${date.getFullYear()}, ${WEEKDAYS[date.getDay()]}`;
}

function formatCardDate(date) {
  return `${WEEKDAYS[date.getDay()]}, ${String(date.getDate()).padStart(
    2,
    "0"
  )} ${MONTHS[date.getMonth()]}`;
}

function formatFlightDate(date, fallback) {
  if (date instanceof Date && !isNaN(date.getTime())) {
    return `${String(date.getDate()).padStart(2, "0")} ${MONTHS[date.getMonth()]} ${String(date.getFullYear()).slice(-2)}`;
  }
  return formatFlightDateUtil(date, fallback);
}

function formatCurrency(value) {
  return `₹${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Math.round(Number(value) || 0))}`;
}

const KNOWN_AIRPORT_CODES = {
  hyderabad: "HYD", delhi: "DEL", "new delhi": "DEL", mumbai: "BOM", bombay: "BOM",
  bengaluru: "BLR", bangalore: "BLR", chennai: "MAA", madras: "MAA", kolkata: "CCU", calcutta: "CCU",
  vijayawada: "VGA", visakhapatnam: "VTZ", vizag: "VTZ", tirupati: "TIR", rajahmundry: "RJA",
  pune: "PNQ", ahmedabad: "AMD", jaipur: "JAI", goa: "GOI", "north goa": "GOX", mopa: "GOX", dabolim: "GOI",
  kochi: "COK", cochin: "COK", lucknow: "LKO", varanasi: "VNS", patna: "PAT", chandigarh: "IXC",
  srinagar: "SXR", guwahati: "GAU", bhubaneswar: "BBI", indore: "IDR",
  coimbatore: "CJB", amritsar: "ATQ", thiruvananthapuram: "TRV", trivandrum: "TRV", mangalore: "IXE",
  mangaluru: "IXE", madurai: "IXM", tiruchirappalli: "TRZ", trichy: "TRZ", nagpur: "NAG", surat: "STV",
  vadodara: "BDQ", bhopal: "BHO", ranchi: "IXR", raipur: "RPR", dehradun: "DED", jammu: "IXJ",
  bagdogra: "IXB", "port blair": "IXZ", agartala: "IXA", imphal: "IMF", dimapur: "DMU", dibrugarh: "DIB",
  silchar: "IXS", leh: "IXL", gaya: "GAY", aurangabad: "IXU", udaipur: "UDR", jodhpur: "JDH",
  jaisalmer: "JSA", hubli: "HBX", belgaum: "IXG", mysore: "MYQ", shillong: "SHL", gwalior: "GWL",
  jabalpur: "JLR", khajuraho: "HJR", kanpur: "KNU", prayagraj: "IXD", allahabad: "IXD", gorakhpur: "GOP",
  bareilly: "BEK", pantnagar: "PGH", shirdi: "SAG", ayodhya: "AYJ",
  calicut: "CCJ", kozhikode: "CCJ", kannur: "CNN",
  dubai: "DXB", "abu dhabi": "AUH", sharjah: "SHJ", doha: "DOH", singapore: "SIN",
  bangkok: "BKK", "kuala lumpur": "KUL", london: "LHR", heathrow: "LHR", gatwick: "LGW"
};

function cityCode(name, fallback) {
  if (!name) return fallback || "";
  const cleanInput = String(name).trim().toLowerCase();

  const bracketMatch = cleanInput.match(/\(([^)]+)\)/);
  if (bracketMatch && bracketMatch[1].trim().length === 3) {
    return bracketMatch[1].trim().toUpperCase();
  }

  if (cleanInput.length === 3) {
    return cleanInput.toUpperCase();
  }

  if (KNOWN_AIRPORT_CODES[cleanInput]) {
    return KNOWN_AIRPORT_CODES[cleanInput];
  }

  for (const [key, code] of Object.entries(KNOWN_AIRPORT_CODES)) {
    if (cleanInput.includes(key)) {
      return code;
    }
  }

  return fallback || "";
}

function parseTimeValue(dateString) {
  if (!dateString) {
    return null;
  }

  if (dateString instanceof Date) {
    return Number.isNaN(dateString.getTime()) ? null : dateString;
  }

  const str = String(dateString).trim();
  if (!str) return null;

  const wcfMatch = str.match(/\/Date\((\d+)(?:[+-]\d+)?\)\//);
  if (wcfMatch) {
    return new Date(parseInt(wcfMatch[1], 10));
  }

  // 12-hour AM/PM format (e.g. "06:30 PM", "6:30am", "12:00 AM")
  const ampmMatch = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (ampmMatch) {
    let hours = parseInt(ampmMatch[1], 10);
    const mins = parseInt(ampmMatch[2], 10);
    const isPm = ampmMatch[4].toUpperCase() === "PM";
    if (isPm && hours < 12) hours += 12;
    if (!isPm && hours === 12) hours = 0;
    const now = new Date();
    now.setHours(hours, mins, 0, 0);
    return now;
  }

  let normalizedStr = str;
  if (!str.includes("T") && str.includes(" ")) {
    normalizedStr = str.replace(" ", "T");
  }

  const date = new Date(normalizedStr);
  if (!Number.isNaN(date.getTime())) {
    return date;
  }

  const timeMatch = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (timeMatch) {
    const now = new Date();
    now.setHours(parseInt(timeMatch[1], 10), parseInt(timeMatch[2], 10), parseInt(timeMatch[3] || "0", 10), 0);
    return now;
  }

  return null;
}

function formatTime(date) {
  return formatFlightTime(date);
}

function durationLabel(totalMinutes) {
  if (!Number.isFinite(totalMinutes) || totalMinutes < 0) {
    return "--";
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

function getDurationInMinutes(flight) {
  if (!flight) return null;

  // 1. For connecting flights with multiple segments, calculate total journey duration
  // from first segment departure time to last segment arrival time (includes all layovers)
  const segs = Array.isArray(flight.segments) && flight.segments.length > 0
    ? flight.segments
    : (Array.isArray(flight.Segments) && flight.Segments.length > 0 ? flight.Segments : []);

  if (segs.length > 0) {
    const firstSeg = segs[0];
    const lastSeg = segs[segs.length - 1];

    const depStr = firstSeg?.DepTime || firstSeg?.departureTime || firstSeg?.departureTimeIst || firstSeg?.DepartureTime;
    const arrStr = lastSeg?.ArrTime || lastSeg?.arrivalTime || lastSeg?.arrivalTimeIst || lastSeg?.ArrivalTime;

    const depDate = parseTimeValue(depStr);
    const arrDate = parseTimeValue(arrStr);

    if (depDate && arrDate) {
      let diffMs = arrDate.getTime() - depDate.getTime();
      let diffMins = Math.round(diffMs / 60000);
      if (diffMins > 0) {
        return diffMins;
      }
      if (diffMins < 0) {
        diffMins += 24 * 60;
        if (diffMins > 0) return diffMins;
      }
    }

    // Sum segment durations and ground/layover times
    let segTotal = 0;
    segs.forEach((s) => {
      segTotal += Number(s.Duration || s.duration || s.durationMinutes || 0);
      segTotal += Number(s.GroundTime || s.groundTime || s.layoverMinutes || 0);
    });
    if (segTotal > 0) return segTotal;
  }

  // 2. Flight-level UTC timestamps
  const departureUtc = parseTimeValue(flight.departureTimeUtc);
  const arrivalUtc = parseTimeValue(flight.arrivalTimeUtc);
  if (departureUtc && arrivalUtc) {
    const minutes = Math.round((arrivalUtc.getTime() - departureUtc.getTime()) / 60000);
    if (minutes > 0) return minutes;
  }

  // 3. Flight-level IST timestamps
  const departureIst = parseTimeValue(flight.departureTimeIst || flight.departureTime || flight.DepTime);
  const arrivalIst = parseTimeValue(flight.arrivalTimeIst || flight.arrivalTime || flight.ArrTime);
  if (departureIst && arrivalIst) {
    let minutes = Math.round((arrivalIst.getTime() - departureIst.getTime()) / 60000);
    if (minutes < 0) minutes += 24 * 60;
    if (minutes > 0) return minutes;
  }

  // 4. API duration fields fallback
  if (Number.isFinite(Number(flight.durationMinutes)) && Number(flight.durationMinutes) > 0) {
    return Math.round(Number(flight.durationMinutes));
  }
  if (Number.isFinite(Number(flight.Duration)) && Number(flight.Duration) > 0) {
    return Math.round(Number(flight.Duration));
  }
  if (Number.isFinite(Number(flight.duration)) && Number(flight.duration) > 0) {
    return Math.round(Number(flight.duration));
  }

  return null;
}

function flightMatchesAirline(flight, airlineFilterName) {
  if (!flight || !airlineFilterName) return false;
  const target = String(airlineFilterName).trim().toLowerCase();

  const primaryName = String(flight.airlineName || flight.airline || "").trim().toLowerCase();
  const primaryCode = String(flight.airlineCode || flight.AirlineCode || "").trim().toLowerCase();

  if (primaryName === target || primaryName.includes(target) || target.includes(primaryName)) {
    return true;
  }

  const codeMap = {
    "6e": "indigo",
    "ai": "air india",
    "ix": "air india express",
    "qp": "akasa air",
    "sg": "spicejet",
    "ek": "emirates",
    "qr": "qatar airways",
    "uk": "vistara",
    "g8": "go first",
  };
  if (primaryCode && codeMap[primaryCode] && target.includes(codeMap[primaryCode])) {
    return true;
  }

  const segs = Array.isArray(flight.segments) && flight.segments.length > 0
    ? flight.segments
    : (Array.isArray(flight.Segments) && flight.Segments.length > 0 ? flight.Segments : []);

  for (const seg of segs) {
    const sName = String(seg.Airline?.AirlineName || seg.airlineName || seg.AirlineName || "").trim().toLowerCase();
    const sCode = String(seg.Airline?.AirlineCode || seg.airlineCode || seg.AirlineCode || "").trim().toLowerCase();
    if (sName && (sName === target || sName.includes(target) || target.includes(sName))) {
      return true;
    }
    if (sCode && codeMap[sCode] && target.includes(codeMap[sCode])) {
      return true;
    }
  }

  return false;
}

function normalizeClassOptions(flight) {
  const fromApi = Array.isArray(flight.classOptions)
    ? flight.classOptions
      .map((option) => ({
        travelClass: String(option?.travelClass || "").trim(),
        priceInr: Number(option?.priceInr ?? 0),
        availableSeats: parseValidSeatCount(option?.availableSeats),
        totalSeats: parseValidSeatCount(option?.totalSeats),
      }))
      .filter((option) => option.travelClass)
    : [];

  if (fromApi.length > 0) {
    return fromApi.sort((a, b) => {
      const indexA = TRAVEL_CLASS_ORDER.indexOf(a.travelClass);
      const indexB = TRAVEL_CLASS_ORDER.indexOf(b.travelClass);
      return (indexA === -1 ? 99 : indexA) - (indexB === -1 ? 99 : indexB);
    });
  }

  if (flight.selectedTravelClass) {
    return [
      {
        travelClass: flight.selectedTravelClass,
        priceInr: Number(flight.selectedTravelClassPriceInr ?? 0),
        availableSeats: parseValidSeatCount(flight.selectedTravelClassAvailableSeats),
        totalSeats: parseValidSeatCount(flight.selectedTravelClassTotalSeats),
      },
    ];
  }

  return [];
}

function resolveAirlineLogo(airlineName) {
  const normalized = String(airlineName || "").trim().toLowerCase();

  if (AIRLINE_LOGOS[normalized]) {
    return AIRLINE_LOGOS[normalized];
  }

  if (normalized.includes("air india express")) {
    return airIndiaExpress;
  }

  if (normalized.includes("air india")) {
    return airIndia;
  }

  if (normalized.includes("indigo")) {
    return indigo;
  }

  if (normalized.includes("spice")) {
    return spiceJet;
  }

  if (normalized.includes("akasa")) {
    return akasaAir;
  }

  if (normalized.includes("emirates")) {
    return emirates;
  }

  if (normalized.includes("qatar")) {
    return qatarAirways;
  }

  return null;
}

const AIRPORT_DIRECTORY = {
  HYD: { city: "Hyderabad", name: "Rajiv Gandhi International Airport" },
  DEL: { city: "Delhi", name: "Indira Gandhi International Airport" },
  BOM: { city: "Mumbai", name: "Chhatrapati Shivaji Maharaj International Airport" },
  BLR: { city: "Bengaluru", name: "Kempegowda International Airport" },
  MAA: { city: "Chennai", name: "Chennai International Airport" },
  CCU: { city: "Kolkata", name: "Netaji Subhash Chandra Bose International Airport" },
  GOI: { city: "Goa", name: "Dabolim Airport" },
  GOX: { city: "North Goa", name: "Manohar International Airport" },
  PNQ: { city: "Pune", name: "Pune Airport" },
  AMD: { city: "Ahmedabad", name: "Sardar Vallabhbhai Patel International Airport" },
  COK: { city: "Kochi", name: "Cochin International Airport" },
  JAI: { city: "Jaipur", name: "Jaipur International Airport" },
  LKO: { city: "Lucknow", name: "Chaudhary Charan Singh International Airport" },
  IXC: { city: "Chandigarh", name: "Shaheed Bhagat Singh International Airport" },
  GAU: { city: "Guwahati", name: "Lokpriya Gopinath Bordoloi International Airport" },
  VNS: { city: "Varanasi", name: "Lal Bahadur Shastri International Airport" },
  PAT: { city: "Patna", name: "Jay Prakash Narayan Airport" },
  BBI: { city: "Bhubaneswar", name: "Biju Patnaik International Airport" },
  VTZ: { city: "Visakhapatnam", name: "Visakhapatnam International Airport" },
  VGA: { city: "Vijayawada", name: "Vijayawada International Airport" },
  TRV: { city: "Thiruvananthapuram", name: "Trivandrum International Airport" },
  SXR: { city: "Srinagar", name: "Sheikh ul-Alam International Airport" },
  IXR: { city: "Ranchi", name: "Birsa Munda Airport" },
  RPR: { city: "Raipur", name: "Swami Vivekananda Airport" },
  IDR: { city: "Indore", name: "Devi Ahilya Bai Holkar Airport" },
  BHO: { city: "Bhopal", name: "Raja Bhoj Airport" },
  NAG: { city: "Nagpur", name: "Dr. Babasaheb Ambedkar International Airport" },
  STV: { city: "Surat", name: "Surat Airport" },
  BDQ: { city: "Vadodara", name: "Vadodara Airport" },
  CJB: { city: "Coimbatore", name: "Coimbatore International Airport" },
  ATQ: { city: "Amritsar", name: "Sri Guru Ram Dass Jee International Airport" },
  IXE: { city: "Mangaluru", name: "Mangalore International Airport" },
  IXM: { city: "Madurai", name: "Madurai Airport" },
  TRZ: { city: "Tiruchirappalli", name: "Tiruchirappalli International Airport" },
  DED: { city: "Dehradun", name: "Jolly Grant Airport" },
  IXJ: { city: "Jammu", name: "Jammu Airport" },
  IXB: { city: "Bagdogra", name: "Bagdogra International Airport" },
  IXZ: { city: "Port Blair", name: "Veer Savarkar International Airport" },
  TIR: { city: "Tirupati", name: "Tirupati Airport" },
  RJA: { city: "Rajahmundry", name: "Rajahmundry Airport" },
  DXB: { city: "Dubai", name: "Dubai International Airport" },
  AUH: { city: "Abu Dhabi", name: "Zayed International Airport" },
  SHJ: { city: "Sharjah", name: "Sharjah International Airport" },
  DOH: { city: "Doha", name: "Hamad International Airport" },
  SIN: { city: "Singapore", name: "Singapore Changi Airport" },
  BKK: { city: "Bangkok", name: "Suvarnabhumi Airport" },
  KUL: { city: "Kuala Lumpur", name: "Kuala Lumpur International Airport" },
  LHR: { city: "London", name: "Heathrow Airport" },
};

function formatTimeParts(timeStr) {
  const formatted = formatFlightTime(timeStr);
  const parts = formatted.split(" ");
  return { time: parts[0] || "--:--", ampm: parts[1] || "" };
}

function formatSegmentDate(timeStr, fallbackDate) {
  const d = parseTimeValue(timeStr) || (fallbackDate ? parseTimeValue(fallbackDate) : null);
  if (d && !isNaN(d.getTime())) {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${days[d.getDay()]}, ${String(d.getDate()).padStart(2, "0")} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }
  return fallbackDate || "";
}

function getDisplaySegmentsForFlight(flight, quoteData, tripType, twoWayActiveTab) {
  const quoteResults = quoteData?.results || quoteData?.Results;
  const quoteSegments = quoteResults?.Segments || quoteResults?.segments;

  let rawSegs = null;

  if (Array.isArray(quoteSegments) && quoteSegments.length > 0) {
    if (Array.isArray(quoteSegments[0])) {
      if (tripType === "twoway" && twoWayActiveTab === "return" && quoteSegments.length > 1) {
        rawSegs = quoteSegments[1];
      } else {
        rawSegs = quoteSegments[0];
      }
    } else {
      rawSegs = quoteSegments;
    }
  }

  // Fallback to flight-level segments from search if quote is not loaded yet
  if (!rawSegs || rawSegs.length === 0) {
    if (Array.isArray(flight?.fullMultiSectorSegments) && flight.fullMultiSectorSegments.length > 0) {
      rawSegs = flight.fullMultiSectorSegments;
    } else if (Array.isArray(flight?.segments) && flight.segments.length > 0) {
      rawSegs = Array.isArray(flight.segments[0]) ? flight.segments[0] : flight.segments;
    } else if (Array.isArray(flight?.Segments) && flight.Segments.length > 0) {
      rawSegs = Array.isArray(flight.Segments[0]) ? flight.Segments[0] : flight.Segments;
    }
  }

  if (!rawSegs || !Array.isArray(rawSegs) || rawSegs.length === 0) {
    rawSegs = [flight];
  }

  const fareSegs = quoteResults?.FareDataMultiple?.[0]?.FareSegments || flight?.fareOptions?.[0]?.fareSegments || [];

  return rawSegs.filter(Boolean).map((s, idx) => {
    const matchingFareSeg = fareSegs[idx] || fareSegs[0] || {};
    const originAirportCode = s.Origin?.AirportCode || s.Origin?.Airport?.AirportCode || s.FromAirportCode || s.fromAirportCode || s.sourceCode || flight.sourceCode || "";
    const origDir = AIRPORT_DIRECTORY[String(originAirportCode).toUpperCase()] || {};
    const originCity = s.Origin?.CityName || s.Origin?.Airport?.CityName || s.FromCity || s.fromCity || origDir.city || originAirportCode;
    const originAirportName = s.Origin?.AirportName || s.Origin?.Airport?.AirportName || s.FromAirportName || s.fromAirportName || origDir.name || `${originCity} Airport`;
    const originTerminal = s.Origin?.Terminal || s.Origin?.Airport?.Terminal || s.FromTerminal || s.fromTerminal || "";
    const depTime = s.DepTime || s.DepartureTime || s.depTime || s.departureTime || flight.departureTime || "";

    const destAirportCode = s.Destination?.AirportCode || s.Destination?.Airport?.AirportCode || s.ToAirportCode || s.toAirportCode || s.destinationCode || flight.destinationCode || "";
    const destDir = AIRPORT_DIRECTORY[String(destAirportCode).toUpperCase()] || {};
    const destCity = s.Destination?.CityName || s.Destination?.Airport?.CityName || s.ToCity || s.toCity || destDir.city || destAirportCode;
    const destAirportName = s.Destination?.AirportName || s.Destination?.Airport?.AirportName || s.ToAirportName || s.toAirportName || destDir.name || `${destCity} Airport`;
    const destTerminal = s.Destination?.Terminal || s.Destination?.Airport?.Terminal || s.ToTerminal || s.toTerminal || "";
    const arrTime = s.ArrTime || s.ArrivalTime || s.arrTime || s.arrivalTime || flight.arrivalTime || "";

    const airlineName = s.Airline?.AirlineName || s.airlineName || s.AirlineName || s.airline || flight.airlineName || flight.airline || "";
    const airlineCode = s.Airline?.AirlineCode || s.airlineCode || s.AirlineCode || flight.airlineCode || "";
    const flightNumber = s.Airline?.FlightNumber || s.flightNumber || s.FlightNumber || flight.flightNumber || "";
    const craft = s.Craft || s.equipment || s.Equipment || "";

    const durationVal = s.Duration || s.duration || s.durationMinutes || s.DurationMinutes;
    let durationText = "";
    if (typeof durationVal === "number" && durationVal > 0) {
      const dh = Math.floor(durationVal / 60);
      const dm = durationVal % 60;
      durationText = `${dh}h ${String(dm).padStart(2, "0")}m`;
    } else if (typeof durationVal === "string") {
      durationText = durationVal;
    } else if (depTime && arrTime) {
      try {
        const arrD = parseTimeValue(arrTime);
        const depD = parseTimeValue(depTime);
        if (arrD && depD) {
          let diffMs = arrD.getTime() - depD.getTime();
          if (diffMs > 0) {
            const totalM = Math.floor(diffMs / 60000);
            const dh = Math.floor(totalM / 60);
            const dm = totalM % 60;
            durationText = `${dh}h ${String(dm).padStart(2, "0")}m`;
          }
        }
      } catch (e) { }
    }
    if (!durationText) durationText = flight.duration || "--";

    const checkinBaggage = s.Baggage || matchingFareSeg.Baggage || (flight.checkedBagsWeight ? `${flight.checkedBagsWeight} ${flight.checkedBagsUnit || "KG"}` : "15 KG");
    const cabinBaggage = s.CabinBaggage || matchingFareSeg.CabinBaggage || (flight.cabinBagsWeight ? `${flight.cabinBagsWeight} ${flight.cabinBagsUnit || "KG"}` : "7 KG");
    const cabinClass = s.CabinClassName || matchingFareSeg.CabinClassName || s.CabinClass || flight.className || flight.cabinClass || "Economy";
    const fareClass = s.Airline?.FareClass || s.FareClass || matchingFareSeg.Class || "";
    const rawSeats = s.NoOfSeatAvailable ?? s.noOfSeatAvailable ?? matchingFareSeg.NoOfSeatAvailable ?? matchingFareSeg.noOfSeatAvailable;
    const availableSeats = parseValidSeatCount(rawSeats);

    let layover = "";
    let terminalChange = "";

    if (idx < rawSegs.length - 1 && arrTime && rawSegs[idx + 1]) {
      const nextSeg = rawSegs[idx + 1];
      const nextDep = nextSeg.DepTime || nextSeg.DepartureTime || nextSeg.depTime || nextSeg.departureTime;
      const nextOriginTerminal = nextSeg.Origin?.Terminal || nextSeg.Origin?.Airport?.Terminal || nextSeg.FromTerminal || nextSeg.fromTerminal || "";
      terminalChange = formatTerminalChange(destTerminal, nextOriginTerminal);

      if (s.GroundTime) {
        const gt = Number(s.GroundTime);
        if (gt > 0) {
          const lh = Math.floor(gt / 60);
          const lm = gt % 60;
          layover = `${lh}h ${String(lm).padStart(2, "0")}m`;
        }
      }

      if (!layover && nextDep && arrTime) {
        try {
          const arrD = parseTimeValue(arrTime);
          const nextD = parseTimeValue(nextDep);
          if (arrD && nextD) {
            let diffMs = nextD.getTime() - arrD.getTime();
            if (diffMs < 0) diffMs += 24 * 60 * 60 * 1000;
            if (diffMs > 0) {
              const totalM = Math.floor(diffMs / 60000);
              const lh = Math.floor(totalM / 60);
              const lm = totalM % 60;
              layover = `${lh}h ${String(lm).padStart(2, "0")}m`;
            }
          }
        } catch (e) { }
      }
    }

    return {
      airlineName,
      airlineCode,
      flightNumber,
      craft,
      originCode: originAirportCode,
      originCity,
      originAirportName,
      originTerminal,
      depTime,
      destCode: destAirportCode,
      destCity,
      destAirportName,
      destTerminal,
      arrTime,
      durationText,
      checkinBaggage,
      cabinBaggage,
      cabinClass,
      fareClass,
      availableSeats,
      layover,
      terminalChange,
    };
  });
}

function formatBaggageValue(val, fallback = "") {
  if (!val && val !== 0) return fallback;
  const str = String(val).trim();
  if (!str || /^(n\/?a|null|undefined)$/i.test(str)) return fallback;
  if (/^\d+$/.test(str)) {
    return `${str} KG`;
  }
  if (/^\d+\s*kg$/i.test(str)) {
    const num = str.match(/\d+/)[0];
    return `${num} KG`;
  }
  return str;
}

function resolveFlightSummaryMetadata(flight, quoteData, tripType, twoWayActiveTab) {
  if (!flight) {
    return {
      checkinBaggage: "15 KG",
      cabinBaggage: "7 KG",
      cabinClass: "Economy",
      availableSeats: "Seats availability not provided",
      hasValidSeats: false,
    };
  }

  const segments = getDisplaySegmentsForFlight(flight, quoteData, tripType, twoWayActiveTab);

  // 1. Check-in Baggage
  const checkinValues = segments
    .map((s) => s.checkinBaggage || s.Baggage || (s.Origin && s.Baggage))
    .map((b) => formatBaggageValue(b, ""))
    .filter(Boolean);

  let checkinBaggage = "";
  if (checkinValues.length > 0) {
    const uniqueCheckin = Array.from(new Set(checkinValues));
    if (uniqueCheckin.length === 1) {
      checkinBaggage = uniqueCheckin[0];
    } else {
      checkinBaggage = uniqueCheckin.join(" / ");
    }
  } else if (flight.checkedBagsWeight) {
    checkinBaggage = formatBaggageValue(`${flight.checkedBagsWeight} ${flight.checkedBagsUnit || "KG"}`, "");
  } else if (flight.fareOptions?.[0]?.fareSegments?.[0]?.Baggage) {
    checkinBaggage = formatBaggageValue(flight.fareOptions[0].fareSegments[0].Baggage, "");
  }

  if (!checkinBaggage) {
    checkinBaggage = "15 KG";
  }

  // 2. Cabin Baggage
  const cabinValues = segments
    .map((s) => s.cabinBaggage || s.CabinBaggage)
    .map((b) => formatBaggageValue(b, ""))
    .filter(Boolean);

  let cabinBaggage = "";
  if (cabinValues.length > 0) {
    const uniqueCabin = Array.from(new Set(cabinValues));
    if (uniqueCabin.length === 1) {
      cabinBaggage = uniqueCabin[0];
    } else {
      cabinBaggage = uniqueCabin.join(" / ");
    }
  } else if (flight.cabinBagsWeight) {
    cabinBaggage = formatBaggageValue(`${flight.cabinBagsWeight} ${flight.cabinBagsUnit || "KG"}`, "");
  } else if (flight.fareOptions?.[0]?.fareSegments?.[0]?.CabinBaggage) {
    cabinBaggage = formatBaggageValue(flight.fareOptions[0].fareSegments[0].CabinBaggage, "");
  }

  if (!cabinBaggage) {
    cabinBaggage = "7 KG";
  }

  // 3. Cabin Class
  const classValues = segments
    .map((s) => s.cabinClass || s.CabinClassName || s.CabinClass)
    .filter((c) => c && String(c).trim() && !/^(n\/?a|null|undefined)$/i.test(String(c).trim()))
    .map((c) => String(c).trim());

  let cabinClass = "";
  if (classValues.length > 0) {
    const uniqueClass = Array.from(new Set(classValues));
    cabinClass = uniqueClass.join(" / ");
  } else {
    cabinClass = flight.bookingClass || flight.className || flight.cabinClass || "Economy";
  }

  // 4. Seats Left
  // Seat availability must only be displayed when a valid positive numeric value is provided by the API.
  // Never convert empty string "", null, undefined, 0, or invalid value to 1 or any fallback count.
  // Never calculate seat availability from number of passengers.
  // When FareQuote response is present, do not assume earlier search seat count is still valid.
  let seatsCount = null;

  if (segments && segments.length > 0) {
    // Check if every flight segment in this itinerary has a confirmed valid positive seat count
    const allSegmentsHaveSeats = segments.every((s) => {
      const segSeat = parseValidSeatCount(s.availableSeats ?? s.NoOfSeatAvailable ?? s.noOfSeatAvailable);
      return segSeat != null && segSeat > 0;
    });

    if (allSegmentsHaveSeats) {
      const seatNums = segments.map((s) => parseValidSeatCount(s.availableSeats ?? s.NoOfSeatAvailable ?? s.noOfSeatAvailable));
      seatsCount = Math.min(...seatNums);
    }
  }

  const hasValidSeats = seatsCount != null && seatsCount > 0;
  const availableSeats = hasValidSeats ? String(seatsCount) : "Seats availability not provided";

  return {
    checkinBaggage,
    cabinBaggage,
    cabinClass,
    availableSeats,
    hasValidSeats,
  };
}

function extractFareBreakdownForDisplay(flight, quoteData) {
  const quoteResults = quoteData?.results || quoteData?.Results;
  const quoteFare = quoteResults?.Fare || quoteData?.fare;

  const baseFare = Number(quoteResults?.DisplayBaseFare ?? quoteFare?.BaseFare ?? flight.baseFarePrice ?? flight.fare ?? 0);
  const tax = Number(quoteResults?.DisplayTax ?? quoteFare?.Tax ?? flight.taxPrice ?? 0);
  const yqTax = Number(quoteFare?.YQTax ?? 0);
  const otherCharges = Number(quoteFare?.OtherCharges ?? 0);
  const publishedFare = Number(quoteResults?.B2CPublishedFare ?? quoteFare?.PublishedFare ?? flight.publishedFare ?? flight.fare ?? 0);
  const offeredFare = Number(quoteResults?.B2CFinalFare ?? quoteFare?.OfferedFare ?? flight.fare ?? 0);

  const rawBreakdown = Array.isArray(quoteResults?.FareBreakdown) ? quoteResults.FareBreakdown : [];
  const passengerBreakdown = rawBreakdown.map((item) => {
    const typeCode = Number(item.PassengerType || 1);
    const label = typeCode === 1 ? "Adult" : typeCode === 2 ? "Child" : "Infant";
    return {
      type: label,
      count: Number(item.PassengerCount || 1),
      baseFare: Number(item.BaseFare || 0),
      tax: Number(item.Tax || 0),
      yqTax: Number(item.YQTax || 0),
      otherCharges: Number(item.OtherCharges || 0),
      total: Number(item.BaseFare || 0) + Number(item.Tax || 0) + Number(item.OtherCharges || 0),
    };
  });

  const isPriceChanged = Boolean(quoteResults?.IsPriceChanged);
  const oldPrice = Number(quoteResults?.OldPrice || quoteResults?.OldPublishedPrice || 0);
  const newPrice = Number(quoteResults?.NewPrice || quoteResults?.B2CFinalFare || offeredFare);

  return {
    baseFare,
    tax,
    yqTax,
    otherCharges,
    publishedFare,
    offeredFare,
    passengerBreakdown,
    isPriceChanged,
    oldPrice,
    newPrice,
  };
}

function hourInWindow(hour, window) {
  if (window.min < window.max) {
    return hour >= window.min && hour < window.max;
  }

  return hour >= window.min || hour < window.max;
}

function getTravellerCounts(summary) {
  const adultsMatch = summary.match(/(\d+)\s*Adult/i);
  const childrenMatch = summary.match(/(\d+)\s*Child/i);
  const infantsMatch = summary.match(/(\d+)\s*Infant/i);

  return {
    adults: adultsMatch ? Number(adultsMatch[1]) : 1,
    children: childrenMatch ? Number(childrenMatch[1]) : 0,
    infants: infantsMatch ? Number(infantsMatch[1]) : 0,
  };
}

function getTimeDisplay(hour) {
  return `${String(hour).padStart(2, "0")}:00`;
}

function getMinutesSinceMidnight(date) {
  return date instanceof Date && !Number.isNaN(date.getTime())
    ? date.getHours() * 60 + date.getMinutes()
    : null;
}

function formatTimeRange(minutes) {
  if (!Number.isFinite(minutes)) return "--:--";
  const normalized = Math.max(0, Math.min(1439, Math.round(minutes)));
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

function getAirportName(code, city) {
  const c = String(code || "").toUpperCase().trim();
  return city || c;
}

function getClassBadgeTone(travelClass) {
  const str = String(travelClass || "");
  if (str.includes("First")) {
    return "elite";
  }

  if (str.includes("Business")) {
    return "premium";
  }

  return "economy";
}

function normalizeTripType(value) {
  const norm = String(value || "").toLowerCase().replace(/[-_\s]/g, "");
  if (norm === "twoway" || norm === "roundtrip" || norm === "round" || norm === "2") {
    return "twoway";
  }
  if (norm === "multicity" || norm === "multi" || norm === "3") {
    return "multicity";
  }

  return "oneway";
}

function normalizeTravellerSummary(value) {
  const text = String(value || "").trim();
  return text || "1 Adult";
}

function getWeekday(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { weekday: "long" });
}

function getFlightFareBreakdown(flight) {
  if (!flight) return { baseFare: 0, tax: 0, publishedFare: 0 };
  const total = Number(flight.fare || flight.price || 0);
  const rawBase = Number(flight.Fare?.BaseFare || flight.FareBreakdown?.BaseFare || flight.baseFarePrice || 0);
  const rawTax = Number(flight.Fare?.Tax || flight.FareBreakdown?.Tax || flight.taxPrice || 0);

  let baseFare = rawBase > 0 && rawBase < total ? rawBase : Math.round(total * 0.7);
  let tax = rawTax > 0 ? rawTax : Math.max(0, total - baseFare);
  if (baseFare + tax !== total && total > 0) {
    tax = Math.max(0, total - baseFare);
  }

  const publishedFare = Number(flight.Fare?.PublishedFare || flight.publishedFare || flight.b2cPublishedFare || total);

  return {
    baseFare,
    tax,
    publishedFare,
  };
}

export default function FlightSearchResults() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const state = location.state || {};

  // Extract source and destination from URL query params once with /\(([A-Z]{3})\)/
  const { fromCode, toCode, fromCity, toCity, hasMissingCode } = useMemo(() => {
    const sParam = params.get("source") || params.get("from") || "";
    const dParam = params.get("destination") || params.get("to") || "";

    const fromMatch = sParam.match(/\(([A-Z]{3})\)/i);
    const toMatch = dParam.match(/\(([A-Z]{3})\)/i);

    const fc = fromMatch
      ? fromMatch[1].toUpperCase()
      : (/^[A-Z]{3}$/i.test(sParam.trim())
        ? sParam.trim().toUpperCase()
        : (params.get("fromCode") || params.get("sourceCode") || cityCode(sParam, "")));

    const tc = toMatch
      ? toMatch[1].toUpperCase()
      : (/^[A-Z]{3}$/i.test(dParam.trim())
        ? dParam.trim().toUpperCase()
        : (params.get("toCode") || params.get("destCode") || cityCode(dParam, "")));

    const fCity = sParam.includes("(")
      ? sParam.replace(/\s*\([A-Za-z]{3}\).*/, "").trim()
      : (sParam.trim() && sParam.trim().length !== 3 ? sParam.trim() : (lookupAirport(fc)?.city || fc));

    const tCity = dParam.includes("(")
      ? dParam.replace(/\s*\([A-Za-z]{3}\).*/, "").trim()
      : (dParam.trim() && dParam.trim().length !== 3 ? dParam.trim() : (lookupAirport(tc)?.city || tc));

    return {
      fromCode: fc,
      toCode: tc,
      fromCity: fCity,
      toCity: tCity,
      hasMissingCode: !fc || !tc,
    };
  }, [location.search]);

  const [activeDatePicker, setActiveDatePicker] = useState(null);

  const initialSourceName = readValue(params, state, "source");
  const initialDestinationName = readValue(params, state, "destination");
  const initialTripType =
    normalizeTripType(readValue(params, state, "tripType")) || "oneway";
  const initialCabinClass =
    readValue(params, state, "cabinClass") || "All cabins";
  const initialTravellerText = normalizeTravellerSummary(
    readValue(params, state, "travellers") || "1 Adult"
  );
  const initialOnwardDateInput = toYyyyMmDd(
    readValue(params, state, "departureDate") ||
    new Date().toISOString().slice(0, 10)
  );
  const initialReturnDateInput = toYyyyMmDd(
    readValue(params, state, "returnDate") ||
    new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10)
  );

  const [sourceName, setSourceName] = useState(initialSourceName);
  const [destinationName, setDestinationName] = useState(initialDestinationName);
  const [tripType, setTripType] = useState(initialTripType);
  const [cabinClass, setCabinClass] = useState(initialCabinClass);
  const [travellerText, setTravellerText] = useState(initialTravellerText);
  const [isModifySearchOpen, setIsModifySearchOpen] = useState(false);
  const [modifyForm, setModifyForm] = useState({
    source: initialSourceName,
    destination: initialDestinationName,
    departureDate: initialOnwardDateInput,
    returnDate: initialReturnDateInput,
    tripType: initialTripType,
    travellers: initialTravellerText,
    cabinClass: initialCabinClass,
  });

  const [showTravellersDropdown, setShowTravellersDropdown] = useState(false);
  const [activeFareTooltipFlightId, setActiveFareTooltipFlightId] = useState(null);
  const travellersRef = useRef(null);

  useEffect(() => {
    if (!activeFareTooltipFlightId) return;
    const handleDocClick = () => setActiveFareTooltipFlightId(null);
    document.addEventListener("click", handleDocClick);
    return () => document.removeEventListener("click", handleDocClick);
  }, [activeFareTooltipFlightId]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (travellersRef.current && !travellersRef.current.contains(e.target)) {
        setShowTravellersDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const currentTravellerCounts = useMemo(() => {
    return getTravellerCounts(modifyForm.travellers || "1 Adult");
  }, [modifyForm.travellers]);

  const updateTravellerCount = (type, delta) => {
    const counts = { ...currentTravellerCounts };
    if (type === "adults") {
      counts.adults = Math.max(1, counts.adults + delta);
    } else if (type === "children") {
      counts.children = Math.max(0, counts.children + delta);
    } else if (type === "infants") {
      counts.infants = Math.max(0, Math.min(counts.adults, counts.infants + delta));
    }
    const parts = [];
    parts.push(`${counts.adults} Adult${counts.adults > 1 ? 's' : ''}`);
    if (counts.children > 0) parts.push(`${counts.children} Child${counts.children > 1 ? 'ren' : ''}`);
    if (counts.infants > 0) parts.push(`${counts.infants} Infant${counts.infants > 1 ? 's' : ''}`);
    setModifyForm((prev) => ({ ...prev, travellers: parts.join(", ") }));
  };

  const [selectedDate, setSelectedDate] = useState(() =>
    parseDateInput(initialOnwardDateInput)
  );
  const [selectedReturnDate, setSelectedReturnDate] = useState(() =>
    parseDateInput(initialReturnDateInput)
  );
  const [searchVersion, setSearchVersion] = useState(0);
  const [apiFlights, setApiFlights] = useState([]);
  const [returnFlights, setReturnFlights] = useState([]);
  const [selectedOnwardFlightId, setSelectedOnwardFlightId] = useState(null);
  const [selectedReturnFlightId, setSelectedReturnFlightId] = useState(null);
  const [twoWayActiveTab, setTwoWayActiveTab] = useState("onward"); // "onward" | "return"

  // useRef to synchronously hold the latest selected flights — avoids React's async
  // state-batching bug where setSelectedReturnFlightId() + handleStartBookingJourney()
  // would read stale state for the return flight id.
  const latestSelectedOnwardFlightRef = useRef(null);
  const latestSelectedReturnFlightRef = useRef(null);

  // Multicity state
  const [multiCityActiveTab, setMultiCityActiveTab] = useState(0);
  const [selectedMultiCityFlightIds, setSelectedMultiCityFlightIds] = useState({});

  const [isLoadingFlights, setIsLoadingFlights] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  const [selectedClassByFlight, setSelectedClassByFlight] = useState({});
  const [selectedFareTypeByFlight, setSelectedFareTypeByFlight] = useState({});
  const [selectedFareOptionIndexByFlight, setSelectedFareOptionIndexByFlight] = useState({});
  const latestFareOptionIndexRef = useRef({});

  const handleSelectFareOption = (flightId, idx) => {
    latestFareOptionIndexRef.current[flightId] = idx;
    setSelectedFareOptionIndexByFlight(prev => ({ ...prev, [flightId]: idx }));
  };
  const [activeFareSelectionModal, setActiveFareSelectionModal] = useState({ isOpen: false, flight: null });
  const [selectedFareType, setSelectedFareType] = useState("saver");

  const [isFareCalendarOpen, setIsFareCalendarOpen] = useState(false);


  const getFareMultiplier = (type) => {
    return 1.0;
  };

  const sourceCode = cityCode(sourceName, "");
  const destinationCode = cityCode(destinationName, "");

  const parsedMultiCityLegs = useMemo(() => {
    if (tripType !== "multicity") return [];
    let initialLegsParam = state.legs || params.get("legs");
    if (!initialLegsParam && typeof window !== "undefined") {
      try { initialLegsParam = sessionStorage.getItem("multiCityLegs"); } catch (e) { }
    }
    if (typeof initialLegsParam === "string") {
      try {
        const decoded = decodeURIComponent(initialLegsParam);
        const parsed = JSON.parse(decoded);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        try {
          const parsed = JSON.parse(initialLegsParam);
          if (Array.isArray(parsed)) return parsed;
        } catch (e2) { }
      }
    } else if (Array.isArray(initialLegsParam)) {
      return initialLegsParam;
    }
    return [];
  }, [tripType, state.legs, location.search]);

  useEffect(() => {
    if (tripType === "multicity" && parsedMultiCityLegs.length > 0) {
      const activeLeg = parsedMultiCityLegs[multiCityActiveTab] || parsedMultiCityLegs[0];
      if (activeLeg) {
        setModifyForm((prev) => ({
          ...prev,
          source: activeLeg.from || activeLeg.source || prev.source,
          destination: activeLeg.to || activeLeg.destination || prev.destination,
          departureDate: activeLeg.date || activeLeg.departureDate || prev.departureDate,
          tripType: "multicity",
        }));
      }
    }
  }, [tripType, multiCityActiveTab, parsedMultiCityLegs]);

  let displaySourceName = sourceName;
  let displayDestinationName = destinationName;
  let displaySourceCode = sourceCode;
  let displayDestinationCode = destinationCode;

  if (tripType === "multicity") {
    if (parsedMultiCityLegs.length > 0) {
      const activeLegInfo = parsedMultiCityLegs[multiCityActiveTab] || parsedMultiCityLegs[0];
      const sRaw = activeLegInfo.from || activeLegInfo.fromCity || activeLegInfo.source || sourceName;
      const dRaw = activeLegInfo.to || activeLegInfo.toCity || activeLegInfo.destination || destinationName;
      displaySourceName = sRaw;
      displayDestinationName = dRaw;
      displaySourceCode = cityCode(sRaw, "");
      displayDestinationCode = cityCode(dRaw, "");
    }
    if (apiFlights && apiFlights[multiCityActiveTab] && apiFlights[multiCityActiveTab].length > 0) {
      const firstApiLeg = apiFlights[multiCityActiveTab][0];
      displaySourceCode = firstApiLeg.sourceCode || displaySourceCode;
      displayDestinationCode = firstApiLeg.destinationCode || displayDestinationCode;
      displaySourceName = firstApiLeg.sourceName || firstApiLeg.fromCity || displaySourceName;
      displayDestinationName = firstApiLeg.destinationName || firstApiLeg.toCity || displayDestinationName;
    }
  }

  const normalizedOnwardList = useMemo(() => {
    return apiFlights.map((flight) => {
      const classOptions = normalizeClassOptions(flight);
      if (!flight.traceId || !flight.resultIndex || !flight.srdvType || !flight.srdvIndex || classOptions.length === 0) return null;
      const isAllClass = Boolean(cabinClass && cabinClass.toLowerCase().includes("all"));
      const selectedClass =
        selectedClassByFlight[flight.id] ||
        flight.selectedTravelClass ||
        classOptions[0]?.travelClass ||
        (isAllClass ? "Economy" : cabinClass);

      const resolvedClassOptions = classOptions;
      const selectedClassOption = resolvedClassOptions.find((o) => o.travelClass === selectedClass) || resolvedClassOptions[0];
      const departureIst = parseTimeValue(flight.departureTimeIst);

      const baseFarePrice = Number(selectedClassOption?.priceInr ?? flight.selectedTravelClassPriceInr ?? flight.fare ?? 0);
      const fareType = selectedFareTypeByFlight[flight.id] || "saver";
      const finalPrice = Math.round(baseFarePrice * getFareMultiplier(fareType));

      return {
        ...flight,
        airline: flight.airline || "",
        airlineName: flight.airline || "",
        flightNumber: flight.flightNumber || "",
        sourceCode: cityCode(flight.fromCity || sourceName, sourceCode),
        destinationCode: cityCode(flight.toCity || destinationName, destinationCode),
        departureTime: formatTime(departureIst) || "",
        fare: finalPrice,
        baseFarePrice,
        fareType,
        className: selectedClassOption?.travelClass || flight.selectedTravelClass || (isAllClass ? (classOptions[0]?.travelClass || "Economy") : selectedClass)
      };
    }).filter(Boolean);
  }, [apiFlights, selectedClassByFlight, selectedFareTypeByFlight, cabinClass, sourceName, destinationName, sourceCode, destinationCode]);

  const normalizedReturnList = useMemo(() => {
    return returnFlights.map((flight) => {
      const classOptions = normalizeClassOptions(flight);
      if (!flight.traceId || !flight.resultIndex || !flight.srdvType || !flight.srdvIndex || classOptions.length === 0) return null;
      const isAllClass = Boolean(cabinClass && cabinClass.toLowerCase().includes("all"));
      const selectedClass =
        selectedClassByFlight[flight.id] ||
        flight.selectedTravelClass ||
        classOptions[0]?.travelClass ||
        (isAllClass ? "Economy" : cabinClass);

      const resolvedClassOptions = classOptions;
      const selectedClassOption = resolvedClassOptions.find((o) => o.travelClass === selectedClass) || resolvedClassOptions[0];
      const departureIst = parseTimeValue(flight.departureTimeIst);

      const baseFarePrice = Number(selectedClassOption?.priceInr ?? flight.selectedTravelClassPriceInr ?? flight.fare ?? 0);
      const fareType = selectedFareTypeByFlight[flight.id] || "saver";
      const finalPrice = Math.round(baseFarePrice * getFareMultiplier(fareType));

      return {
        ...flight,
        airline: flight.airline || "",
        airlineName: flight.airline || "",
        flightNumber: flight.flightNumber || "",
        sourceCode: cityCode(flight.fromCity || destinationName, destinationCode),
        destinationCode: cityCode(flight.toCity || sourceName, sourceCode),
        departureTime: formatTime(departureIst) || "",
        fare: finalPrice,
        baseFarePrice,
        fareType,
        className: selectedClassOption?.travelClass || flight.selectedTravelClass || (isAllClass ? (classOptions[0]?.travelClass || "Economy") : selectedClass)
      };
    }).filter(Boolean);
  }, [returnFlights, selectedClassByFlight, selectedFareTypeByFlight, cabinClass, sourceName, destinationName, sourceCode, destinationCode]);

  const [activeFareRuleModal, setActiveFareRuleModal] = useState({
    isOpen: false,
    isLoading: false,
    error: "",
    data: null,
    flight: null,
  });

  const handleOpenFareRule = async (flightObj) => {
    setActiveFareRuleModal({
      isOpen: true,
      isLoading: true,
      error: "",
      data: null,
      flight: flightObj,
    });

    try {
      const response = await getFareRule({
        traceId: flightObj.traceId,
        resultIndex: flightObj.resultIndex,
        srdvType: flightObj.srdvType,
        srdvIndex: flightObj.srdvIndex,
      });
      setActiveFareRuleModal({
        isOpen: true,
        isLoading: false,
        error: "",
        data: response,
        flight: flightObj,
      });
    } catch (err) {
      setActiveFareRuleModal({
        isOpen: true,
        isLoading: false,
        error: err.message || "Failed to fetch live fare rules.",
        data: null,
        flight: flightObj,
      });
    }
  };

  const handleCloseFareRule = () => {
    setActiveFareRuleModal({
      isOpen: false,
      isLoading: false,
      error: "",
      data: null,
      flight: null,
    });
  };

  const [activeFareDetailsModal, setActiveFareDetailsModal] = useState({ isOpen: false, flight: null });
  const handleOpenFareDetails = (flightObj) => {
    setActiveFareDetailsModal({ isOpen: true, flight: flightObj });
  };
  const handleCloseFareDetails = () => {
    setActiveFareDetailsModal({ isOpen: false, flight: null });
  };

  const [priceRange, setPriceRange] = useState({ min: 0, max: 0 });
  const [departureRange, setDepartureRange] = useState({ min: 0, max: 1439 });
  const [arrivalRange, setArrivalRange] = useState({ min: 0, max: 1439 });
  const [durationRange, setDurationRange] = useState({ min: 0, max: 0 });
  const [departureWindows, setDepartureWindows] = useState(() => ({
    earlyMorning: false,
    morning: false,
    afternoon: false,
    evening: false,
  }));
  const [fareTypeFilters, setFareTypeFilters] = useState(() => ({
    refundable: false,
    nonRefundable: false,
  }));
  const [stopFilters, setStopFilters] = useState(() => ({
    nonStop: false,
    oneStop: false,
  }));
  const [activeSortCriteria, setActiveSortCriteria] = useState(["price"]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const handleToggleSortCriterion = (criterion) => {
    setActiveSortCriteria((previous) => {
      if (previous.includes(criterion)) {
        return previous.filter((c) => c !== criterion);
      }
      return [...previous, criterion];
    });
  };
  const [airlineFilters, setAirlineFilters] = useState({});
  const [cabinClassFilters, setCabinClassFilters] = useState({});

  const [sharedMultiCityTraceId, setSharedMultiCityTraceId] = useState("");
  const [bookingFlightId, setBookingFlightId] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    passengerName: "",
    passengerPhone: "",
    passengerEmail: "",
    adults: 1,
    children: 0,
    infants: 0,
    travelClass: cabinClass,
  });
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");

  const [expandedFlightDetailsId, setExpandedFlightDetailsId] = useState(null);
  const [expandedFlightTabByFlightId, setExpandedFlightTabByFlightId] = useState({});
  const [fareQuoteCache, setFareQuoteCache] = useState({});
  const [fareQuoteLoadingByFlightId, setFareQuoteLoadingByFlightId] = useState({});
  const [fareQuoteErrorByFlightId, setFareQuoteErrorByFlightId] = useState({});

  const getFlightCacheKey = useCallback((flight) => {
    if (!flight) return "";
    const tId = flight.traceId || flight.TraceId || "";
    const rIdx = flight.resultIndex || flight.ResultIndex || "";
    const sType = flight.srdvType || flight.SrdvType || "";
    const sIdx = flight.srdvIndex || flight.SrdvIndex || "";
    return `${tId}_${rIdx}_${sType}_${sIdx}`;
  }, []);

  const fetchFareQuoteForFlight = useCallback(async (flightObj) => {
    if (!flightObj) return;
    const cacheKey = getFlightCacheKey(flightObj);
    if (!cacheKey) return;
    if (fareQuoteCache[cacheKey]) return;
    if (fareQuoteLoadingByFlightId[flightObj.id]) return;

    setFareQuoteLoadingByFlightId((prev) => ({ ...prev, [flightObj.id]: true }));
    setFareQuoteErrorByFlightId((prev) => ({ ...prev, [flightObj.id]: null }));

    try {
      const travellerCounts = getTravellerCounts(travellerText);
      const quoteRes = await getFlightFareQuote({
        traceId: flightObj.traceId || flightObj.TraceId,
        resultIndex: flightObj.resultIndex || flightObj.ResultIndex,
        srdvType: flightObj.srdvType || flightObj.SrdvType,
        srdvIndex: flightObj.srdvIndex || flightObj.SrdvIndex,
        journeyType: tripType === "twoway" ? 2 : tripType === "multicity" ? 3 : 1,
        adults: travellerCounts.adults,
        children: travellerCounts.children,
        infants: travellerCounts.infants,
      });

      if (quoteRes && (quoteRes.success || quoteRes.results || quoteRes.Results)) {
        setFareQuoteCache((prev) => ({
          ...prev,
          [cacheKey]: quoteRes,
        }));
      }
    } catch (err) {
      console.warn("[FlightSearchResults] Live FareQuote failed:", err?.message || err);
      setFareQuoteErrorByFlightId((prev) => ({
        ...prev,
        [flightObj.id]: err?.message || "Could not retrieve live fare details from supplier. Displaying available search itinerary.",
      }));
    } finally {
      setFareQuoteLoadingByFlightId((prev) => ({ ...prev, [flightObj.id]: false }));
    }
  }, [fareQuoteCache, fareQuoteLoadingByFlightId, getFlightCacheKey, tripType, travellerText]);

  const handleToggleFlightDetails = (flightObj) => {
    const flightId = flightObj.id;
    if (expandedFlightDetailsId === flightId) {
      setExpandedFlightDetailsId(null);
    } else {
      setExpandedFlightDetailsId(flightId);
      if (!expandedFlightTabByFlightId[flightId]) {
        setExpandedFlightTabByFlightId((prev) => ({ ...prev, [flightId]: "itinerary" }));
      }
      fetchFareQuoteForFlight(flightObj);
    }
  };

  const handleRetryFareQuote = (e, flightObj) => {
    e.stopPropagation();
    fetchFareQuoteForFlight(flightObj);
  };

  const [loadingStatusIndex, setLoadingStatusIndex] = useState(0);

  useEffect(() => {
    if (!isLoadingFlights) return;
    setLoadingStatusIndex(0);
    const interval = setInterval(() => {
      setLoadingStatusIndex((prev) => (prev + 1) % LOADING_STATUSES.length);
    }, 1200);
    return () => clearInterval(interval);
  }, [isLoadingFlights]);

  useEffect(() => {
    setSourceName(initialSourceName);
    setDestinationName(initialDestinationName);
    setTripType(initialTripType);
    setCabinClass(initialCabinClass);
    setTravellerText(initialTravellerText);
    setSelectedDate(parseDateInput(initialOnwardDateInput));
    setSelectedReturnDate(parseDateInput(initialReturnDateInput));
    setModifyForm({
      source: initialSourceName,
      destination: initialDestinationName,
      departureDate: initialOnwardDateInput,
      returnDate: initialReturnDateInput,
      tripType: initialTripType,
      travellers: initialTravellerText,
      cabinClass: initialCabinClass,
    });
  }, [
    initialSourceName,
    initialDestinationName,
    initialTripType,
    initialCabinClass,
    initialTravellerText,
    initialOnwardDateInput,
    initialReturnDateInput,
  ]);

  useEffect(() => {
    let isCurrent = true;

    async function runSearch() {
      const searchKey = location.search;
      const startedAt = Date.now();
      setIsLoadingFlights(true);
      setSearchError("");

      // 3. Make sure stale state is never used:
      // Reset the search results, selected flight and seat state when a new search starts.
      setApiFlights([]);
      setReturnFlights([]);
      setSelectedOnwardFlightId(null);
      setSelectedReturnFlightId(null);
      setSelectedMultiCityFlightIds({});
      setSelectedClassByFlight({});
      setSelectedFareTypeByFlight({});
      setSelectedFareOptionIndexByFlight({});
      latestSelectedOnwardFlightRef.current = null;
      latestSelectedReturnFlightRef.current = null;
      latestFareOptionIndexRef.current = {};
      clearFlightBookingFlowState();

      try {
        if (hasMissingCode) {
          setIsLoadingFlights(false);
          setSearchError("Origin and destination airport codes are required.");
          return;
        }

        if (!sourceName.trim() || !destinationName.trim() || !formatDateInput(selectedDate)) {
          setIsLoadingFlights(false);
          setSearchError("Origin, destination and travel date are required.");
          return;
        }
        const travellerCounts = getTravellerCounts(travellerText);

        // For multi-city, prefer the already-parsed legs array over re-reading state/sessionStorage
        let legsParam;
        if (tripType === "multicity") {
          legsParam = parsedMultiCityLegs.length > 0
            ? parsedMultiCityLegs
            : (state.legs || params.get("legs") || sessionStorage.getItem("multiCityLegs") || []);
        } else {
          legsParam = undefined;
        }
        if (typeof legsParam === "string" && legsParam.includes("%")) {
          try { legsParam = decodeURIComponent(legsParam); } catch (e) { }
        }
        if (typeof legsParam === "string") {
          try { legsParam = JSON.parse(legsParam); } catch (e) { }
        }

        if (Array.isArray(legsParam)) {
          legsParam = legsParam.map((leg) => ({
            ...leg,
            fromCode: leg.fromCode || cityCode(leg.from || "", ""),
            toCode: leg.toCode || cityCode(leg.to || "", "")
          }));
        }

        const result = await searchFlights({
          from: sourceName.trim(),
          to: destinationName.trim(),
          fromCode: cityCode(sourceName, ""),
          toCode: cityCode(destinationName, ""),
          date: formatDateInput(selectedDate),
          returnDate: tripType === "twoway" ? formatDateInput(selectedReturnDate) : undefined,
          tripType,
          travelClass: cabinClass,
          adults: travellerCounts.adults,
          children: travellerCounts.children,
          infants: travellerCounts.infants,
          legs: legsParam,
        });

        if (!isCurrent || location.search !== searchKey) {
          return;
        }

        if (result && result.isTwoWay) {
          const onwardList = result.onward || [];
          const returnList = result.return || [];
          setApiFlights(onwardList);
          setReturnFlights(returnList);
          if (onwardList.length > 0) setSelectedOnwardFlightId(onwardList[0].id);
          if (returnList.length > 0) setSelectedReturnFlightId(returnList[0].id);
        } else if (result && (result.isMultiCity || result.isMultiCityResults || tripType === "multicity")) {
          let multicityLegs = [];
          if (Array.isArray(result?.legs)) {
            multicityLegs = result.legs.map((leg) => Array.isArray(leg) ? leg : (leg ? [leg] : []));
          } else if (Array.isArray(result) && result.length > 0 && Array.isArray(result[0])) {
            multicityLegs = result;
          } else if (Array.isArray(result)) {
            multicityLegs = parsedMultiCityLegs.map((reqLeg, lIdx) => {
              const from = cityCode(reqLeg.from || "", "").toUpperCase();
              const to = cityCode(reqLeg.to || "", "").toUpperCase();
              const matching = result.filter((f) =>
                f && (
                  f.sourceCode === from ||
                  (f.fromCity && f.fromCity.toUpperCase().includes(from))
                ) && (
                  f.destinationCode === to ||
                  (f.toCity && f.toCity.toUpperCase().includes(to))
                )
              );
              return matching.length > 0 ? matching : (lIdx === 0 ? result : []);
            });
          } else {
            multicityLegs = parsedMultiCityLegs.map(() => []);
          }

          while (multicityLegs.length < Math.max(parsedMultiCityLegs.length, 1)) {
            multicityLegs.push([]);
          }

          setApiFlights(multicityLegs);
          setReturnFlights([]);
          if (result?.sharedTraceId || result?.traceId) {
            setSharedMultiCityTraceId(result.sharedTraceId || result.traceId);
          }
          const initialSelections = {};
          multicityLegs.forEach((legArray, index) => {
            if (Array.isArray(legArray) && legArray.length > 0) {
              initialSelections[index] = legArray[0].id;
            }
          });
          setSelectedMultiCityFlightIds(initialSelections);
          setMultiCityActiveTab(0);
        } else {
          const list = Array.isArray(result) ? result : [];
          setApiFlights(list);
          setReturnFlights([]);
          if (list.length > 0) setSelectedOnwardFlightId(list[0].id);
        }
        setActiveFareSelectionModal({ isOpen: false, flight: null });

        setSelectedClassByFlight((previous) => {
          const next = {};
          const allList = (result && result.isTwoWay) ? [...(result.onward || []), ...(result.return || [])] :
            (result && result.isMultiCity) ? (Array.isArray(result.legs) ? result.legs.flat() : []) :
              (Array.isArray(result) ? result : []);
          const isAllClass = Boolean(cabinClass && cabinClass.toLowerCase().includes("all"));
          allList.forEach((flight) => {
            const classOptions = normalizeClassOptions(flight);
            const resolvedClass =
              previous[flight.id] ||
              (isAllClass ? (flight.selectedTravelClass || flight.cabinClass || classOptions[0]?.travelClass || "Economy") : (flight.selectedTravelClass || cabinClass || classOptions[0]?.travelClass || "Economy"));
            next[flight.id] = resolvedClass;
          });

          return next;
        });
      } catch (error) {
        if (isCurrent && location.search === searchKey) {
          setApiFlights([]);
          setSearchError(error.message || "Unable to load flights right now.");
        }
      } finally {
        const elapsed = Date.now() - startedAt;
        const remaining = 3500 - elapsed;
        if (remaining > 0 && isCurrent && location.search === searchKey) {
          await new Promise((resolve) => setTimeout(resolve, remaining));
        }
        if (isCurrent && location.search === searchKey) {
          setIsLoadingFlights(false);
        }
      }
    }

    runSearch();
    return () => {
      isCurrent = false;
    };
  }, [sourceName, destinationName, selectedDate, selectedReturnDate, tripType, cabinClass, travellerText, searchVersion, parsedMultiCityLegs, location.search, hasMissingCode]);

  const activeFlightList = useMemo(() => {
    if (tripType === "twoway" && twoWayActiveTab === "return") {
      return returnFlights;
    }
    if (tripType === "multicity") {
      return apiFlights[multiCityActiveTab] || [];
    }
    return apiFlights;
  }, [tripType, twoWayActiveTab, multiCityActiveTab, returnFlights, apiFlights]);

  const resolveFlightFareOption = useCallback((baseFlight) => {
    if (!baseFlight) return null;
    if (Array.isArray(baseFlight.fareOptions) && baseFlight.fareOptions.length > 0) {
      const optIdx = latestFareOptionIndexRef.current[baseFlight.id] ?? selectedFareOptionIndexByFlight[baseFlight.id] ?? 0;
      const chosenOpt = baseFlight.fareOptions[optIdx] || baseFlight.fareOptions[0];
      if (chosenOpt) {
        return {
          ...baseFlight,
          resultIndex: chosenOpt.resultIndex || baseFlight.resultIndex,
          ResultIndex: chosenOpt.ResultIndex || chosenOpt.resultIndex,
          srdvIndex: chosenOpt.srdvIndex || baseFlight.srdvIndex,
          Fare: chosenOpt.fare,
          FareBreakdown: chosenOpt.fareBreakdown,
          isLCC: chosenOpt.isLcc,
          isLcc: chosenOpt.isLcc !== undefined ? chosenOpt.isLcc : baseFlight.isLcc,
          IsLCC: chosenOpt.isLcc !== undefined ? chosenOpt.isLcc : baseFlight.IsLCC,
          isRefundable: chosenOpt.isRefundable,
          fare: chosenOpt.b2cFinalFare || chosenOpt.b2cPublishedFare || chosenOpt.offeredFare || baseFlight.fare,
          price: chosenOpt.b2cFinalFare || chosenOpt.b2cPublishedFare || chosenOpt.offeredFare || baseFlight.price,
          priceInr: chosenOpt.b2cFinalFare || chosenOpt.b2cPublishedFare || chosenOpt.offeredFare || baseFlight.priceInr,
          selectedTravelClassPriceInr: chosenOpt.b2cFinalFare || chosenOpt.b2cPublishedFare || chosenOpt.offeredFare || baseFlight.selectedTravelClassPriceInr,
          baseFarePrice: chosenOpt.baseFare || baseFlight.baseFarePrice || 0,
          taxPrice: chosenOpt.tax || baseFlight.taxPrice || 0,
          b2cMarkupAmount: chosenOpt.b2cMarkupAmount || baseFlight.b2cMarkupAmount || 0,
          source: chosenOpt.source || baseFlight.source,
          className: chosenOpt.className || baseFlight.className || "",
          segments: baseFlight.segments || baseFlight.Segments || chosenOpt.segments || chosenOpt.Segments || chosenOpt.fareSegments || [],
          Segments: baseFlight.Segments || baseFlight.segments || chosenOpt.Segments || chosenOpt.segments || chosenOpt.fareSegments || [],
        };
      }
    }
    return baseFlight;
  }, [selectedFareOptionIndexByFlight]);

  const selectedOnwardFlightObj = useMemo(() => {
    const raw = normalizedOnwardList.find((f) => f.id === selectedOnwardFlightId) || normalizedOnwardList[0] || null;
    return resolveFlightFareOption(raw);
  }, [normalizedOnwardList, selectedOnwardFlightId, resolveFlightFareOption]);

  const selectedReturnFlightObj = useMemo(() => {
    const raw = normalizedReturnList.find((f) => f.id === selectedReturnFlightId) || normalizedReturnList[0] || null;
    return resolveFlightFareOption(raw);
  }, [normalizedReturnList, selectedReturnFlightId, resolveFlightFareOption]);

  const combinedFare = useMemo(() => {
    if (tripType === "multicity") {
      let total = 0;
      apiFlights.forEach((legArray, index) => {
        const selectedId = selectedMultiCityFlightIds[index];
        const selectedObj = safeFindFlight(legArray, selectedId);
        const resolvedObj = resolveFlightFareOption(selectedObj);
        if (resolvedObj) total += Number(resolvedObj.fare || 0);
      });
      return total;
    }
    const onwardFare = selectedOnwardFlightObj ? Number(selectedOnwardFlightObj.fare || 0) : 0;
    const returnFare = selectedReturnFlightObj ? Number(selectedReturnFlightObj.fare || 0) : 0;
    return onwardFare + returnFare;
  }, [tripType, apiFlights, selectedMultiCityFlightIds, selectedOnwardFlightObj, selectedReturnFlightObj, resolveFlightFareOption]);

  const flights = useMemo(
    () =>
      activeFlightList.map((flight) => {
        const classOptions = normalizeClassOptions(flight);
        const isAllClass = Boolean(cabinClass && cabinClass.toLowerCase().includes("all"));
        const selectedClass =
          selectedClassByFlight[flight.id] ||
          flight.selectedTravelClass ||
          classOptions[0]?.travelClass ||
          (isAllClass ? "Economy" : cabinClass);

        if (!flight.traceId || !flight.resultIndex || !flight.srdvType || !flight.srdvIndex || classOptions.length === 0) return null;
        const resolvedClassOptions = classOptions;

        const selectedClassOption =
          resolvedClassOptions.find(
            (option) => option.travelClass === selectedClass
          ) || resolvedClassOptions[0];

        const segs = Array.isArray(flight.segments) && flight.segments.length > 0
          ? flight.segments
          : (Array.isArray(flight.Segments) && flight.Segments.length > 0 ? flight.Segments : []);
        const firstSeg = segs[0] || flight;
        const lastSeg = segs[segs.length - 1] || flight;

        const depTimeVal = firstSeg.departureTimeIst || firstSeg.departureTime || firstSeg.DepTime || firstSeg.Origin?.DepTime || flight.departureTimeIst || flight.departureTime;
        const arrTimeVal = lastSeg.arrivalTimeIst || lastSeg.arrivalTime || lastSeg.ArrTime || lastSeg.Destination?.ArrTime || flight.arrivalTimeIst || flight.arrivalTime;

        const departureIst = parseTimeValue(depTimeVal);
        const arrivalIst = parseTimeValue(arrTimeVal);
        const departureTimeStr = formatFlightTime(depTimeVal);
        const arrivalTimeStr = formatFlightTime(arrTimeVal);
        const isNextDayFlight = isArrivalNextDay(depTimeVal, arrTimeVal);
        const durationMinutes = getDurationInMinutes(flight);
        const travelClass =
          selectedClassOption?.travelClass ||
          flight.selectedTravelClass ||
          flight.cabinClass ||
          (isAllClass ? (classOptions[0]?.travelClass || "Economy") : cabinClass);

        const currentSource = (tripType === "twoway" && twoWayActiveTab === "return") ? destinationName : sourceName;
        const currentDestination = (tripType === "twoway" && twoWayActiveTab === "return") ? sourceName : destinationName;
        const currentSourceCode = (tripType === "twoway" && twoWayActiveTab === "return") ? destinationCode : sourceCode;
        const currentDestinationCode = (tripType === "twoway" && twoWayActiveTab === "return") ? sourceCode : destinationCode;

        const depMinutes = getFlightMinutesFromMidnight(depTimeVal) ?? getMinutesSinceMidnight(departureIst);
        const arrMinutes = getFlightMinutesFromMidnight(arrTimeVal) ?? getMinutesSinceMidnight(arrivalIst);
        const calculatedStops = segs.length > 0 ? Math.max(0, segs.length - 1) : Number(flight.stops || 0);

        const applicableFare = Number(
          selectedClassOption?.priceInr ||
          selectedClassOption?.b2cFinalFare ||
          flight.selectedTravelClassPriceInr ||
          flight.fare ||
          flight.price ||
          flight.b2cFinalFare ||
          0
        );

        return {
          id: flight.id,
          traceId: flight.traceId || "",
          resultIndex: flight.resultIndex,
          airlineName: flight.airline || "",
          airlineCode: flight.airlineCode || flight.AirlineCode || firstSeg.Airline?.AirlineCode || "",
          logo: resolveAirlineLogo(flight.airline),
          flightNumber: flight.flightNumber || "",
          sourceCode: cityCode(flight.fromCity || currentSource, currentSourceCode),
          destinationCode: cityCode(
            flight.toCity || currentDestination,
            currentDestinationCode
          ),
          departDate: formatFlightDate(depTimeVal, selectedDate),
          departureTime: departureTimeStr,
          arrivalTime: arrivalTimeStr,
          isNextDay: isNextDayFlight,
          departureHour: depMinutes !== null ? Math.floor(Math.max(0, Math.min(1439, depMinutes)) / 60) : (departureIst ? departureIst.getHours() : 0),
          departureMinutes: depMinutes,
          arrivalMinutes: arrMinutes,
          departureTimestamp: departureIst?.getTime() ?? null,
          arrivalTimestamp: arrivalIst?.getTime() ?? null,
          duration: durationLabel(durationMinutes),
          durationMinutes,
          fare: applicableFare,
          publishedFare: Number(
            selectedClassOption?.b2cPublishedFare ??
            flight.b2cPublishedFare ??
            flight.publishedFare ??
            0
          ),
          isRefundable: supplierBoolean(flight.isRefundable),
          stops: calculatedStops,
          className: travelClass,
          classOptions: resolvedClassOptions,
          supportedTravelClasses:
            flight.supportedTravelClasses && flight.supportedTravelClasses.length > 0
              ? flight.supportedTravelClasses
              : resolvedClassOptions.map((option) => option.travelClass),
          availableSeats:
            parseValidSeatCount(selectedClassOption?.availableSeats) ??
            parseValidSeatCount(flight.selectedTravelClassAvailableSeats) ??
            parseValidSeatCount(flight.segments?.[0]?.NoOfSeatAvailable) ??
            parseValidSeatCount(flight.Segments?.[0]?.NoOfSeatAvailable) ??
            null,
          totalSeats:
            parseValidSeatCount(selectedClassOption?.totalSeats) ??
            parseValidSeatCount(flight.selectedTravelClassTotalSeats) ??
            null,
          totalAvailableSeats:
            parseValidSeatCount(flight.totalAvailableSeats) ??
            parseValidSeatCount(flight.segments?.[0]?.NoOfSeatAvailable) ??
            parseValidSeatCount(flight.Segments?.[0]?.NoOfSeatAvailable) ??
            null,
          fareTagTone: getClassBadgeTone(travelClass),
          srdvType: flight.srdvType,
          srdvIndex: flight.srdvIndex,
          isLcc: Boolean(flight.isLcc),
          checkedBagsWeight: flight.checkedBagsWeight || flight.segments?.[0]?.Baggage || flight.Segments?.[0]?.Baggage || null,
          checkedBagsUnit: flight.checkedBagsUnit,
          cabinBagsWeight: flight.cabinBagsWeight || flight.segments?.[0]?.CabinBaggage || flight.Segments?.[0]?.CabinBaggage || null,
          cabinBagsUnit: flight.cabinBagsUnit,
          fareOptions: Array.isArray(flight.fareOptions) ? flight.fareOptions : [],
          fullMultiSectorSegments: Array.isArray(flight.fullMultiSectorSegments) ? flight.fullMultiSectorSegments : [],
          segments: Array.isArray(flight.segments) ? flight.segments : (Array.isArray(flight.Segments) ? flight.Segments : []),
          Segments: Array.isArray(flight.Segments) ? flight.Segments : (Array.isArray(flight.segments) ? flight.segments : []),
        };
      }).filter(Boolean),
    [
      activeFlightList,
      twoWayActiveTab,
      returnFlights,
      apiFlights,
      selectedClassByFlight,
      cabinClass,
      sourceName,
      destinationName,
      sourceCode,
      destinationCode,
      selectedDate,
    ]
  );

  const fareBounds = useMemo(() => {
    const values = flights.map((flight) => Number(flight.fare)).filter((value) => Number.isFinite(value) && value > 0);
    return values.length ? { min: Math.min(...values), max: Math.max(...values) } : { min: 0, max: 0 };
  }, [flights]);

  const durationBounds = useMemo(() => {
    const values = flights.map((flight) => Number(flight.durationMinutes)).filter((value) => Number.isFinite(value) && value >= 0);
    return values.length ? { min: Math.min(...values), max: Math.max(...values) } : { min: 0, max: 0 };
  }, [flights]);

  const prevFareBoundsRef = useRef({ min: 0, max: 0 });

  useEffect(() => {
    if (fareBounds.min > 0 || fareBounds.max > 0) {
      const prev = prevFareBoundsRef.current;
      const isInitial = prev.min === 0 && prev.max === 0;
      prevFareBoundsRef.current = fareBounds;

      setPriceRange((current) => {
        // If uninitialized or was at previous full bounds, initialize to new bounds
        if (
          isInitial ||
          (current.min === 0 && current.max === 0) ||
          (prev.min > 0 && current.min === prev.min && current.max === prev.max)
        ) {
          return fareBounds;
        }
        return {
          min: Math.max(fareBounds.min, Math.min(current.min, fareBounds.max)),
          max: Math.max(fareBounds.min, Math.min(current.max, fareBounds.max)),
        };
      });
    }
  }, [fareBounds]);

  // Reset pagination to page 1 whenever filters or active sorting change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    priceRange,
    departureRange,
    arrivalRange,
    durationRange,
    departureWindows,
    fareTypeFilters,
    stopFilters,
    airlineFilters,
    cabinClassFilters,
    activeSortCriteria,
  ]);

  const prevDurationBoundsRef = useRef({ min: 0, max: 0 });

  useEffect(() => {
    if (durationBounds.min > 0 || durationBounds.max > 0) {
      const prev = prevDurationBoundsRef.current;
      const isInitial = prev.min === 0 && prev.max === 0;
      prevDurationBoundsRef.current = durationBounds;

      setDurationRange((current) => {
        if (
          isInitial ||
          (current.min === 0 && current.max === 0) ||
          (prev.max > 0 && current.max === prev.max)
        ) {
          return durationBounds;
        }
        return {
          min: durationBounds.min,
          max: Math.max(durationBounds.min, Math.min(current.max, durationBounds.max)),
        };
      });
    }
  }, [durationBounds]);

  // Available airlines derived from current flight results (including connecting segment airlines)
  const availableAirlines = useMemo(() => {
    const set = new Set();
    flights.forEach((flight) => {
      if (flight.airlineName && flight.airlineName.trim()) {
        set.add(flight.airlineName.trim());
      }
      const segs = flight.segments || flight.Segments || [];
      segs.forEach((seg) => {
        const segName = seg.Airline?.AirlineName || seg.airlineName || seg.airline;
        if (segName && segName.trim()) {
          set.add(segName.trim());
        }
      });
    });
    return Array.from(set).filter(Boolean).sort((a, b) => a.localeCompare(b));
  }, [flights]);

  const filteredFlights = useMemo(
    () =>
      flights.filter((flight) => {
        const fare = Number(flight.fare);
        const departureMinutes = flight.departureMinutes;
        const arrivalMinutes = flight.arrivalMinutes;
        const durationMinutes = Number(flight.durationMinutes);

        // 1. Price Range Filter (PNB/FLT/FILTER_001)
        const effectiveMaxPrice = priceRange.max > 0 ? priceRange.max : fareBounds.max;
        if (fareBounds.max > fareBounds.min && effectiveMaxPrice < fareBounds.max) {
          if (!Number.isFinite(fare) || fare > effectiveMaxPrice) {
            return false;
          }
        }

        // 2. Departure Time Range Slider (00:00 to 23:59)
        if (departureRange.max < 1439) {
          if (
            departureMinutes === null ||
            !Number.isFinite(departureMinutes) ||
            departureMinutes > departureRange.max
          ) {
            return false;
          }
        }

        // 2B. Departure Time Window Chips (Early Morning, Morning, Afternoon, Evening)
        // 2. Departure Time Window Chips (Early Morning, Morning, Afternoon, Evening)
        const activeWindows = Object.entries(departureWindows).filter(([_, v]) => Boolean(v)).map(([k]) => k);
        if (activeWindows.length > 0) {
          if (departureMinutes === null || !Number.isFinite(departureMinutes)) {
            return false;
          }
          const depHour = Math.floor(Math.max(0, Math.min(1439, departureMinutes)) / 60);
          const matchesWindow = DEPARTURE_WINDOWS.some((window) => {
            return departureWindows[window.key] && hourInWindow(depHour, window);
          });
          if (!matchesWindow) return false;
        }

        // 3. Arrival Time Range Slider (00:00 to 23:59)
        if (arrivalRange.max < 1439) {
          if (
            arrivalMinutes === null ||
            !Number.isFinite(arrivalMinutes) ||
            arrivalMinutes > arrivalRange.max
          ) {
            return false;
          }
        }

        // 4. Flight Duration Filter (complete journey duration including layovers)
        // 3. Flight Duration Filter (complete journey duration including layovers)
        const effectiveMaxDuration = durationRange.max > 0 ? durationRange.max : durationBounds.max;
        if (durationBounds.max > durationBounds.min && effectiveMaxDuration < durationBounds.max) {
          if (
            !Number.isFinite(durationMinutes) ||
            durationMinutes > effectiveMaxDuration
          ) {
            return false;
          }
        }

        // 5. Airline Filter (OR logic across selected airlines, segment-level checking)
        const selectedAirlines = Object.keys(airlineFilters).filter((k) => Boolean(airlineFilters[k]));
        if (selectedAirlines.length > 0) {
          const matchesAnySelected = selectedAirlines.some((name) => flightMatchesAirline(flight, name));
          if (!matchesAnySelected) {
            return false;
          }
        }

        // 6. Stops Filter (Non Stop: 0 stops, 1 Stop: 1 stop)
        const hasNonStop = Boolean(stopFilters.nonStop);
        const hasOneStop = Boolean(stopFilters.oneStop);
        if (hasNonStop || hasOneStop) {
          const isNonStopFlight = flight.stops === 0;
          const isOneStopFlight = flight.stops === 1;
          const matchesStopSelection = (hasNonStop && isNonStopFlight) || (hasOneStop && isOneStopFlight);
          if (!matchesStopSelection) {
            return false;
          }
        }

        // 7. Fare Type Filter (Refundable / Non Refundable)
        const hasRefundable = Boolean(fareTypeFilters.refundable);
        const hasNonRefundable = Boolean(fareTypeFilters.nonRefundable);
        if (hasRefundable || hasNonRefundable) {
          if (hasRefundable && !hasNonRefundable && !flight.isRefundable) {
            return false;
          }
          if (!hasRefundable && hasNonRefundable && flight.isRefundable) {
            return false;
          }
        }

        // 8. Cabin Class Filter
        const selectedCabins = Object.keys(cabinClassFilters).filter((k) => Boolean(cabinClassFilters[k]));
        if (selectedCabins.length > 0) {
          const flightClass = flight.className || flight.cabinClass || "Economy";
          const supportedClasses = Array.isArray(flight.supportedTravelClasses) ? flight.supportedTravelClasses : [];
          const optionClasses = Array.isArray(flight.classOptions) ? flight.classOptions.map((opt) => opt.travelClass) : [];
          const matchesCabinSelection =
            selectedCabins.includes(flightClass) ||
            supportedClasses.some((c) => selectedCabins.includes(c)) ||
            optionClasses.some((c) => selectedCabins.includes(c));
          if (!matchesCabinSelection) {
            return false;
          }
        }

        return true;
      }),
    [
      flights,
      fareBounds,
      durationBounds,
      priceRange,
      departureRange,
      arrivalRange,
      durationRange,
      departureWindows,
      fareTypeFilters,
      stopFilters,
      airlineFilters,
      cabinClassFilters,
    ]
  );

  const dateStrip = useMemo(() => {
    const offsets = [-1, 0, 1, 2, 3, 4];
    return offsets.map((offset) => ({
      id: `${selectedDate.getTime()}-${offset}`,
      date: addDays(selectedDate, offset),
      offset,
    }));
  }, [selectedDate]);

  // Priority-based multi-column deterministic sorting
  const sortedFlights = useMemo(() => {
    const listWithIndex = filteredFlights.map((flight, index) => ({
      ...flight,
      _originalIndex: index,
    }));

    if (activeSortCriteria.length === 0) {
      return listWithIndex;
    }

    listWithIndex.sort((a, b) => compareFlightsMultiCriteria(a, b, activeSortCriteria));
    return listWithIndex;
  }, [filteredFlights, activeSortCriteria]);

  const totalPages = Math.max(1, Math.ceil(sortedFlights.length / pageSize));
  const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedFlights = useMemo(() => {
    const start = (validCurrentPage - 1) * pageSize;
    return sortedFlights.slice(start, start + pageSize);
  }, [sortedFlights, validCurrentPage, pageSize]);

  // Summary cards use the same filtered result set as the list, but calculate
  // each metric independently and ignore records without comparable values.
  const flightSummaries = useMemo(() => {
    const comparable = filteredFlights.filter((flight) =>
      Number.isFinite(Number(flight.fare)) && Number(flight.fare) >= 0 &&
      Number.isFinite(Number(flight.durationMinutes)) && Number(flight.durationMinutes) >= 0
    );
    const byFare = (a, b) => a.fare - b.fare || a.durationMinutes - b.durationMinutes;
    const byDuration = (a, b) => a.durationMinutes - b.durationMinutes || a.fare - b.fare;
    return {
      cheapest: [...comparable].sort(byFare)[0] || null,
      fastest: [...comparable].sort(byDuration)[0] || null,
      nonStop: comparable.filter((flight) => flight.stops === 0).sort(byFare)[0] || null,
    };
  }, [filteredFlights]);

  const currentExpandedFlight = useMemo(() => {
    return activeFareSelectionModal.flight || null;
  }, [activeFareSelectionModal.flight]);

  const selectedFarePrice = useMemo(() => {
    if (!currentExpandedFlight) return 0;
    if (Array.isArray(currentExpandedFlight.fareOptions) && currentExpandedFlight.fareOptions.length > 0) {
      const optIdx = selectedFareOptionIndexByFlight[currentExpandedFlight.id] ?? 0;
      const opt = currentExpandedFlight.fareOptions[optIdx] || currentExpandedFlight.fareOptions[0];
      return Number(opt?.b2cFinalFare || opt?.b2cPublishedFare || opt?.offeredFare || currentExpandedFlight.fare || 0);
    }
    return Number(currentExpandedFlight.fare || 0);
  }, [currentExpandedFlight, selectedFareType, selectedFareOptionIndexByFlight]);

  const travellerCounts = getTravellerCounts(travellerText);
  const flightsFoundCount = filteredFlights.length;
  const activeBookingFlight =
    flights.find((flight) => flight.id === bookingFlightId) || null;
  const tripLabel =
    tripType === "twoway"
      ? "Two Way"
      : tripType === "multicity"
        ? "Multi City"
        : "One Way";

  const toggleModifySearch = () => {
    setModifyForm({
      source: sourceName,
      destination: destinationName,
      departureDate: formatDateInput(selectedDate),
      returnDate: formatDateInput(selectedReturnDate),
      tripType,
      travellers: travellerText,
      cabinClass,
    });
    setIsModifySearchOpen((previous) => !previous);
  };

  const handleSwapModifyCities = () => {
    setModifyForm((previous) => ({
      ...previous,
      source: previous.destination,
      destination: previous.source,
    }));
  };

  const handleApplyModifySearch = () => {
    const nextSource = modifyForm.source.trim();
    const nextDestination = modifyForm.destination.trim();
    const nextDateInput = modifyForm.departureDate || formatDateInput(selectedDate);
    const nextTripType = normalizeTripType(modifyForm.tripType);
    const nextTravellerText = normalizeTravellerSummary(modifyForm.travellers);
    const nextCabinClass = modifyForm.cabinClass || "All cabins";

    if (!nextSource || !nextDestination) {
      setSearchError("Source and destination are required to update search.");
      return;
    }

    setSearchError("");
    setBookingSuccess("");
    setSourceName(nextSource);
    setDestinationName(nextDestination);
    setTripType(nextTripType);
    setTravellerText(nextTravellerText);
    setCabinClass(nextCabinClass);
    setSelectedDate(parseDateInput(nextDateInput));
    if (nextTripType === "twoway" && modifyForm.returnDate) {
      setSelectedReturnDate(parseDateInput(modifyForm.returnDate));
    }
    setSearchVersion((previous) => previous + 1);
    setIsModifySearchOpen(false);

    const nextParams = new URLSearchParams(location.search);
    nextParams.set("source", nextSource);
    nextParams.set("destination", nextDestination);
    nextParams.set("tripType", nextTripType);
    nextParams.set("departureDate", nextDateInput);
    if (nextTripType === "twoway" && modifyForm.returnDate) {
      nextParams.set("returnDate", modifyForm.returnDate);
    } else {
      nextParams.delete("returnDate");
    }
    nextParams.set("travellers", nextTravellerText);
    nextParams.set("cabinClass", nextCabinClass);

    navigate(
      `${location.pathname}${nextParams.toString() ? `?${nextParams.toString()}` : ""}`,
      {
        replace: true,
        state: {
          ...state,
          source: nextSource,
          destination: nextDestination,
          tripType: nextTripType,
          departureDate: nextDateInput,
          returnDate: nextTripType === "twoway" ? modifyForm.returnDate : "",
          travellers: nextTravellerText,
          cabinClass: nextCabinClass,
        },
      }
    );
  };

  const handleResetAllFilters = useCallback(() => {
    setPriceRange(fareBounds);
    setDepartureRange({ min: 0, max: 1439 });
    setArrivalRange({ min: 0, max: 1439 });
    setDurationRange(durationBounds);
    setDepartureWindows({ earlyMorning: false, morning: false, afternoon: false, evening: false });
    setFareTypeFilters({ refundable: false, nonRefundable: false });
    setStopFilters({ nonStop: false, oneStop: false });
    setAirlineFilters({});
    setCabinClassFilters({});
    setActiveSortCriteria(["price"]);
    setCurrentPage(1);
  }, [fareBounds, durationBounds]);

  const toggleDepartureWindow = (key) => {
    setDepartureWindows((previous) => ({ ...previous, [key]: !previous[key] }));
  };

  const toggleFareType = (key) => {
    setFareTypeFilters((previous) => ({ ...previous, [key]: !previous[key] }));
  };

  const toggleStopFilter = (key) => {
    setStopFilters((previous) => ({ ...previous, [key]: !previous[key] }));
  };

  const toggleAirline = (name) => {
    setAirlineFilters((previous) => ({ ...previous, [name]: !previous[name] }));
  };

  const toggleCabinClassFilter = (key) => {
    setCabinClassFilters((previous) => ({ ...previous, [key]: !previous[key] }));
  };



  const handleOpenFareSelection = (flightObj) => {
    setActiveFareSelectionModal({ isOpen: true, flight: flightObj });
    setSelectedFareType(selectedFareTypeByFlight[flightObj.id] || "saver");
  };

  const handleCloseFareSelection = () => {
    setActiveFareSelectionModal({ isOpen: false, flight: null });
  };

  const handleFinalizeFlightSelection = (flight) => {
    let targetFlight = flight;
    let chosenPrice = flight.fare;
    let chosenClass = flight.className || "";

    if (Array.isArray(flight.fareOptions) && flight.fareOptions.length > 0) {
      const optIdx = latestFareOptionIndexRef.current[flight.id] ?? selectedFareOptionIndexByFlight[flight.id] ?? 0;
      const chosenOpt = flight.fareOptions[optIdx] || flight.fareOptions[0];
      if (chosenOpt) {
        targetFlight = {
          ...flight,
          resultIndex: chosenOpt.resultIndex,
          srdvIndex: chosenOpt.srdvIndex,
          isLcc: chosenOpt.isLcc,
          isRefundable: chosenOpt.isRefundable,
          fare: chosenOpt.b2cFinalFare || chosenOpt.b2cPublishedFare || chosenOpt.offeredFare,
          price: chosenOpt.b2cFinalFare || chosenOpt.b2cPublishedFare || chosenOpt.offeredFare,
          baseFarePrice: chosenOpt.baseFare || flight.baseFarePrice || 0,
          taxPrice: chosenOpt.tax || flight.taxPrice || 0,
          b2cMarkupAmount: chosenOpt.b2cMarkupAmount || flight.b2cMarkupAmount || 0,
          source: chosenOpt.source,
        };
        chosenPrice = chosenOpt.b2cFinalFare || chosenOpt.b2cPublishedFare || chosenOpt.offeredFare;
        chosenClass = `${flight.airlineName} (${chosenOpt.source})`;
      }
    }

    if (tripType === "twoway" && returnFlights.length > 0) {
      if (twoWayActiveTab === "onward") {
        // Store onward flight in ref for synchronous access later
        latestSelectedOnwardFlightRef.current = targetFlight;
        setSelectedOnwardFlightId(targetFlight.id);
        setTwoWayActiveTab("return");
        setTimeout(() => {
          const el = document.getElementById("two-way-tabs-strip");
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      } else {
        // FIX: Store return flight in ref BEFORE calling handleStartBookingJourney.
        // React's state updates are async — setSelectedReturnFlightId() won't have
        // updated by the time handleStartBookingJourney runs, so we pass the flight
        // directly via ref to avoid using stale state.
        latestSelectedReturnFlightRef.current = targetFlight;
        setSelectedReturnFlightId(targetFlight.id);

        // Use latestSelectedOnwardFlightRef (sync) as the source of truth for onward
        const onwardFlight = latestSelectedOnwardFlightRef.current || selectedOnwardFlightObj;
        if (onwardFlight) {
          handleStartBookingJourney(
            onwardFlight,
            onwardFlight.fare,
            onwardFlight.className,
            null,
            targetFlight // returnFlightOverride — passed synchronously, bypasses stale state
          );
        }
      }
    } else if (tripType === "multicity") {
      const updatedSelections = { ...selectedMultiCityFlightIds, [multiCityActiveTab]: targetFlight.id };
      setSelectedMultiCityFlightIds(updatedSelections);
      if (multiCityActiveTab < apiFlights.length - 1) {
        setMultiCityActiveTab(prev => prev + 1);
        setTimeout(() => {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }, 100);
      } else {
        const firstLegFlight = safeFindFlight(apiFlights[0], updatedSelections[0]);
        if (firstLegFlight) {
          handleStartBookingJourney(firstLegFlight, null, null, updatedSelections);
        }
      }
    } else {
      handleStartBookingJourney(targetFlight, chosenPrice, chosenClass);
    }
  };

  const autoSelectedFlightRef = useRef("");
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const selectFlightKey = (params.get("selectFlight") || "").trim();
    const selectFlightNo = (params.get("selectFlightNo") || "").trim().toLowerCase();
    const selectFlightDep = (params.get("selectFlightDep") || "").trim();
    const selectionRef = (params.get("selectionRef") || "").trim();
    const compositeKey = `${selectFlightKey}|${selectFlightNo}|${selectFlightDep}|${selectionRef}`;
    if (!selectFlightKey && !selectFlightNo && !selectionRef) return;

    const flatFlights = Array.isArray(apiFlights?.[0]) ? apiFlights[0] : apiFlights;
    if (isLoadingFlights || !Array.isArray(flatFlights) || flatFlights.length === 0) return;
    if (autoSelectedFlightRef.current === compositeKey) return;

    const match =
      (selectFlightKey &&
        flatFlights.find(
          (f) =>
            String(f.resultIndex || f.ResultIndex || f.id || "") === selectFlightKey ||
            (Array.isArray(f.fareOptions) && f.fareOptions.some((fo) => String(fo.resultIndex || "") === selectFlightKey))
        )) ||
      (selectFlightNo &&
        flatFlights.find(
          (f) =>
            String(f.flightNumber || "").toLowerCase().includes(selectFlightNo) &&
            (!selectFlightDep || String(f.departureTime || "").includes(selectFlightDep.slice(0, 16)))
        )) ||
      (selectFlightNo &&
        flatFlights.find((f) => String(f.flightNumber || "").toLowerCase().includes(selectFlightNo)));

    const fallbackIndexMatch =
      !match && /^flt_(\d+)$/i.test(selectionRef)
        ? flatFlights[Math.max(0, Number(selectionRef.replace(/^flt_/i, "")) - 1)]
        : null;
    const resolvedFlight = match || fallbackIndexMatch;

    if (resolvedFlight) {
      autoSelectedFlightRef.current = compositeKey;
      handleFinalizeFlightSelection(resolvedFlight);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiFlights, isLoadingFlights, location.search]);

  // returnFlightOverride: when provided, skips reading stale selectedReturnFlightId state.
  // This is the production-safe approach: pass the just-clicked return flight object
  // directly rather than relying on React state that may not have flushed yet.
  const handleStartBookingJourney = (
    flight,
    selectedPrice = null,
    selectedClass = null,
    explicitMultiCitySelections = null,
    returnFlightOverride = null
  ) => {

    setBookingError("");
    setBookingSuccess("");
    const bookingTravellerCounts = getTravellerCounts(travellerText);
    const seatRequired = Math.max(1, bookingTravellerCounts.adults + bookingTravellerCounts.children);

    let allSelectedLegs = [];
    if (tripType === "multicity") {
      const targetSelections = explicitMultiCitySelections || selectedMultiCityFlightIds || {};
      allSelectedLegs = apiFlights.map((legArray, index) => {
        const selectedId = targetSelections[index];
        const selectedObj = safeFindFlight(legArray, selectedId);
        if (!selectedObj) return null;
        let resolvedObj = resolveFlightFareOption(selectedObj);
        const rawResultIndex = resolvedObj.legResultIndex || resolvedObj.resultIndex || resolvedObj.ResultIndex || "";
        return {
          ...resolvedObj,
          resultIndex: rawResultIndex,
          ResultIndex: rawResultIndex,
          traceId: sharedMultiCityTraceId || resolvedObj.traceId || resolvedObj.sharedTraceId || "",
          TraceId: sharedMultiCityTraceId || resolvedObj.traceId || resolvedObj.sharedTraceId || "",
        };
      }).filter(Boolean);
    } else {
      const onwardFlight = resolveFlightFareOption(flight);
      if (onwardFlight) {
        allSelectedLegs.push({
          ...onwardFlight,
          resultIndex: onwardFlight.resultIndex || onwardFlight.ResultIndex || "",
          ResultIndex: onwardFlight.ResultIndex || onwardFlight.resultIndex || "",
        });
      }

      if (tripType === "twoway") {
        // Priority: use returnFlightOverride (synchronous, freshly clicked) >
        //           latestSelectedReturnFlightRef (sync ref) >
        //           find by selectedReturnFlightId in returnFlights (may be stale) >
        //           fallback to returnFlights[0]
        const rawReturnObj =
          returnFlightOverride ||
          latestSelectedReturnFlightRef.current ||
          (returnFlights.length > 0
            ? (returnFlights.find(f => f.id === selectedReturnFlightId) || returnFlights[0])
            : null);
        if (rawReturnObj) {
          const returnFlightObj = resolveFlightFareOption(rawReturnObj);
          allSelectedLegs.push({
            ...returnFlightObj,
            resultIndex: returnFlightObj.resultIndex || returnFlightObj.ResultIndex || "",
            ResultIndex: returnFlightObj.ResultIndex || returnFlightObj.resultIndex || "",
          });
        }
      }
    }

    if (!allSelectedLegs.length || allSelectedLegs.some((leg) => !leg.traceId || !leg.resultIndex || !leg.srdvType || !leg.srdvIndex)) {
      setBookingError("The selected flight is missing a live supplier reference. Please select another result.");
      return;
    }

    const combinedPrice = allSelectedLegs.reduce((sum, leg) => sum + Number(leg.fare || leg.price || 0), 0);
    const combinedBaseFarePrice = allSelectedLegs.reduce((sum, leg) => sum + Number(leg.baseFarePrice || 0), 0);
    const combinedTaxPrice = allSelectedLegs.reduce((sum, leg) => sum + Number(leg.taxPrice || 0), 0);
    const combinedB2cMarkup = allSelectedLegs.reduce((sum, leg) => sum + Number(leg.b2cMarkupAmount || 0), 0);

    const baseFare = combinedBaseFarePrice || Number(combinedPrice || 0);
    const tax = combinedTaxPrice || 0;
    const platformMarkup = combinedB2cMarkup || 0;

    let markupValue = 0;
    const rawMarkup = localStorage.getItem("b2b_markup_settings");
    if (rawMarkup) {
      try {
        const parsedMarkup = JSON.parse(rawMarkup);
        if (parsedMarkup.flightType === "percentage") {
          markupValue = Number(combinedPrice || 0) * (Number(parsedMarkup.flightValue) / 100);
        } else if (parsedMarkup.flightType === "fixed") {
          markupValue = Number(parsedMarkup.flightValue);
        }
      } catch (e) { }
    }

    const isAgent = localStorage.getItem("b2b_role") === "Agent" && !localStorage.getItem("token");
    const b2bMarkup = isAgent ? markupValue : 0;
    const displayTotal = isAgent ? (Number(combinedPrice || 0) + markupValue) : Number(combinedPrice || 0);

    const onwardFlightObj = allSelectedLegs[0] || null;
    const returnFlightObj = allSelectedLegs[1] || null;

    // Attach confirmed FareQuote segments if available in cache
    const onwardCacheKey = getFlightCacheKey(onwardFlightObj);
    const onwardQuote = onwardCacheKey ? fareQuoteCache[onwardCacheKey] : null;
    const onwardQuoteResults = onwardQuote?.results || onwardQuote?.Results;
    const onwardQuoteSegments = onwardQuoteResults?.Segments || onwardQuoteResults?.segments;
    let confirmedOnwardSegments = Array.isArray(onwardFlightObj?.segments) ? onwardFlightObj.segments : (Array.isArray(onwardFlightObj?.Segments) ? onwardFlightObj.Segments : []);
    if (Array.isArray(onwardQuoteSegments) && onwardQuoteSegments.length > 0) {
      confirmedOnwardSegments = Array.isArray(onwardQuoteSegments[0]) ? onwardQuoteSegments[0] : onwardQuoteSegments;
    }

    const returnCacheKey = getFlightCacheKey(returnFlightObj);
    const returnQuote = returnCacheKey ? fareQuoteCache[returnCacheKey] : null;
    const returnQuoteResults = returnQuote?.results || returnQuote?.Results;
    const returnQuoteSegments = returnQuoteResults?.Segments || returnQuoteResults?.segments;
    let confirmedReturnSegments = Array.isArray(returnFlightObj?.segments) ? returnFlightObj.segments : (Array.isArray(returnFlightObj?.Segments) ? returnFlightObj.Segments : []);
    if (Array.isArray(returnQuoteSegments) && returnQuoteSegments.length > 0) {
      confirmedReturnSegments = (tripType === "twoway" && returnQuoteSegments.length > 1 && Array.isArray(returnQuoteSegments[1]))
        ? returnQuoteSegments[1]
        : (Array.isArray(returnQuoteSegments[0]) ? returnQuoteSegments[0] : returnQuoteSegments);
    }

    const flowPayload = {
      flight: onwardFlightObj ? {
        ...onwardFlightObj,
        className: selectedClass || onwardFlightObj.className || "",
        segments: confirmedOnwardSegments,
        Segments: confirmedOnwardSegments,
      } : {},
      returnFlight: returnFlightObj ? {
        ...returnFlightObj,
        className: returnFlightObj.className || "",
        segments: confirmedReturnSegments,
        Segments: confirmedReturnSegments,
      } : null,
      isTwoWay: tripType === "twoway" && allSelectedLegs.length > 1,
      isMultiCity: tripType === "multicity",
      selectedLegs: allSelectedLegs,
      resultIndex: allSelectedLegs.map(l => l.resultIndex || l.ResultIndex).filter(Boolean).join(","),
      ResultIndex: allSelectedLegs.map(l => l.resultIndex || l.ResultIndex).filter(Boolean).join(","),
      traceId: sharedMultiCityTraceId || onwardFlightObj?.traceId || onwardFlightObj?.TraceId || "",
      TraceId: sharedMultiCityTraceId || onwardFlightObj?.traceId || onwardFlightObj?.TraceId || "",
      searchContext: {
        source: sourceName,
        destination: destinationName,
        tripType,
        departureDate: formatDateInput(selectedDate),
        returnDate: tripType === "twoway" ? formatDateInput(selectedReturnDate) : undefined,
        travellers: travellerText,
        cabinClass: selectedClass || cabinClass,
      },
      selectedSeatLabels: [],
      selectedSeats: [],
      mealPreference: "none",
      baggagePlan: "none",
      fareSummary: {
        baseFare,
        seatSurcharge: 0,
        mealFee: 0,
        baggageFee: 0,
        tax,
        convenienceFee: 0,
        markup: platformMarkup + b2bMarkup,
        tierDiscount: 0,
        volumeDiscount: 0,
        totalFare: displayTotal,
      },
    };

    try {
      const combinedResultIndex = allSelectedLegs.map(l => l.resultIndex || l.ResultIndex).filter(Boolean).join(",");
      const resolvedTraceId = sharedMultiCityTraceId || onwardFlightObj?.traceId || onwardFlightObj?.TraceId || sessionStorage.getItem("TraceId") || "";
      sessionStorage.setItem("SelectedFlight", JSON.stringify({
        TraceId: resolvedTraceId,
        ResultIndex: combinedResultIndex,
        IsLCC: Boolean(onwardFlightObj?.isLcc || onwardFlightObj?.IsLCC)
      }));
      if (resolvedTraceId) sessionStorage.setItem("flight_trace_id", resolvedTraceId);
    } catch (e) { }

    const existingSaved = readFlightBookingFlowState() || {};
    const mergedPayload = {
      ...flowPayload,
      passengers: (existingSaved.passengers && existingSaved.passengers.length > 0) ? existingSaved.passengers : flowPayload.passengers,
      contact: (existingSaved.contact && existingSaved.contact.email) ? existingSaved.contact : flowPayload.contact,
      gstInfo: existingSaved.gstInfo || flowPayload.gstInfo,
      specialAssistance: existingSaved.specialAssistance || flowPayload.specialAssistance,
      couponCode: existingSaved.couponCode || flowPayload.couponCode,
    };
    writeFlightBookingFlowState(mergedPayload);
    navigate("/flight/passenger-details", { state: mergedPayload });
  };
  const handleStartBookingJourneyMultiCity = (selectionsMap, firstLegFlight) => {
    setBookingError("");
    setBookingSuccess("");
    const bookingTravellerCounts = getTravellerCounts(travellerText);
    const seatRequired = Math.max(1, bookingTravellerCounts.adults + bookingTravellerCounts.children);

    // Build all selected legs synchronously using the passed selectionsMap
    const allSelectedLegs = apiFlights.map((legArray, index) => {
      const selectedId = selectionsMap[index];
      const selectedObj = safeFindFlight(legArray, selectedId);
      if (!selectedObj) return null;
      const rawResultIndex = selectedObj.legResultIndex || selectedObj.resultIndex || selectedObj.ResultIndex || "";
      return {
        ...selectedObj,
        resultIndex: rawResultIndex,
        ResultIndex: rawResultIndex,
        traceId: sharedMultiCityTraceId || selectedObj.traceId || selectedObj.sharedTraceId || "",
        TraceId: sharedMultiCityTraceId || selectedObj.traceId || selectedObj.sharedTraceId || "",
      };
    }).filter(Boolean);

    const combinedPrice = allSelectedLegs.reduce((sum, leg) => sum + Number(leg.fare || 0), 0);
    const combinedBaseFarePrice = allSelectedLegs.reduce((sum, leg) => sum + Number(leg.baseFarePrice || 0), 0);
    const combinedTaxPrice = allSelectedLegs.reduce((sum, leg) => sum + Number(leg.taxPrice || 0), 0);
    const combinedB2cMarkup = allSelectedLegs.reduce((sum, leg) => sum + Number(leg.b2cMarkupAmount || 0), 0);

    let markupValue = 0;
    const rawMarkup = localStorage.getItem("b2b_markup_settings");
    if (rawMarkup) {
      try {
        const parsedMarkup = JSON.parse(rawMarkup);
        if (parsedMarkup.flightType === "percentage") {
          markupValue = Number(combinedPrice || 0) * (Number(parsedMarkup.flightValue) / 100);
        } else if (parsedMarkup.flightType === "fixed") {
          markupValue = Number(parsedMarkup.flightValue);
        }
      } catch (e) { }
    }
    const isAgent = localStorage.getItem("b2b_role") === "Agent" && !localStorage.getItem("token");
    const baseFare = combinedBaseFarePrice || Number(combinedPrice || 0);
    const tax = combinedTaxPrice || 0;
    const platformMarkup = combinedB2cMarkup || 0;
    const b2bMarkup = isAgent ? markupValue : 0;
    const displayTotal = isAgent ? (Number(combinedPrice || 0) + markupValue) : Number(combinedPrice || 0);

    const flowPayload = {
      flight: {
        ...(firstLegFlight || {}),
        fare: Number(firstLegFlight?.fare || 0),
        price: Number(firstLegFlight?.fare || 0),
        priceInr: Number(firstLegFlight?.fare || 0),
        selectedTravelClassPriceInr: Number(firstLegFlight?.fare || 0),
        traceId: sharedMultiCityTraceId || firstLegFlight?.traceId || "",
        TraceId: sharedMultiCityTraceId || firstLegFlight?.traceId || "",
      },
      returnFlight: null,
      isTwoWay: false,
      isMultiCity: true,
      selectedLegs: allSelectedLegs,
      resultIndex: allSelectedLegs.map(l => l.resultIndex || l.ResultIndex).filter(Boolean).join(","),
      ResultIndex: allSelectedLegs.map(l => l.resultIndex || l.ResultIndex).filter(Boolean).join(","),
      traceId: sharedMultiCityTraceId || firstLegFlight?.traceId || "",
      TraceId: sharedMultiCityTraceId || firstLegFlight?.traceId || "",
      searchContext: {
        source: sourceName,
        destination: destinationName,
        tripType,
        departureDate: formatDateInput(selectedDate),
        travellers: travellerText,
        cabinClass,
      },
      selectedSeatLabels: [],
      selectedSeats: [],
      mealPreference: "none",
      baggagePlan: "none",
      fareSummary: {
        baseFare,
        seatSurcharge: 0,
        mealFee: 0,
        baggageFee: 0,
        tax,
        convenienceFee: 0,
        markup: platformMarkup + b2bMarkup,
        tierDiscount: 0,
        volumeDiscount: 0,
        totalFare: displayTotal,
      },
    };

    try {
      const combinedResultIndex = allSelectedLegs.map(l => l.resultIndex || l.ResultIndex).filter(Boolean).join(",");
      const resolvedTraceId = sharedMultiCityTraceId || firstLegFlight?.traceId || "";
      sessionStorage.setItem("SelectedFlight", JSON.stringify({
        TraceId: resolvedTraceId,
        ResultIndex: combinedResultIndex,
        IsLCC: Boolean(firstLegFlight?.isLcc || firstLegFlight?.IsLCC)
      }));
      if (resolvedTraceId) sessionStorage.setItem("flight_trace_id", resolvedTraceId);
    } catch (e) { }

    const existingSaved = readFlightBookingFlowState() || {};
    const mergedPayload = {
      ...flowPayload,
      passengers: (existingSaved.passengers && existingSaved.passengers.length > 0) ? existingSaved.passengers : flowPayload.passengers,
      contact: (existingSaved.contact && existingSaved.contact.email) ? existingSaved.contact : flowPayload.contact,
      gstInfo: existingSaved.gstInfo || flowPayload.gstInfo,
      specialAssistance: existingSaved.specialAssistance || flowPayload.specialAssistance,
      couponCode: existingSaved.couponCode || flowPayload.couponCode,
    };
    writeFlightBookingFlowState(mergedPayload);
    navigate("/flight/passenger-details", { state: mergedPayload });
  };

  const closeBookingModal = () => {
    if (isBookingSubmitting) {
      return;
    }
    setBookingFlightId(null);
    setBookingError("");
  };

  const validateBookingForm = () => {
    if (!bookingForm.passengerName.trim()) {
      return "Passenger name is required.";
    }

    if (!bookingForm.passengerPhone.trim()) {
      return "Passenger phone is required.";
    }

    const adults = Number(bookingForm.adults);
    const children = Number(bookingForm.children);
    const infants = Number(bookingForm.infants);

    if (adults < 0 || children < 0 || infants < 0) {
      return "Adults, children, and infants cannot be negative.";
    }

    if (adults + children <= 0) {
      return "At least one adult or child is required for seat booking.";
    }

    if ((children > 0 || infants > 0) && adults < 1) {
      return "At least one adult is required when children or infants are present.";
    }

    if (infants > adults) {
      return "Infants cannot exceed adults.";
    }

    if (!bookingForm.travelClass) {
      return "Please select a travel class.";
    }

    return "";
  };

  const handleBookingSubmit = async (event) => {
    event.preventDefault();

    if (!activeBookingFlight) {
      return;
    }

    const validationMessage = validateBookingForm();
    if (validationMessage) {
      setBookingError(validationMessage);
      return;
    }

    setIsBookingSubmitting(true);
    setBookingError("");

    try {
      handleStartBookingJourney(activeBookingFlight);
    } catch (error) {
      setBookingError(error.message || "Unable to complete booking.");
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  return (
    <main className={`flight-results-page${isLoadingFlights ? " is-loading" : ""}`}>
      {isLoadingFlights && (
        <FlightLoadingScreen
          key={location.search}
          fromCode={fromCode}
          toCode={toCode}
          fromCity={fromCity}
          toCity={toCity}
          source={fromCode}
          dest={toCode}
          sourceCity={fromCity}
          destinationCity={toCity}
        />
      )}
      <div className="flight-results-shell">
        <section className="flight-search-hero">
          <div className="flight-hero-wallpaper-overlay" />
          <div className="flight-hero-content-wrapper" style={{ width: '100%', maxWidth: 'none', margin: 0, boxSizing: 'border-box' }}>
            <div className="flight-hero-top-row" style={{ display: 'flex', justifyContent: 'center', width: '100%', marginBottom: '8px' }}>
              <div className="flight-trip-types">
                <button
                  type="button"
                  className={`flight-trip-chip ${modifyForm.tripType === "oneway" ? "active" : ""}`}
                  onClick={() => setModifyForm((prev) => ({ ...prev, tripType: "oneway" }))}
                >
                  One Way
                </button>
                <button
                  type="button"
                  className={`flight-trip-chip ${modifyForm.tripType === "twoway" ? "active" : ""}`}
                  onClick={() => setModifyForm((prev) => ({ ...prev, tripType: "twoway" }))}
                >
                  Round Trip
                </button>
                <button
                  type="button"
                  className={`flight-trip-chip ${modifyForm.tripType === "multicity" ? "active" : ""}`}
                  onClick={() => setModifyForm((prev) => ({ ...prev, tripType: "multicity" }))}
                >
                  Multi City
                </button>
              </div>
            </div>

            <form
              className="flight-discover-searchbar"
              style={{ width: '100%', maxWidth: 'none', boxSizing: 'border-box', display: 'flex' }}
              onSubmit={(e) => {
                e.preventDefault();
                handleApplyModifySearch();
              }}
            >
              {/* FROM FIELD */}
              <div className="flight-discover-searchcell flight-discover-from-cell" style={{ flex: '1 1 0', minWidth: 0 }}>
                <PlaceAutocomplete
                  label="FROM"
                  sublabel="ORIGIN AIRPORT"
                  value={modifyForm.source}
                  onChange={(nextValue) =>
                    setModifyForm((previous) => ({
                      ...previous,
                      source: nextValue,
                    }))
                  }
                  tripType="flight"
                  field="source"
                  placeholder="Enter source city"
                  isInline={true}
                />
              </div>

              {/* SWAP BUTTON (Centred cleanly in flex layout between FROM and TO without overlap) */}
              <div className="flight-discover-swap-wrapper">
                <button
                  type="button"
                  className="flight-discover-swap"
                  onClick={handleSwapModifyCities}
                  aria-label="Swap source and destination"
                >
                  <ArrowLeftRight size={14} color="#ff0000" />
                </button>
              </div>

              {/* TO FIELD */}
              <div className="flight-discover-searchcell flight-discover-to-cell" style={{ flex: '1 1 0', minWidth: 0 }}>
                <PlaceAutocomplete
                  label="TO"
                  sublabel="DESTINATION AIRPORT"
                  value={modifyForm.destination}
                  onChange={(nextValue) =>
                    setModifyForm((previous) => ({
                      ...previous,
                      destination: nextValue,
                    }))
                  }
                  tripType="flight"
                  field="destination"
                  placeholder="Enter destination city"
                  isInline={true}
                />
              </div>

              {/* TIMELINE / DEPARTURE (+ RETURN) FIELD */}
              <div className="flight-discover-searchcell with-divider" style={{ flex: '1 1 0', minWidth: 0, cursor: 'pointer', position: 'relative' }}
                onClick={() => setActiveDatePicker("flight-discover-dep-date")}
              >
                <div style={{ display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0 }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#000000', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                    TIMELINE
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CalendarRange size={14} color="#000000" style={{ flexShrink: 0 }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span
                        style={{ cursor: "pointer", color: '#000000', fontWeight: 400, fontSize: '13px', whiteSpace: 'nowrap', display: 'inline-block' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveDatePicker("flight-discover-dep-date");
                        }}
                      >
                        {formatFlightPillDate(modifyForm.departureDate).date}
                      </span>
                      {modifyForm.tripType === "twoway" && (
                        <>
                          <span style={{ color: '#000000', fontWeight: 700 }}>-</span>
                          <span
                            style={{ cursor: "pointer", color: '#000000', fontWeight: 400, fontSize: '13px', whiteSpace: 'nowrap', display: 'inline-block' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveDatePicker("flight-discover-ret-date");
                            }}
                          >
                            {formatFlightPillDate(modifyForm.returnDate).date}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <span style={{ fontSize: '12px', color: '#475569', fontWeight: 500, letterSpacing: '0.01em', textTransform: 'capitalize' }}>
                    {modifyForm.tripType === "twoway" ? "Round trip" : (getWeekday(modifyForm.departureDate) || formatFlightPillDate(modifyForm.departureDate).day)}
                  </span>
                  <CustomDatePicker
                    isOpen={activeDatePicker === "flight-discover-dep-date"}
                    onClose={() => setActiveDatePicker(null)}
                    value={modifyForm.departureDate}
                    from={modifyForm.source}
                    to={modifyForm.destination}
                    travelClass={modifyForm.cabinClass || modifyForm.travelClass || "Economy"}
                    adults={modifyForm.adults}
                    children={modifyForm.children}
                    infants={modifyForm.infants}
                    isFlight={true}
                    onChange={(val) => {
                      setModifyForm((previous) => ({
                        ...previous,
                        departureDate: val,
                      }));
                      setActiveDatePicker(null);
                    }}
                  />
                  {modifyForm.tripType === "twoway" && (
                    <CustomDatePicker
                      isOpen={activeDatePicker === "flight-discover-ret-date"}
                      onClose={() => setActiveDatePicker(null)}
                      value={modifyForm.returnDate}
                      from={modifyForm.destination}
                      to={modifyForm.source}
                      minDate={modifyForm.departureDate}
                      travelClass={modifyForm.cabinClass || modifyForm.travelClass || "Economy"}
                      adults={modifyForm.adults}
                      children={modifyForm.children}
                      infants={modifyForm.infants}
                      isFlight={true}
                      onChange={(val) => {
                        setModifyForm((previous) => ({
                          ...previous,
                          returnDate: val,
                        }));
                        setActiveDatePicker(null);
                      }}
                    />
                  )}
                </div>
              </div>

              {/* TRAVELLERS & CABIN CLASS FIELD */}
              <div
                className="flight-discover-searchcell with-divider"
                ref={travellersRef}
                style={{ flex: '1 1 0', minWidth: 0, cursor: 'pointer' }}
                onClick={() => setShowTravellersDropdown((prev) => !prev)}
              >
                <div style={{ display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0 }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#000000', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                    TRAVELLERS &amp; CLASS
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Users size={14} color="#000000" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '13px', fontWeight: 400, color: '#000000', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {currentTravellerCounts.adults + currentTravellerCounts.children + currentTravellerCounts.infants} Traveller{(currentTravellerCounts.adults + currentTravellerCounts.children + currentTravellerCounts.infants) > 1 ? 's' : ''}, {modifyForm.cabinClass || "All cabins"}
                    </span>
                  </div>
                  <span style={{ fontSize: '12px', color: '#475569', fontWeight: 500, letterSpacing: '0.01em' }}>
                    Cabin &amp; Seats
                  </span>
                </div>

                {showTravellersDropdown && (
                  <div
                    className="flight-travellers-popover"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flight-counter-row">
                      <div className="flight-counter-label">
                        <strong>Adults</strong>
                        <span>12+ years</span>
                      </div>
                      <div className="flight-counter-actions">
                        <button
                          type="button"
                          onClick={() => updateTravellerCount("adults", -1)}
                          disabled={currentTravellerCounts.adults <= 1}
                        >
                          <Minus size={14} />
                        </button>
                        <span>{currentTravellerCounts.adults}</span>
                        <button
                          type="button"
                          onClick={() => updateTravellerCount("adults", 1)}
                          disabled={currentTravellerCounts.adults >= 9}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="flight-counter-row">
                      <div className="flight-counter-label">
                        <strong>Children</strong>
                        <span>2 - 11 years</span>
                      </div>
                      <div className="flight-counter-actions">
                        <button
                          type="button"
                          onClick={() => updateTravellerCount("children", -1)}
                          disabled={currentTravellerCounts.children <= 0}
                        >
                          <Minus size={14} />
                        </button>
                        <span>{currentTravellerCounts.children}</span>
                        <button
                          type="button"
                          onClick={() => updateTravellerCount("children", 1)}
                          disabled={currentTravellerCounts.children >= 8}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="flight-counter-row">
                      <div className="flight-counter-label">
                        <strong>Infants</strong>
                        <span>Under 2 years</span>
                      </div>
                      <div className="flight-counter-actions">
                        <button
                          type="button"
                          onClick={() => updateTravellerCount("infants", -1)}
                          disabled={currentTravellerCounts.infants <= 0}
                        >
                          <Minus size={14} />
                        </button>
                        <span>{currentTravellerCounts.infants}</span>
                        <button
                          type="button"
                          onClick={() => updateTravellerCount("infants", 1)}
                          disabled={currentTravellerCounts.infants >= currentTravellerCounts.adults}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="flight-class-select-row">
                      <label>Cabin Class</label>
                      <select
                        value={modifyForm.cabinClass}
                        onChange={(e) => setModifyForm((prev) => ({ ...prev, cabinClass: e.target.value }))}
                      >
                        {TRAVEL_CLASS_ORDER.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      className="flight-popover-done-btn"
                      onClick={() => setShowTravellersDropdown(false)}
                    >
                      Done
                    </button>
                  </div>
                )}
              </div>

              {/* SEARCH BUTTON */}
              <button
                type="button"
                className="flight-discover-searchbutton"
                onClick={handleApplyModifySearch}
              >
                <Search size={18} />
                <span>Modify Search</span>
              </button>
            </form>
          </div>
        </section>

        {searchError && (
          <div className="search-feedback error">
            <XCircle size={16} />
            <span>{searchError}</span>
          </div>
        )}

        {bookingSuccess && (
          <div className="search-feedback success">
            <CheckCircle2 size={16} />
            <span>{bookingSuccess}</span>
          </div>
        )}

        {/* ── STEPPER PROGRESS HEADER (STAGE 1: FLIGHT SELECTION) ── */}
        <FlightStepperHeader currentStage={1} />

        <div className="results-layout">
          <aside className="filters-rail">
            <header className="flights-count">
              <strong>{flightsFoundCount} Flights Found.</strong>
              <button
                type="button"
                className="reset-flight-filters-btn"
                onClick={handleResetAllFilters}
                title="Reset all filters"
                aria-label="Reset all filters"
              >
                <RotateCcw size={12} strokeWidth={2.4} />
                <span>Reset</span>
              </button>
            </header>

            {/* 1. Price */}
            <section className="filter-group">
              <h3>
                <IndianRupee size={17} />
                <span>Price</span>
              </h3>
              <div className="range-head">
                <span>{formatCurrency(fareBounds.min)}</span>
                <span>{formatCurrency(priceRange.max > 0 ? priceRange.max : fareBounds.max)}</span>
              </div>
              <FlightSingleRangeSlider
                min={fareBounds.min}
                max={fareBounds.max}
                value={priceRange.max > 0 ? priceRange.max : fareBounds.max}
                disabled={fareBounds.min === fareBounds.max}
                onChange={(val) => setPriceRange({ min: fareBounds.min, max: val })}
                ariaLabel="Maximum flight fare"
              />
            </section>

            {/* 2. Duration */}
            <section className="filter-group">
              <h3><Clock3 size={17} /><span>Duration</span></h3>
              <div className="range-head">
                <span>{durationLabel(durationBounds.min)}</span>
                <span>{durationLabel(durationRange.max > 0 ? durationRange.max : durationBounds.max)}</span>
              </div>
              <FlightSingleRangeSlider
                min={durationBounds.min}
                max={durationBounds.max}
                value={durationRange.max > 0 ? durationRange.max : durationBounds.max}
                disabled={durationBounds.min === durationBounds.max}
                onChange={(val) => setDurationRange({ min: durationBounds.min, max: val })}
                ariaLabel="Maximum flight duration"
              />
            </section>

            {/* 3. Stops */}
            <section className="filter-group">
              <h3>
                <MapPin size={17} />
                <span>Stops</span>
              </h3>
              {STOP_FILTERS.map((stop) => (
                <label className="check-row" key={stop.key}>
                  <input
                    type="checkbox"
                    checked={Boolean(stopFilters[stop.key])}
                    onChange={() => toggleStopFilter(stop.key)}
                  />
                  <span>{stop.label}</span>
                </label>
              ))}
            </section>

            {/* 4. Fare Type */}
            <section className="filter-group">
              <h3>
                <MapPin size={17} />
                <span>Fare Type</span>
              </h3>
              {FARE_TYPE_FILTERS.map((fareType) => (
                <label className="check-row" key={fareType.key}>
                  <input
                    type="checkbox"
                    checked={Boolean(fareTypeFilters[fareType.key])}
                    onChange={() => toggleFareType(fareType.key)}
                  />
                  <span>{fareType.label}</span>
                </label>
              ))}
            </section>

            {/* 5. Airlines */}
            <section className="filter-group">
              <h3>
                <Plane size={17} />
                <span>Airlines</span>
              </h3>
              {availableAirlines.length === 0 ? (
                <p className="empty-filter-state">No airline data yet.</p>
              ) : (
                availableAirlines.map((name) => (
                  <label className="check-row" key={name}>
                    <input
                      type="checkbox"
                      checked={Boolean(airlineFilters[name])}
                      onChange={() => toggleAirline(name)}
                    />
                    <span>{name}</span>
                  </label>
                ))
              )}
            </section>

            {/* 6. Cabin Class */}
            <section className="filter-group">
              <h3>
                <Armchair size={17} />
                <span>Cabin Class</span>
              </h3>
              {CABIN_CLASS_FILTERS.map((item) => {
                const count = flights.filter((f) => {
                  const flightClass = f.className || f.cabinClass || "Economy";
                  const supportedClasses = Array.isArray(f.supportedTravelClasses) ? f.supportedTravelClasses : [];
                  const optionClasses = Array.isArray(f.classOptions) ? f.classOptions.map((opt) => opt.travelClass) : [];
                  return flightClass === item.key || supportedClasses.includes(item.key) || optionClasses.includes(item.key);
                }).length;
                return (
                  <label className="check-row" key={item.key}>
                    <input
                      type="checkbox"
                      checked={Boolean(cabinClassFilters[item.key])}
                      onChange={() => toggleCabinClassFilter(item.key)}
                    />
                    <span>{item.label} {count > 0 ? `(${count})` : ""}</span>
                  </label>
                );
              })}
            </section>
          </aside>

          <section className="results-column" style={{ paddingBottom: tripType === "twoway" ? "100px" : "20px" }}>




            {(() => {
              const { cheapest: cheapestFlight, fastest: fastestFlight, nonStop: cheapestNonStopFlight } = flightSummaries;

              const formatDuration = (mins) => {
                const h = Math.floor(mins / 60);
                const m = mins % 60;
                return `${h}h ${m}m`;
              };

              return (
                <div className="modern-metrics-sort-container">
                  <div className="top-metrics-row">
                    <button
                      type="button"
                      className={`metric-chip ${activeSortCriteria.includes("price") ? "active" : ""}`}
                      onClick={() => handleToggleSortCriterion("price")}
                      title="Sort by lowest fare"
                    >
                      <div className="metric-icon-box"><LineChart size={18} /></div>
                      <div className="metric-content">
                        <span className="metric-title">CHEAPEST</span>
                        <div className="metric-value">
                          <strong>{cheapestFlight ? `₹${new Intl.NumberFormat("en-IN").format(cheapestFlight.fare)}` : "--"}</strong>
                          <span className="metric-sub">{cheapestFlight ? formatDuration(cheapestFlight.durationMinutes) : ""}</span>
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      className={`metric-chip ${activeSortCriteria.includes("duration") ? "active" : ""}`}
                      onClick={() => handleToggleSortCriterion("duration")}
                      title="Sort by shortest flight duration"
                    >
                      <div className="metric-icon-box"><Clock size={18} /></div>
                      <div className="metric-content">
                        <span className="metric-title">FASTEST</span>
                        <div className="metric-value">
                          <strong>{fastestFlight ? `₹${new Intl.NumberFormat("en-IN").format(fastestFlight.fare)}` : "--"}</strong>
                          <span className="metric-sub">{fastestFlight ? formatDuration(fastestFlight.durationMinutes) : ""}</span>
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      className={`metric-chip ${stopFilters.nonStop && !stopFilters.oneStop ? "active" : ""}`}
                      onClick={() => {
                        if (stopFilters.nonStop && !stopFilters.oneStop) {
                          setStopFilters({ nonStop: true, oneStop: true });
                        } else {
                          setStopFilters({ nonStop: true, oneStop: false });
                        }
                      }}
                      title="Filter for Non-Stop flights"
                    >
                      <div className="metric-icon-box"><ArrowRight size={18} /></div>
                      <div className="metric-content">
                        <span className="metric-title">NON STOP</span>
                        <div className="metric-value">
                          <strong>{cheapestNonStopFlight ? `₹${new Intl.NumberFormat("en-IN").format(cheapestNonStopFlight.fare)}` : "--"}</strong>
                          <span className="metric-sub">{cheapestNonStopFlight ? formatDuration(cheapestNonStopFlight.durationMinutes) : ""}</span>
                        </div>
                      </div>
                    </button>
                  </div>

                  <div className="bottom-sort-row">
                    <strong className="sort-by-label">SORT BY</strong>
                    <div className="sort-pills">
                      {SORT_OPTIONS.map(({ key, label, Icon }) => {
                        const isSelected = activeSortCriteria.includes(key);
                        const priorityIndex = isSelected ? activeSortCriteria.indexOf(key) + 1 : null;
                        return (
                          <button
                            key={key}
                            type="button"
                            className={`sort-pill ${isSelected ? "active" : ""}`}
                            onClick={() => handleToggleSortCriterion(key)}
                            aria-pressed={isSelected}
                            title={
                              isSelected
                                ? `Active sort priority #${priorityIndex}. Click to remove.`
                                : `Click to add ${label} to active sort.`
                            }
                          >
                            <Icon size={14} />
                            <span>{label}</span>
                            {isSelected && activeSortCriteria.length > 1 && (
                              <span className="sort-priority-badge">{priorityIndex}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flights-found-badge">
                      <Plane size={13} />
                      <span>
                        <strong>{flightsFoundCount}</strong> flight{flightsFoundCount !== 1 ? "s" : ""} found
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="flight-list">
              {sortedFlights.length === 0 ? (
                <div className="no-results" style={{ textAlign: "center", padding: "40px 20px" }}>
                  <PlaneTakeoff size={36} color="#d32f2f" style={{ marginBottom: "12px" }} />
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0f172a", marginBottom: "8px" }}>
                    No flights found for the selected filters.
                  </h3>
                  <p style={{ color: "#64748b", fontSize: "0.88rem", marginBottom: "18px" }}>
                    Try loosening your price, time, duration, or airline filters to see available flights.
                  </p>
                  <button
                    type="button"
                    className="clear-flight-filters"
                    style={{
                      display: "inline-block",
                      padding: "8px 18px",
                      background: "var(--theme-primary, #ff0000)",
                      color: "#ffffff",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      border: "none",
                      cursor: "pointer",
                    }}
                    onClick={handleResetAllFilters}
                  >
                    Clear all filters
                  </button>
                </div>
              ) : (
                (() => {
                  const globalCheapestFlightId = flightSummaries.cheapest?.id;

                  return paginatedFlights.map((flight) => {
                    const isSelectedInTwoWay = tripType === "twoway" && (
                      (twoWayActiveTab === "onward" && selectedOnwardFlightId === flight.id) ||
                      (twoWayActiveTab === "return" && selectedReturnFlightId === flight.id)
                    );
                    const isTooltipActive = activeFareTooltipFlightId === flight.id;
                    const cacheKey = getFlightCacheKey(flight);
                    const quoteData = fareQuoteCache[cacheKey];
                    const summaryMeta = resolveFlightSummaryMetadata(flight, quoteData, tripType, twoWayActiveTab);
                    const flightCardJsx = (
                      <article
                        className={`flight-card-modern ${isSelectedInTwoWay ? "selected-two-way" : ""} ${isTooltipActive ? "with-active-fare-tooltip" : ""}`}
                        key={flight.id}
                        style={isTooltipActive ? { zIndex: 1000, position: "relative", overflow: "visible" } : undefined}
                      >
                        <div className="premium-flight-card-inner">
                          {/* Top Bar */}
                          <div className="premium-top-bar">
                            <div className="premium-airline-info">
                              {flight.logo ? (
                                <img
                                  src={flight.logo}
                                  alt={`${flight.airlineName} logo`}
                                  className="premium-logo"
                                  onError={(event) => { event.currentTarget.style.display = "none"; }}
                                />
                              ) : (
                                <span className="premium-logo premium-logo-fallback" aria-label={`${flight.airlineName || "Airline"} logo unavailable`}>
                                  <Plane size={18} aria-hidden="true" />
                                </span>
                              )}
                              <div className="premium-airline-details">
                                <div className="premium-airline-title-row">
                                  <span className="premium-airline-name">{flight.airlineName}</span>
                                  {globalCheapestFlightId === flight.id && (
                                    <span className="premium-cheapest-badge"><LineChart size={9} /> CHEAPEST</span>
                                  )}
                                </div>
                                <div className="premium-flight-numbers">
                                  {flight.flightNumber}
                                </div>
                              </div>
                            </div>
                            <div className="premium-top-actions">
                              <span className="premium-compact-tag">
                                <CheckCircle2 size={10} /> {flight.isRefundable ? "REFUNDABLE" : "NON-REFUNDABLE"}
                              </span>
                              <span className="premium-compact-tag">
                                <Briefcase size={10} /> {(flight.className || flight.cabinClass || (cabinClass && !cabinClass.toLowerCase().includes("all") ? cabinClass : "ECONOMY")).toUpperCase()}
                              </span>
                            </div>
                          </div>

                          {/* Middle Schedule Row */}
                          <div className="premium-schedule-row">
                            <div className="premium-dept-block">
                              <div className="premium-time-code">
                                <span className="premium-large-time">{flight.departureTime}</span>
                                <span className="premium-time-tag">
                                  {isDayTime(flight.departureTime) ? <><Sun size={9} /> DAY</> : <><Moon size={9} /> NIGHT</>}
                                </span>
                              </div>
                              <CityAirportDisplay
                                cityName={sourceName || flight.sourceName}
                                airportCode={flight.sourceCode}
                                airportName={flight.sourceAirportName}
                                align="left"
                                className="premium-airport-desc"
                              />
                            </div>

                            <div className="premium-duration-block">
                              <span className="premium-duration-text">{flight.duration}</span>
                              <div className="premium-path-line">
                                <div className="premium-circle-start"></div>
                                <div className="premium-solid-line"></div>
                                <ArrowRight size={10} className="premium-arrow-end" />
                              </div>
                              <span className="premium-stops-text">
                                {flight.stops === 0 ? "Non-stop" : `${flight.stops} Stop${flight.connectingAirports && flight.connectingAirports.length > 0 ? ` via ${flight.connectingAirports.join(", ")}` : ""}`}
                              </span>
                            </div>

                            <div className="premium-arr-block">
                              <div className="premium-time-code right">
                                <span className="premium-time-tag">
                                  {isDayTime(flight.arrivalTime) ? <><Sun size={9} /> DAY</> : <><Moon size={9} /> NIGHT</>}
                                </span>
                                <span className="premium-large-time">{flight.arrivalTime}</span>
                                {flight.isNextDay && (
                                  <span style={{ fontSize: "0.62rem", fontWeight: 700, color: "#b45309", background: "#fef3c7", padding: "1px 4px", borderRadius: "4px", marginLeft: "4px" }}>
                                    +1 Day
                                  </span>
                                )}
                              </div>
                              <CityAirportDisplay
                                cityName={destinationName || flight.destinationName}
                                airportCode={flight.destinationCode}
                                airportName={flight.destinationAirportName || flight.destAirportName}
                                align="right"
                                className="premium-airport-desc"
                              />
                            </div>
                          </div>

                          {/* Bottom Metadata & Price / Action Row */}
                          <div className="premium-bottom-compact-row">
                            <div className="premium-baggage-chips">
                              <span className="premium-bag-chip"><Briefcase size={9} /> Check-in: {summaryMeta.checkinBaggage}</span>
                              <span className="premium-bag-chip"><Briefcase size={9} /> Cabin: {summaryMeta.cabinBaggage}</span>
                              <span className="premium-bag-chip"><Armchair size={9} /> Class: {summaryMeta.cabinClass}</span>
                              {summaryMeta.hasValidSeats ? (
                                <span className="premium-bag-chip"><Users size={9} /> Seats: {summaryMeta.availableSeats}</span>
                              ) : (
                                <span className="premium-bag-chip"><Users size={9} /> Seats availability not provided</span>
                              )}
                            </div>

                            <div className="premium-compact-actions">
                              <div className="premium-compact-price-col" style={{ position: "relative" }}>
                                <div className="premium-compact-price">
                                  ₹{new Intl.NumberFormat("en-IN").format(flight.fare)}{" "}
                                  <div
                                    className="fare-info-icon-wrapper"
                                    onMouseEnter={() => setActiveFareTooltipFlightId(flight.id)}
                                    onMouseLeave={() => setActiveFareTooltipFlightId((prev) => (prev === flight.id ? null : prev))}
                                  >
                                    <button
                                      type="button"
                                      className="info-circle-btn"
                                      aria-label="View Fare Breakdown"
                                      onFocus={() => setActiveFareTooltipFlightId(flight.id)}
                                      onBlur={(e) => {
                                        if (!e.currentTarget.parentElement?.contains(e.relatedTarget)) {
                                          setActiveFareTooltipFlightId((prev) => (prev === flight.id ? null : prev));
                                        }
                                      }}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveFareTooltipFlightId((prev) => (prev === flight.id ? null : flight.id));
                                      }}
                                      style={{
                                        background: "transparent",
                                        border: "none",
                                        cursor: "pointer",
                                        padding: "0 2px",
                                        display: "inline-flex",
                                        alignItems: "center"
                                      }}
                                    >
                                      <span className="info-circle" style={{ cursor: "pointer" }}>i</span>
                                    </button>

                                    {activeFareTooltipFlightId === flight.id && (() => {
                                      const breakdown = getFlightFareBreakdown(flight);
                                      return (
                                        <div
                                          className="fare-breakdown-dark-tooltip"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <div className="fare-breakdown-title">
                                            FARE BREAKDOWN
                                          </div>
                                          <div className="fare-breakdown-row">
                                            <span>Base Fare</span>
                                            <span className="fare-breakdown-value">₹{new Intl.NumberFormat("en-IN").format(breakdown.baseFare)}</span>
                                          </div>
                                          <div className="fare-breakdown-row">
                                            <span>Tax</span>
                                            <span className="fare-breakdown-value">₹{new Intl.NumberFormat("en-IN").format(breakdown.tax)}</span>
                                          </div>
                                          <div className="fare-breakdown-divider" />
                                          <div className="fare-breakdown-row fare-breakdown-published-row">
                                            <span>Published fare</span>
                                            <span className="fare-breakdown-value">₹{new Intl.NumberFormat("en-IN").format(breakdown.publishedFare)}</span>
                                          </div>
                                        </div>
                                      );
                                    })()}
                                  </div>
                                </div>
                              </div>

                              {flight.fareOptions?.length > 1 && (
                                <button
                                  type="button"
                                  className="premium-compact-fares-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenFareSelection(flight);
                                  }}
                                >
                                  +{flight.fareOptions.length - 1} Fares
                                </button>
                              )}

                              <button
                                type="button"
                                className={`premium-compact-details-btn ${expandedFlightDetailsId === flight.id ? "active" : ""}`}
                                aria-expanded={expandedFlightDetailsId === flight.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleFlightDetails(flight);
                                }}
                              >
                                {expandedFlightDetailsId === flight.id ? (
                                  <>Hide Details <ChevronUp size={12} /></>
                                ) : (
                                  <>Flight Details <ChevronDown size={12} /></>
                                )}
                              </button>

                              <button
                                type="button"
                                className="premium-compact-select-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleFinalizeFlightSelection(flight);
                                }}
                              >
                                <ArrowRight size={12} /> Select
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Expandable Flight Details Container */}
                        {expandedFlightDetailsId === flight.id && (() => {
                          const cacheKey = getFlightCacheKey(flight);
                          const quoteData = fareQuoteCache[cacheKey];
                          const isLoadingQuote = Boolean(fareQuoteLoadingByFlightId[flight.id]);
                          const quoteError = fareQuoteErrorByFlightId[flight.id];
                          const activeTab = expandedFlightTabByFlightId[flight.id] || "itinerary";
                          const displaySegments = getDisplaySegmentsForFlight(flight, quoteData, tripType, twoWayActiveTab);
                          const fareBreakdown = extractFareBreakdownForDisplay(flight, quoteData);

                          return (
                            <div className="flight-card-expanded-details" onClick={(e) => e.stopPropagation()}>
                              {/* Tabs */}
                              <div className="fcd-tabs">
                                <button
                                  type="button"
                                  className={`fcd-tab-btn ${activeTab === "itinerary" ? "active" : ""}`}
                                  onClick={() => setExpandedFlightTabByFlightId((prev) => ({ ...prev, [flight.id]: "itinerary" }))}
                                >
                                  Flight Itinerary
                                </button>
                                <button
                                  type="button"
                                  className={`fcd-tab-btn ${activeTab === "fare" ? "active" : ""}`}
                                  onClick={() => setExpandedFlightTabByFlightId((prev) => ({ ...prev, [flight.id]: "fare" }))}
                                >
                                  Fare Details
                                </button>
                              </div>

                              {/* Loading Indicator */}
                              {isLoadingQuote && (
                                <div className="fcd-loading-state">
                                  <Loader2 size={16} className="fcd-spin" />
                                  <span>Revalidating live fare and segment details from airline...</span>
                                </div>
                              )}

                              {/* Error State */}
                              {quoteError && (
                                <div className="fcd-error-state">
                                  <div className="fcd-error-msg">
                                    <AlertTriangle size={14} /> {quoteError}
                                  </div>
                                  <button
                                    type="button"
                                    className="fcd-retry-btn"
                                    onClick={(e) => handleRetryFareQuote(e, flight)}
                                  >
                                    Retry
                                  </button>
                                </div>
                              )}

                              {/* Tab Content: Itinerary */}
                              {activeTab === "itinerary" && (
                                <div className="fcd-itinerary-pane">
                                  {displaySegments.map((seg, sIdx) => {
                                    const logo = resolveAirlineLogo(seg.airlineName);
                                    const depTimeParts = formatTimeParts(seg.depTime);
                                    const arrTimeParts = formatTimeParts(seg.arrTime);
                                    const depDateFormatted = formatSegmentDate(seg.depTime, flight.departureDate);
                                    const arrDateFormatted = formatSegmentDate(seg.arrTime, flight.arrivalDate || flight.departureDate);
                                    const originTerminalDisplay = formatTerminal(seg.originTerminal);
                                    const destTerminalDisplay = formatTerminal(seg.destTerminal);

                                    return (
                                      <React.Fragment key={`seg-frag-${sIdx}`}>
                                        <div className="fcd-segment-card">
                                          {/* Top Row: Airline Logo, Name, Flight Number, Segment Indicator */}
                                          <div className="fcd-seg-header">
                                            <div className="fcd-seg-airline-info">
                                              <div className="fcd-seg-logo-box">
                                                {logo ? (
                                                  <img
                                                    src={logo}
                                                    alt={seg.airlineName}
                                                    className="fcd-seg-logo-img"
                                                    onError={(e) => {
                                                      e.currentTarget.style.display = "none";
                                                    }}
                                                  />
                                                ) : (
                                                  <Plane size={14} className="fcd-seg-logo-fallback" />
                                                )}
                                              </div>
                                              <div className="fcd-seg-airline-meta">
                                                <span className="fcd-seg-airline-name">{seg.airlineName}</span>
                                                <span className="fcd-seg-flight-num">
                                                  {seg.airlineCode ? `${seg.airlineCode} ` : ""}{seg.flightNumber}
                                                </span>
                                                {seg.craft && <span className="fcd-seg-craft">· {seg.craft}</span>}
                                              </div>
                                            </div>
                                            <div className="fcd-seg-indicator-badge">
                                              SEGMENT {sIdx + 1}
                                            </div>
                                          </div>

                                          {/* Middle Row: Proper Three-Column Schedule Layout */}
                                          <div className="fcd-seg-schedule">
                                            {/* Left Column – Departure */}
                                            <div className="fcd-seg-col fcd-seg-col--dep">
                                              <div className="fcd-seg-time-box">
                                                <span className="fcd-seg-time-val">{depTimeParts.time}</span>
                                                {depTimeParts.ampm && <span className="fcd-seg-ampm">{depTimeParts.ampm}</span>}
                                              </div>
                                              <CityAirportDisplay
                                                cityName={seg.originCity}
                                                airportCode={seg.originAirportCode || seg.originCode}
                                                airportName={seg.originAirportName}
                                                align="left"
                                                className="fcd-seg-place-row"
                                                cityClassName="fcd-seg-city-name"
                                              />
                                              <div className="fcd-seg-date-val">
                                                <CalendarDays size={11} className="fcd-seg-cal-icon" />
                                                <span>{depDateFormatted}</span>
                                              </div>
                                              <div className="fcd-seg-airport-fullname">{seg.originAirportName}</div>
                                              {originTerminalDisplay && (
                                                <div className="fcd-seg-terminal-badge">
                                                  {originTerminalDisplay}
                                                </div>
                                              )}
                                            </div>

                                            {/* Center Column – Route & Duration */}
                                            <div className="fcd-seg-col fcd-seg-col--center">
                                              <span className="fcd-seg-duration-pill">
                                                <Clock size={11} /> {seg.durationText}
                                              </span>
                                              <div className="fcd-seg-route-track">
                                                <div className="fcd-seg-track-dot start" />
                                                <div className="fcd-seg-track-line" />
                                                <div className="fcd-seg-track-plane">
                                                  <Plane size={13} style={{ transform: "rotate(90deg)" }} />
                                                </div>
                                                <div className="fcd-seg-track-dot end" />
                                              </div>
                                              <span className="fcd-seg-nonstop-label">Non-stop</span>
                                            </div>

                                            {/* Right Column – Arrival */}
                                            <div className="fcd-seg-col fcd-seg-col--arr">
                                              <div className="fcd-seg-time-box">
                                                <span className="fcd-seg-time-val">{arrTimeParts.time}</span>
                                                {arrTimeParts.ampm && <span className="fcd-seg-ampm">{arrTimeParts.ampm}</span>}
                                              </div>
                                              <CityAirportDisplay
                                                cityName={seg.destCity}
                                                airportCode={seg.destAirportCode || seg.destCode}
                                                airportName={seg.destAirportName}
                                                align="right"
                                                className="fcd-seg-place-row"
                                                cityClassName="fcd-seg-city-name"
                                              />
                                              <div className="fcd-seg-date-val">
                                                <CalendarDays size={11} className="fcd-seg-cal-icon" />
                                                <span>{arrDateFormatted}</span>
                                              </div>
                                              <div className="fcd-seg-airport-fullname">{seg.destAirportName}</div>
                                              {destTerminalDisplay && (
                                                <div className="fcd-seg-terminal-badge">
                                                  {destTerminalDisplay}
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        </div>

                                        {/* Connection / Layover Indicator Between Segment Cards */}
                                        {sIdx < displaySegments.length - 1 && (
                                          <div className="fcd-connection-separator">
                                            <div className="fcd-connection-card">
                                              <div className="fcd-connection-pill">
                                                <Clock size={13} className="fcd-connection-icon" />
                                                <span className="fcd-connection-title">
                                                  CONNECTION AT {String(seg.destCity || seg.destCode).toUpperCase()} ({seg.destCode})
                                                </span>
                                                <span className="fcd-connection-dot">•</span>
                                                <span className="fcd-connection-layover">
                                                  LAYOVER: <strong>{seg.layover || "Connecting flight"}</strong>
                                                </span>
                                              </div>
                                              {seg.terminalChange && (
                                                <span className="fcd-connection-terminal">
                                                  {seg.terminalChange}
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                        )}
                                      </React.Fragment>
                                    );
                                  })}
                                </div>
                              )}

                              {/* Tab Content: Fare Details */}
                              {activeTab === "fare" && (
                                <div className="fcd-fare-pane">
                                  <div className="fcd-fare-grid">
                                    <div className="fcd-fare-item">
                                      <span>Base Fare</span>
                                      <strong>₹{new Intl.NumberFormat("en-IN").format(fareBreakdown.baseFare)}</strong>
                                    </div>
                                    <div className="fcd-fare-item">
                                      <span>Taxes & Surcharges</span>
                                      <strong>₹{new Intl.NumberFormat("en-IN").format(fareBreakdown.tax)}</strong>
                                    </div>
                                    {fareBreakdown.yqTax > 0 && (
                                      <div className="fcd-fare-item">
                                        <span>Fuel Surcharge (YQ)</span>
                                        <strong>₹{new Intl.NumberFormat("en-IN").format(fareBreakdown.yqTax)}</strong>
                                      </div>
                                    )}
                                    {fareBreakdown.otherCharges > 0 && (
                                      <div className="fcd-fare-item">
                                        <span>Other Charges</span>
                                        <strong>₹{new Intl.NumberFormat("en-IN").format(fareBreakdown.otherCharges)}</strong>
                                      </div>
                                    )}
                                    <div className="fcd-fare-divider" />
                                    <div className="fcd-fare-item fcd-fare-item--total">
                                      <span>Published Fare</span>
                                      <strong className="fcd-fare-total-val">
                                        ₹{new Intl.NumberFormat("en-IN").format(fareBreakdown.publishedFare)}
                                      </strong>
                                    </div>
                                    {fareBreakdown.offeredFare > 0 && fareBreakdown.offeredFare !== fareBreakdown.publishedFare && (
                                      <div className="fcd-fare-item fcd-fare-item--offered">
                                        <span>Total Offered Fare</span>
                                        <strong>₹{new Intl.NumberFormat("en-IN").format(fareBreakdown.offeredFare)}</strong>
                                      </div>
                                    )}
                                  </div>

                                  {/* Passenger Breakdown Table */}
                                  {fareBreakdown.passengerBreakdown?.length > 0 && (
                                    <div className="fcd-pax-table-wrapper">
                                      <div className="fcd-pax-title">Passenger Fare Breakdown</div>
                                      <table className="fcd-pax-table">
                                        <thead>
                                          <tr>
                                            <th>Type</th>
                                            <th>Count</th>
                                            <th>Base Fare</th>
                                            <th>Taxes</th>
                                            <th>Total</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {fareBreakdown.passengerBreakdown.map((pax, pIdx) => (
                                            <tr key={`fcd-pax-${pIdx}`}>
                                              <td><strong>{pax.type}</strong></td>
                                              <td>{pax.count}</td>
                                              <td>₹{new Intl.NumberFormat("en-IN").format(pax.baseFare)}</td>
                                              <td>₹{new Intl.NumberFormat("en-IN").format(pax.tax)}</td>
                                              <td><strong>₹{new Intl.NumberFormat("en-IN").format(pax.total)}</strong></td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {Array.isArray(flight.fullMultiSectorSegments) && flight.fullMultiSectorSegments.length > 1 && (
                          <div style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0", padding: "10px 18px", display: "flex", flexDirection: "column", gap: "6px" }}>
                            <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <span>All Flights in this Multi-City Journey ({flight.fullMultiSectorSegments.length} Sectors)</span>
                              <span style={{ color: "#ff0000", fontWeight: 800 }}>Total Combined Fare: ₹{new Intl.NumberFormat("en-IN").format(flight.fare)}</span>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: `repeat(${flight.fullMultiSectorSegments.length}, minmax(0, 1fr))`, gap: "8px" }}>
                              {flight.fullMultiSectorSegments.map((sec, secIdx) => (
                                <div key={`mc-sec-${secIdx}`} style={{ background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", padding: "6px 10px", fontSize: "0.78rem" }}>
                                  <div style={{ fontWeight: 800, color: "#ff0000", fontSize: "0.7rem" }}>LEG {secIdx + 1}</div>
                                  <strong style={{ color: "#0f172a", fontSize: "0.82rem" }}>{sec.sourceCode} ➔ {sec.destinationCode}</strong>
                                  <div style={{ color: "#64748b", fontSize: "0.72rem" }}>{sec.airline} ({sec.flightNumber})</div>
                                  <div style={{ color: "#334155", fontSize: "0.72rem", marginTop: "2px", fontWeight: 600 }}>
                                    {formatFlightTime(sec.departureTime)} ➔ {formatFlightTime(sec.arrivalTime)}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      </article>
                    );

                    return flightCardJsx;
                  });
                })()
              )}
              {totalPages > 1 && (
                <div style={{ marginTop: "20px", display: "flex", justifyContent: "center" }}>
                  <BookingPagination
                    page={validCurrentPage}
                    pageCount={totalPages}
                    onChange={(p) => setCurrentPage(p)}
                  />
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {((tripType === "twoway" && returnFlights.length > 0) || tripType === "multicity") && (
        <div style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "#090d16",
          color: "#ffffff",
          padding: "10px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 9999,
          boxShadow: "0 -8px 32px rgba(0, 0, 0, 0.45)",
          borderTop: "3px solid #ff0000",
          backdropFilter: "blur(12px)",
          gap: "16px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", overflowX: "auto", flexShrink: 1 }}>
            {tripType === "twoway" && returnFlights.length > 0 && (
              <>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "6px 12px",
                    borderRadius: "8px",
                    background: twoWayActiveTab === "onward" ? "rgba(225, 29, 72, 0.2)" : "rgba(255, 255, 255, 0.05)",
                    border: twoWayActiveTab === "onward" ? "1.5px solid #ff0000" : "1px solid rgba(255, 255, 255, 0.1)",
                    cursor: "pointer"
                  }}
                  onClick={() => setTwoWayActiveTab("onward")}
                >
                  <div style={{ background: "#ff0000", color: "#ffffff", padding: "4px 8px", borderRadius: "5px", fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.5px", flexShrink: 0 }}>
                    1. ONWARD
                  </div>
                  <div>
                    <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "#ffffff", whiteSpace: "nowrap" }}>
                      {selectedOnwardFlightObj ? `${selectedOnwardFlightObj.airline} (${selectedOnwardFlightObj.sourceCode || sourceName} → ${selectedOnwardFlightObj.destinationCode || destinationName})` : "Select Onward Flight"}
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "#cbd5e1", fontWeight: 600, marginTop: "1px", whiteSpace: "nowrap" }}>
                      {selectedOnwardFlightObj ? `Depart ${selectedOnwardFlightObj.departureTime || "--:--"} | ₹${new Intl.NumberFormat("en-IN").format(selectedOnwardFlightObj.fare)}` : "Not selected"}
                    </div>
                  </div>
                </div>

                <div style={{ width: "1px", height: "30px", background: "#334155", flexShrink: 0 }} />

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "6px 12px",
                    borderRadius: "8px",
                    background: twoWayActiveTab === "return" ? "rgba(220, 30, 38, 0.2)" : "rgba(255, 255, 255, 0.05)",
                    border: twoWayActiveTab === "return" ? "1.5px solid #ff0000" : "1px solid rgba(255, 255, 255, 0.1)",
                    cursor: "pointer"
                  }}
                  onClick={() => setTwoWayActiveTab("return")}
                >
                  <div style={{ background: "#ff0000", color: "#ffffff", padding: "4px 8px", borderRadius: "5px", fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.5px", flexShrink: 0 }}>
                    2. RETURN
                  </div>
                  <div>
                    <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "#ffffff", whiteSpace: "nowrap" }}>
                      {selectedReturnFlightObj ? `${selectedReturnFlightObj.airline} (${selectedReturnFlightObj.sourceCode || destinationName} → ${selectedReturnFlightObj.destinationCode || sourceName})` : "Select Return Flight"}
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "#cbd5e1", fontWeight: 600, marginTop: "1px", whiteSpace: "nowrap" }}>
                      {selectedReturnFlightObj ? `Depart ${selectedReturnFlightObj.departureTime || "--:--"} | ₹${new Intl.NumberFormat("en-IN").format(selectedReturnFlightObj.fare)}` : "Not selected"}
                    </div>
                  </div>
                </div>
              </>
            )}

            {tripType === "multicity" && (parsedMultiCityLegs.length > 0 ? parsedMultiCityLegs : apiFlights).map((rawLeg, index) => {
              const legArray = Array.isArray(apiFlights[index]) ? apiFlights[index] : (Array.isArray(apiFlights) && apiFlights.length > 0 && Array.isArray(apiFlights[0]) ? [] : (Array.isArray(apiFlights) ? apiFlights : []));
              const selectedId = selectedMultiCityFlightIds[index];
              const selectedObj = safeFindFlight(legArray, selectedId);
              const isActive = multiCityActiveTab === index;

              const legInfo = parsedMultiCityLegs[index] || rawLeg || {};
              const displayAirline = selectedObj?.airline || "Select Flight";
              const displaySrc = cityCode(selectedObj?.sourceCode || legInfo.from || legInfo.fromCity || legInfo.source || "");
              const displayDest = cityCode(selectedObj?.destinationCode || legInfo.to || legInfo.toCity || legInfo.destination || "");
              const displayTime = selectedObj?.departureTime || legInfo.date || legInfo.departureDate || "--:--";
              const displayFare = selectedObj?.fare;

              return (
                <div key={`mc-tab-${index}`} style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "6px 12px",
                      borderRadius: "8px",
                      background: isActive ? "rgba(225, 29, 72, 0.2)" : "rgba(255, 255, 255, 0.05)",
                      border: isActive ? "1.5px solid #ff0000" : "1px solid rgba(255, 255, 255, 0.1)",
                      cursor: "pointer"
                    }}
                    onClick={() => {
                      setMultiCityActiveTab(index);
                    }}
                  >
                    <div style={{ background: isActive ? "#ff0000" : "#334155", color: "#ffffff", padding: "4px 8px", borderRadius: "5px", fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.5px", flexShrink: 0 }}>
                      {index + 1}. LEG {index + 1}
                    </div>
                    <div>
                      <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "#ffffff", whiteSpace: "nowrap" }}>
                        {selectedObj ? `${displayAirline} (${displaySrc} → ${displayDest})` : "Select Flight"}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "#cbd5e1", fontWeight: 600, marginTop: "1px", whiteSpace: "nowrap" }}>
                        {selectedObj ? `Depart ${displayTime} ${displayFare ? `| ₹${new Intl.NumberFormat("en-IN").format(displayFare)}` : ""}` : "Not selected"}
                      </div>
                    </div>
                  </div>
                  {index < (apiFlights.length > 0 ? apiFlights.length : parsedMultiCityLegs.length) - 1 && (
                    <div style={{ width: "1px", height: "30px", background: "#334155", flexShrink: 0 }} />
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginLeft: "auto", flexShrink: 0 }}>
            <div style={{ textAlign: "right", whiteSpace: "nowrap" }}>
              <span style={{ fontSize: "0.68rem", textTransform: "uppercase", color: "#94a3b8", display: "block", letterSpacing: "0.5px", fontWeight: 700 }}>
                {tripType === "multicity" ? "TOTAL MULTI-CITY FARE" : "TOTAL ROUNDTRIP FARE"}
              </span>
              <strong style={{ fontSize: "1.25rem", color: "#4ade80", fontWeight: 900, textShadow: "0 2px 10px rgba(74, 222, 128, 0.3)" }}>
                ₹{new Intl.NumberFormat("en-IN").format(combinedFare)}
              </strong>
            </div>

            <button
              type="button"
              style={{
                backgroundColor: "#ff0000",
                color: "#ffffff",
                border: "2px solid #f43f5e",
                borderRadius: "8px",
                padding: "10px 20px",
                fontSize: "0.9rem",
                fontWeight: 800,
                cursor: "pointer",
                boxShadow: "0 4px 16px rgba(225, 29, 72, 0.4)",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                letterSpacing: "0.4px",
                whiteSpace: "nowrap"
              }}
              onClick={() => {
                if (tripType === "multicity") {
                  // Build all legs from current selections + api flights synchronously
                  const firstLegFlight = safeFindFlight(apiFlights[0], selectedMultiCityFlightIds[0]);
                  if (firstLegFlight) {
                    handleStartBookingJourney(firstLegFlight, null, null, selectedMultiCityFlightIds);
                  }
                } else if (selectedOnwardFlightObj) {
                  // For two-way, pass the currently selected return flight synchronously via ref.
                  // This ensures the latest selected return flight is always used, even if
                  // React state hasn't flushed yet at the time of button click.
                  const returnOverride = latestSelectedReturnFlightRef.current
                    || (selectedReturnFlightId
                      ? returnFlights.find(f => f.id === selectedReturnFlightId)
                      : null)
                    || (returnFlights.length > 0 ? returnFlights[0] : null);
                  handleStartBookingJourney(
                    selectedOnwardFlightObj,
                    selectedOnwardFlightObj.fare,
                    selectedOnwardFlightObj.className,
                    null,
                    returnOverride
                  );
                }
              }}
            >
              Continue to Traveller Details →
            </button>
          </div>
        </div>
      )}

      {activeBookingFlight && (
        <div className="booking-modal-backdrop" onClick={closeBookingModal}>
          <div
            className="booking-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="booking-modal-header">
              <div>
                <h3>
                  Book {activeBookingFlight.airlineName} (
                  {activeBookingFlight.flightNumber})
                </h3>
                <p>
                  {activeBookingFlight.sourceCode} →{" "}
                  {activeBookingFlight.destinationCode} |{" "}
                  {activeBookingFlight.departDate} at{" "}
                  {activeBookingFlight.departureTime}
                </p>
              </div>
              <button
                type="button"
                className="close-modal-btn"
                onClick={closeBookingModal}
                aria-label="Close booking modal"
              >
                <X size={14} />
              </button>
            </div>

            <form className="booking-form" onSubmit={handleBookingSubmit}>
              <div className="booking-form-grid">
                <div className="booking-form-group">
                  <span>Passenger Name</span>
                  <input
                    type="text"
                    value={bookingForm.passengerName}
                    onChange={(event) =>
                      setBookingForm((previous) => ({
                        ...previous,
                        passengerName: event.target.value,
                      }))
                    }
                    placeholder="Full name"
                  />
                </div>

                <div className="booking-form-group">
                  <span>Phone</span>
                  <input
                    type="tel"
                    value={bookingForm.passengerPhone}
                    onChange={(event) =>
                      setBookingForm((previous) => ({
                        ...previous,
                        passengerPhone: event.target.value,
                      }))
                    }
                    placeholder="Mobile number"
                  />
                </div>

                <div className="booking-form-group">
                  <span>Email (optional)</span>
                  <input
                    type="email"
                    value={bookingForm.passengerEmail}
                    onChange={(event) =>
                      setBookingForm((previous) => ({
                        ...previous,
                        passengerEmail: event.target.value,
                      }))
                    }
                    placeholder="Email address"
                  />
                </div>

                <div className="booking-form-group">
                  <span>Travel Class</span>
                  <select
                    value={bookingForm.travelClass}
                    onChange={(event) =>
                      setBookingForm((previous) => ({
                        ...previous,
                        travelClass: event.target.value,
                      }))
                    }
                  >
                    {activeBookingFlight.supportedTravelClasses.map(
                      (travelClass) => (
                        <option key={travelClass} value={travelClass}>
                          {travelClass}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="booking-form-group small">
                  <span>Adults</span>
                  <input
                    type="number"
                    min={0}
                    max={9}
                    value={bookingForm.adults}
                    onChange={(event) =>
                      setBookingForm((previous) => ({
                        ...previous,
                        adults: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="booking-form-group small">
                  <span>Children</span>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    value={bookingForm.children}
                    onChange={(event) =>
                      setBookingForm((previous) => ({
                        ...previous,
                        children: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="booking-form-group small">
                  <span>Infants</span>
                  <input
                    type="number"
                    min={0}
                    value={bookingForm.infants}
                    onChange={(event) =>
                      setBookingForm((previous) => ({
                        ...previous,
                        infants: event.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              {bookingError && (
                <div className="booking-error">
                  <XCircle size={14} />
                  <span>{bookingError}</span>
                </div>
              )}

              <div className="booking-submit-row">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={closeBookingModal}
                  disabled={isBookingSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={isBookingSubmitting}
                >
                  {isBookingSubmitting ? (
                    <>
                      <Loader2 size={14} className="spin" />
                      Booking...
                    </>
                  ) : (
                    "Confirm Booking"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fare Selection Modal */}
      {activeFareSelectionModal.isOpen && activeFareSelectionModal.flight && (
        <div className="booking-modal-backdrop" onClick={handleCloseFareSelection} style={{ zIndex: 99999 }}>
          <div className="booking-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "780px", width: "94%", maxHeight: "85vh", boxSizing: "border-box", overflow: "hidden", display: "flex", flexDirection: "column", borderRadius: "14px", boxShadow: "0 20px 40px rgba(0, 0, 0, 0.25)" }}>
            <div className="booking-modal-header" style={{ background: "var(--theme-primary, #ff0000)", padding: "12px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", borderRadius: "14px 14px 0 0", flexShrink: 0 }}>
              <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "#ffffff", textTransform: "uppercase" }}>Available Fares</h3>
              <button type="button" onClick={handleCloseFareSelection} style={{ background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.4)", borderRadius: "6px", cursor: "pointer", color: "#ffffff", padding: "4px 10px", display: "flex", alignItems: "center", gap: "6px", fontWeight: 600, fontSize: "0.8rem" }}>
                <X size={15} /> Close
              </button>
            </div>

            <div className="booking-modal-body" style={{ padding: "0", overflowY: "auto", flex: 1, maxHeight: "calc(85vh - 55px)" }}>
              <div style={{ padding: "16px 20px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "0.9rem", color: "#0f172a" }}>
                  <img src={activeFareSelectionModal.flight.logo} alt="airline" style={{ width: "24px", height: "24px", objectFit: "contain" }} />
                  <strong style={{ fontWeight: 800 }}>{activeFareSelectionModal.flight.airlineName} {activeFareSelectionModal.flight.flightNumber}</strong>
                  <span style={{ color: "#cbd5e1" }}>|</span>
                  <span style={{ fontWeight: 600 }}>{activeFareSelectionModal.flight.sourceCode} {activeFareSelectionModal.flight.departureTime} → {activeFareSelectionModal.flight.destinationCode} {activeFareSelectionModal.flight.arrivalTime}</span>
                  <span style={{ color: "#cbd5e1" }}>|</span>
                  <span style={{ color: "#64748b" }}>{activeFareSelectionModal.flight.duration} · {activeFareSelectionModal.flight.stops === 0 ? "Non-stop" : `${activeFareSelectionModal.flight.stops} Stop`}</span>
                </div>
              </div>

              <div style={{ padding: "0 20px 20px 20px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1.5fr 2fr 1.5fr 2fr", gap: "16px", padding: "12px 0", borderBottom: "2px solid #e2e8f0", fontSize: "0.75rem", fontWeight: 800, color: "#475569", textTransform: "uppercase" }}>
                  <div>Fare</div>
                  <div>Baggage</div>
                  <div>Refund</div>
                  <div>Price</div>
                </div>

                {Array.isArray(activeFareSelectionModal.flight.fareOptions) && activeFareSelectionModal.flight.fareOptions.length > 0 ? (
                  activeFareSelectionModal.flight.fareOptions.map((opt, optIdx) => {
                    const optBaggage = opt.fareSegments?.[0]?.Baggage || (activeFareSelectionModal.flight.checkedBagsWeight ? `${activeFareSelectionModal.flight.checkedBagsWeight} ${activeFareSelectionModal.flight.checkedBagsUnit || "kg"}` : "");
                    const optCabinBaggage = opt.fareSegments?.[0]?.CabinBaggage || (activeFareSelectionModal.flight.cabinBagsWeight ? `${activeFareSelectionModal.flight.cabinBagsWeight} ${activeFareSelectionModal.flight.cabinBagsUnit || "kg"}` : "");
                    const dMarkup = opt?.b2cMarkupAmount || activeFareSelectionModal.flight?.b2cMarkupAmount || 0;
                    const dTotal = opt.b2cFinalFare || opt.b2cPublishedFare || opt.offeredFare || 0;
                    let dTax = (opt?.tax || opt?.Fare?.Tax || opt?.fareBreakdown?.Tax || activeFareSelectionModal.flight?.taxPrice || activeFareSelectionModal.flight?.Fare?.Tax || activeFareSelectionModal.flight?.FareBreakdown?.Tax || 0) + dMarkup;
                    let dBaseFare = opt?.baseFare || opt?.Fare?.BaseFare || opt?.fareBreakdown?.BaseFare || activeFareSelectionModal.flight?.baseFarePrice || activeFareSelectionModal.flight?.Fare?.BaseFare || activeFareSelectionModal.flight?.FareBreakdown?.BaseFare || 0;
                    if (dBaseFare === 0 && dTotal > 0) dBaseFare = Math.max(0, dTotal - dTax);

                    return (
                      <div key={optIdx} style={{ display: "grid", gridTemplateColumns: "1.5fr 2fr 1.5fr 2fr", gap: "16px", padding: "16px 0", borderBottom: "1px solid #e2e8f0", alignItems: "center" }}>
                        <div>
                          <div style={{ display: "inline-block", background: "#fee2e2", color: "var(--theme-primary, #ff0000)", padding: "4px 8px", borderRadius: "4px", fontSize: "0.7rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>
                            {opt.source || "FARE"}
                          </div>
                          <div style={{ fontSize: "0.75rem", color: "#475569", textTransform: "uppercase", fontWeight: 600 }}>{activeFareSelectionModal.flight.className || "Cabin not provided"} · {opt.fareSegments?.[0]?.Class || "Fare class not provided"}</div>
                        </div>

                        <div>
                          <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#0f172a" }}>{optBaggage || "Not provided"} check-in</div>
                          <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{optCabinBaggage || "Not provided"} cabin</div>
                        </div>

                        <div>
                          <span style={{ display: "inline-block", background: opt.isRefundable == null ? "#f1f5f9" : opt.isRefundable ? "#dcfce7" : "#fee2e2", color: opt.isRefundable == null ? "#475569" : opt.isRefundable ? "#166534" : "#991b1b", padding: "4px 12px", borderRadius: "12px", fontSize: "0.8rem", fontWeight: 700 }}>
                            {opt.isRefundable == null ? "Refund status unavailable" : opt.isRefundable ? "Refundable" : "Non-Refundable"}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenFareRule({ ...activeFareSelectionModal.flight, resultIndex: opt.resultIndex || opt.ResultIndex || opt.legResultIndex, srdvIndex: opt.srdvIndex, isLcc: opt.isLcc });
                            }}
                            style={{ display: "block", marginTop: "8px", background: "none", border: "none", color: "#2563eb", textDecoration: "underline", cursor: "pointer", fontSize: "0.75rem", fontWeight: 600, padding: 0 }}
                          >
                            View Fare Rules
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              // Since FareDetails modal looks at selectedFareOptionIndexByFlight to calculate prices,
                              // we need to set the index explicitly before opening so it calculates for this exact row.
                              handleSelectFareOption(activeFareSelectionModal.flight.id, optIdx);
                              handleOpenFareDetails({ ...activeFareSelectionModal.flight, resultIndex: opt.resultIndex || opt.ResultIndex || opt.legResultIndex, srdvIndex: opt.srdvIndex, isLcc: opt.isLcc });
                            }}
                            style={{ display: "block", marginTop: "4px", background: "none", border: "none", color: "#2563eb", textDecoration: "underline", cursor: "pointer", fontSize: "0.75rem", fontWeight: 600, padding: 0 }}
                          >
                            View Fare Details
                          </button>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div style={{ textAlign: "right", marginRight: "16px", flex: 1 }}>
                            <div style={{ fontSize: "1.1rem", fontWeight: 900, color: "#0f172a" }}>₹{new Intl.NumberFormat("en-IN").format(opt.b2cFinalFare || opt.b2cPublishedFare || opt.offeredFare)}</div>
                            <div style={{ fontSize: "0.72rem", color: "#e11d48", fontWeight: 700, marginTop: "2px" }}>
                              {(() => {
                                const sRem =
                                  parseValidSeatCount(opt.seatsRemaining) ??
                                  parseValidSeatCount(opt.availableSeats) ??
                                  parseValidSeatCount(opt.SeatsRemaining) ??
                                  parseValidSeatCount(opt.NoOfSeatAvailable) ??
                                  parseValidSeatCount(opt.seatsLeft) ??
                                  parseValidSeatCount(opt.fareSegments?.[0]?.NoOfSeatAvailable) ??
                                  parseValidSeatCount(activeFareSelectionModal.flight.totalAvailableSeats) ??
                                  parseValidSeatCount(activeFareSelectionModal.flight.seats);
                                return sRem ? `${sRem} seat(s) left` : "Seat availability not confirmed";
                              })()}
                            </div>
                          </div>
                          <button
                            type="button"
                            style={{ background: "var(--theme-primary, #ff0000)", color: "#ffffff", border: "none", borderRadius: "6px", padding: "8px 16px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", fontSize: "0.9rem" }}
                            onClick={() => {
                              handleSelectFareOption(activeFareSelectionModal.flight.id, optIdx);
                              const updatedFlight = {
                                ...activeFareSelectionModal.flight,
                                fare: opt.b2cFinalFare || opt.b2cPublishedFare || opt.offeredFare || activeFareSelectionModal.flight.fare,
                                price: opt.b2cFinalFare || opt.b2cPublishedFare || opt.offeredFare || activeFareSelectionModal.flight.price,
                                resultIndex: opt.resultIndex || opt.ResultIndex || activeFareSelectionModal.flight.resultIndex,
                                srdvIndex: opt.srdvIndex || activeFareSelectionModal.flight.srdvIndex,
                              };
                              handleCloseFareSelection();
                              handleFinalizeFlightSelection(updatedFlight);
                            }}
                          >
                            <ArrowRight size={16} /> Select
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ padding: "24px 0", textAlign: "center", color: "#64748b" }}>No live fare options available.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Fare Rules Modal */}
      {activeFareRuleModal.isOpen && (
        <div
          className="booking-modal-backdrop"
          onClick={handleCloseFareRule}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000000,
          }}
        >
          <div
            className="booking-modal-card fare-rule-modal"
            onClick={(event) => event.stopPropagation()}
            style={{
              maxWidth: "740px",
              width: "92%",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.4)",
              overflow: "hidden",
              position: "relative",
              zIndex: 100000,
              color: "#1e293b",
            }}
          >
            <div className="booking-modal-header" style={{ borderBottom: "1px solid #eee", padding: "16px 20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <Plane size={22} color="#d32f2f" />
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>
                    {activeFareRuleModal.flight?.airlineName} ({activeFareRuleModal.flight?.flightNumber}) — Fare Rules
                  </h3>
                  <span style={{ fontSize: "0.85rem", color: "#666" }}>
                    {activeFareRuleModal.flight?.sourceCode} ➔ {activeFareRuleModal.flight?.destinationCode}
                  </span>
                </div>
              </div>
              <button type="button" className="close-modal-btn" onClick={handleCloseFareRule}>
                <X size={18} />
              </button>
            </div>

            <div className="booking-modal-body" style={{ padding: "20px", maxHeight: "65vh", overflowY: "auto" }}>
              {activeFareRuleModal.isLoading ? (
                <div style={{ textAlign: "center", padding: "40px 10px" }}>
                  <Loader2 size={32} className="spin" color="#d32f2f" />
                  <p style={{ marginTop: "12px", color: "#555", fontWeight: 500 }}>Fetching live fare rules from airline API...</p>
                </div>
              ) : activeFareRuleModal.error ? (
                <div className="booking-error" style={{ padding: "16px", borderRadius: "8px" }}>
                  <XCircle size={18} />
                  <span>{activeFareRuleModal.error}</span>
                </div>
              ) : (
                <div className="fare-rule-details-container">
                  <StructuredFareRules
                    data={activeFareRuleModal.data}
                    flight={activeFareRuleModal.flight}
                  />
                </div>
              )}
            </div>

            <div className="booking-submit-row" style={{ padding: "14px 20px", borderTop: "1px solid #eee", justifyContent: "flex-end" }}>
              <button type="button" className="primary-btn" onClick={handleCloseFareRule}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fare Details Modal */}
      {activeFareDetailsModal.isOpen && (
        <div className="booking-modal-backdrop" onClick={handleCloseFareDetails} style={{ zIndex: 1000000 }}>
          <div className="booking-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "700px", width: "95%", background: "#ffffff", borderRadius: "8px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)", overflow: "hidden" }}>
            <div className="booking-modal-header" style={{ padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 900, color: "#1e293b", textTransform: "uppercase" }}>
                FARE BREAKDOWN
              </h3>
              <button type="button" className="close-modal-btn" onClick={handleCloseFareDetails} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b", padding: "4px" }}>
                <X size={20} />
              </button>
            </div>

            <div className="booking-modal-body" style={{ padding: "0" }}>
              {(() => {
                const flt = activeFareDetailsModal.flight;
                const optIdx = latestFareOptionIndexRef.current[flt?.id] ?? selectedFareOptionIndexByFlight[flt?.id] ?? 0;
                const chosenOpt = flt?.fareOptions?.[optIdx] || flt?.fareOptions?.[0];
                const rawSegs = (Array.isArray(flt?.fullMultiSectorSegments) && flt.fullMultiSectorSegments.length > 0)
                  ? flt.fullMultiSectorSegments
                  : (Array.isArray(flt?.segments) && flt.segments.length > 0)
                    ? (Array.isArray(flt.segments[0]) ? flt.segments[0] : flt.segments)
                    : (Array.isArray(flt?.Segments) && flt.Segments.length > 0)
                      ? (Array.isArray(flt.Segments[0]) ? flt.Segments[0] : flt.Segments)
                      : [flt];

                const segments = rawSegs.filter(Boolean);

                return (
                  <div style={{ background: "#f8fafc", padding: "16px 20px 20px 20px", borderBottom: "1px solid #e2e8f0", marginBottom: "20px" }}>
                    <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "#475569", textTransform: "uppercase", marginBottom: "12px", letterSpacing: "0.5px" }}>
                      Flight Details {segments.length > 1 ? `(${segments.length} Segments • ${segments.length - 1} Stop)` : ""}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {segments.map((sec, secIdx) => {
                        const optBaggage = sec.Baggage || chosenOpt?.fareSegments?.[secIdx]?.Baggage || chosenOpt?.fareSegments?.[0]?.Baggage || (flt?.checkedBagsWeight ? `${flt.checkedBagsWeight} ${flt.checkedBagsUnit || "kg"}` : "15 KG");
                        const optCabinBaggage = sec.CabinBaggage || chosenOpt?.fareSegments?.[secIdx]?.CabinBaggage || chosenOpt?.fareSegments?.[0]?.CabinBaggage || (flt?.cabinBagsWeight ? `${flt.cabinBagsWeight} ${flt.cabinBagsUnit || "kg"}` : "7 KG");
                        const fClass = sec.Airline?.FareClass || sec.FareClass || chosenOpt?.fareSegments?.[secIdx]?.Class || chosenOpt?.fareSegments?.[0]?.Class || "Economy";
                        const parsedOptSeats = parseValidSeatCount(chosenOpt?.seatsRemaining) ?? parseValidSeatCount(chosenOpt?.fareSegments?.[secIdx]?.NoOfSeatAvailable) ?? parseValidSeatCount(sec.NoOfSeatAvailable);
                        const seats = parsedOptSeats ? `${parsedOptSeats}` : "Seats availability not provided";

                        const sourceCode = sec.Origin?.AirportCode || sec.FromAirportCode || sec.sourceCode || flt.sourceCode;
                        const destCode = sec.Destination?.AirportCode || sec.ToAirportCode || sec.destinationCode || flt.destinationCode;
                        const depTimeStr = sec.DepTime || sec.DepartureTime || sec.departureTime || flt.departureTime || "";
                        const arrTimeStr = sec.ArrTime || sec.ArrivalTime || sec.arrivalTime || flt.arrivalTime || "";

                        const parseTimeDate = (dateStr) => {
                          if (!dateStr) return { time: "", date: "" };
                          return {
                            time: formatFlightTime(dateStr),
                            date: formatFlightDate(dateStr, flt?.departDate || selectedDate)
                          };
                        };
                        const dep = parseTimeDate(depTimeStr);
                        const arr = parseTimeDate(arrTimeStr);

                        const fareIdentifier = chosenOpt?.fareIdentifier || chosenOpt?.FareIdentifier || flt?.fareIdentifier || "Saver";
                        const airlineName = sec.Airline?.AirlineName || sec.AirlineName || sec.airline || flt.airlineName;
                        const flightNum = sec.Airline?.FlightNumber || sec.FlightNumber || sec.flightNumber || flt.flightNumber;
                        const craft = sec.Craft || sec.equipment || flt.equipment || "Airbus A320";

                        let segDuration = sec.duration || flt.duration || "--";
                        if (typeof sec.Duration === "number" && sec.Duration > 0) {
                          segDuration = `${Math.floor(sec.Duration / 60)}h ${sec.Duration % 60}m`;
                        }

                        let layoverNote = null;
                        if (secIdx < segments.length - 1 && arrTimeStr && segments[secIdx + 1]) {
                          const nextDep = segments[secIdx + 1].DepTime || segments[secIdx + 1].DepartureTime || segments[secIdx + 1].departureTime;
                          if (nextDep) {
                            try {
                              const diffMins = Math.floor((new Date(nextDep) - new Date(arrTimeStr)) / 60000);
                              if (diffMins > 0) {
                                layoverNote = `${Math.floor(diffMins / 60)}h ${diffMins % 60}m`;
                              }
                            } catch (e) { }
                          }
                        }

                        return (
                          <React.Fragment key={secIdx}>
                            <div style={{ background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", padding: "16px", boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                  {flt.logo && <img src={flt.logo} alt="airline" style={{ width: "20px", height: "20px", objectFit: "contain" }} />}
                                  <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.85rem" }}>{airlineName} <span style={{ color: "#64748b", fontWeight: 600 }}>{flightNum}</span></div>
                                  <span style={{ fontSize: "0.7rem", background: "#f1f5f9", color: "#475569", padding: "1px 6px", borderRadius: "4px", fontWeight: 700 }}>Segment {secIdx + 1}</span>
                                </div>
                                <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700 }}>
                                  {segDuration}
                                </div>
                              </div>

                              <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <div style={{ flex: 1 }}>
                                  <div style={{ fontSize: "0.65rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", marginBottom: "2px" }}>Departure</div>
                                  <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.95rem" }}>{sourceCode} {dep.time && <span style={{ fontSize: "0.8rem", fontWeight: 600 }}>• {dep.time} {dep.date ? `• ${dep.date}` : ""}</span>}</div>
                                  <div style={{ fontSize: "0.72rem", color: "#64748b" }}>{sec.Origin?.AirportName || ""}</div>
                                </div>
                                <div style={{ flex: 1, textAlign: "right" }}>
                                  <div style={{ fontSize: "0.65rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", marginBottom: "2px" }}>Arrival</div>
                                  <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.95rem" }}>{destCode} {arr.time && <span style={{ fontSize: "0.8rem", fontWeight: 600 }}>• {arr.time} {arr.date ? `• ${arr.date}` : ""}</span>}</div>
                                  <div style={{ fontSize: "0.72rem", color: "#64748b" }}>{sec.Destination?.AirportName || ""}</div>
                                </div>
                              </div>

                              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "12px", paddingTop: "12px", borderTop: "1px dashed #e2e8f0", fontSize: "0.7rem", color: "#475569", fontWeight: 600 }}>
                                <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><strong>Aircraft:</strong> {craft}</span>
                                <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><strong>Cabin:</strong> {flt.className || "Economy"}</span>
                                <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><strong>Fare Class:</strong> {fClass}</span>
                                <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><strong>Fare Type:</strong> <span style={{ background: "#fef2f2", color: "#b91c1c", padding: "2px 6px", borderRadius: "4px", fontSize: "0.65rem", fontWeight: 800, textTransform: "uppercase" }}>{fareIdentifier}</span></span>
                                <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><strong>Check-in:</strong> {optBaggage}</span>
                                <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><strong>Cabin bag:</strong> {optCabinBaggage}</span>
                                <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><strong>Seats left:</strong> {seats}</span>
                              </div>
                            </div>

                            {layoverNote && (
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", margin: "4px 0", position: "relative" }}>
                                <div style={{ background: "#fffbeb", color: "#b45309", border: "1px solid #fde68a", padding: "4px 14px", borderRadius: "20px", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.3px" }}>
                                  Connection at {destCode} ({layoverNote} layover)
                                </div>
                              </div>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
              <div style={{ padding: "0 20px 20px 20px" }}>
                {(() => {
                  const flt = activeFareDetailsModal.flight;
                  const optIdx = latestFareOptionIndexRef.current[flt?.id] ?? selectedFareOptionIndexByFlight[flt?.id] ?? 0;
                  const chosenOpt = flt?.fareOptions?.[optIdx] || flt?.fareOptions?.[0];
                  const dMarkup = chosenOpt?.b2cMarkupAmount || flt?.b2cMarkupAmount || 0;
                  const dTotal = chosenOpt?.b2cFinalFare || chosenOpt?.b2cPublishedFare || chosenOpt?.offeredFare || flt?.fare || 0;
                  let rawTax = chosenOpt?.tax || chosenOpt?.Fare?.Tax || chosenOpt?.fareBreakdown?.Tax || flt?.taxPrice || flt?.Fare?.Tax || flt?.FareBreakdown?.Tax || 0;
                  let dBaseFare = chosenOpt?.baseFare || chosenOpt?.Fare?.BaseFare || chosenOpt?.fareBreakdown?.BaseFare || flt?.baseFarePrice || flt?.Fare?.BaseFare || flt?.FareBreakdown?.BaseFare || 0;
                  if (dBaseFare === 0 && dTotal > 0) dBaseFare = Math.max(0, dTotal - rawTax - dMarkup);

                  const breakdownList = Array.isArray(chosenOpt?.fareBreakdown) ? chosenOpt.fareBreakdown :
                    Array.isArray(chosenOpt?.FareBreakdown) ? chosenOpt.FareBreakdown :
                      Array.isArray(flt?.FareBreakdown) ? flt.FareBreakdown : [];

                  let sumPaxTotal = 0;
                  if (breakdownList.length > 0) {
                    sumPaxTotal = breakdownList.reduce((acc, fb) => acc + ((fb.BaseFare || 0) + (fb.Tax || 0)) * (fb.PassengerCount || 1), 0);
                  } else {
                    sumPaxTotal = dBaseFare + rawTax;
                  }

                  // There are often un-tabulated taxes (like YQTax, Convenience Fees, Markups) that cause a discrepancy
                  // between the sum of passenger rows and the actual grand total. We explicitly capture the difference.
                  const remainingFees = Math.max(0, dTotal - sumPaxTotal);

                  const getPaxName = (type) => {
                    if (type == 1 || type === "Adult") return "Adult";
                    if (type == 2 || type === "Child") return "Child";
                    if (type == 3 || type === "Infant") return "Infant";
                    return "Passenger";
                  };

                  return (
                    <div style={{ width: "100%", overflowX: "auto" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.85rem", whiteSpace: "nowrap" }}>
                        <thead>
                          <tr style={{ background: "var(--theme-primary, #ff0000)", color: "#ffffff", textTransform: "uppercase", fontSize: "0.75rem", fontWeight: 800 }}>
                            <th style={{ padding: "16px 16px" }}>PASSENGER</th>
                            <th style={{ padding: "16px 8px" }}>COUNT</th>
                            <th style={{ padding: "16px 8px" }}>BASE FARE</th>
                            <th style={{ padding: "16px 8px" }}>TAXES</th>
                            <th style={{ padding: "16px 16px", textAlign: "right" }}>TOTAL</th>
                          </tr>
                        </thead>
                        <tbody>
                          {breakdownList.length > 0 ? (
                            breakdownList.map((fb, idx) => {
                              const bFare = fb.BaseFare || 0;
                              const tFare = fb.Tax || 0;
                              return (
                                <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                  <td style={{ padding: "16px 16px", fontWeight: 700, color: "#1e293b" }}>{getPaxName(fb.PassengerType)}</td>
                                  <td style={{ padding: "16px 8px", color: "#334155", fontWeight: 600 }}>{fb.PassengerCount || 1}</td>
                                  <td style={{ padding: "16px 8px", color: "#334155" }}>₹{new Intl.NumberFormat("en-IN").format(bFare)}</td>
                                  <td style={{ padding: "16px 8px", color: "#334155" }}>₹{new Intl.NumberFormat("en-IN").format(tFare)}</td>
                                  <td style={{ padding: "16px 16px", fontWeight: 800, color: "#0f172a", textAlign: "right" }}>₹{new Intl.NumberFormat("en-IN").format((bFare + tFare) * (fb.PassengerCount || 1))}</td>
                                </tr>
                              );
                            })
                          ) : (
                            <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                              <td style={{ padding: "16px 16px", fontWeight: 700, color: "#1e293b" }}>All Passengers</td>
                              <td style={{ padding: "16px 8px", color: "#334155", fontWeight: 600 }}>{travellerCounts.adults + travellerCounts.children + travellerCounts.infants}</td>
                              <td style={{ padding: "16px 8px", color: "#334155" }}>₹{new Intl.NumberFormat("en-IN").format(dBaseFare)}</td>
                              <td style={{ padding: "16px 8px", color: "#334155" }}>₹{new Intl.NumberFormat("en-IN").format(rawTax)}</td>
                              <td style={{ padding: "16px 16px", fontWeight: 800, color: "#0f172a", textAlign: "right" }}>₹{new Intl.NumberFormat("en-IN").format(dBaseFare + rawTax)}</td>
                            </tr>
                          )}
                          {remainingFees > 0 && (
                            <tr style={{ borderBottom: "1px solid #f1f5f9", background: "#f8fafc" }}>
                              <td style={{ padding: "16px 16px", fontWeight: 700, color: "#1e293b" }}>Other Taxes & Fees</td>
                              <td style={{ padding: "16px 8px", color: "#334155" }}>-</td>
                              <td style={{ padding: "16px 8px", color: "#334155" }}>-</td>
                              <td style={{ padding: "16px 8px", color: "#334155" }}>-</td>
                              <td style={{ padding: "16px 16px", fontWeight: 800, color: "#0f172a", textAlign: "right" }}>₹{new Intl.NumberFormat("en-IN").format(remainingFees)}</td>
                            </tr>
                          )}
                        </tbody>
                        <tfoot>
                          <tr>
                            <td colSpan={4} style={{ padding: "20px 16px", fontWeight: 800, color: "#1e293b", fontSize: "1rem" }}>GRAND TOTAL</td>
                            <td style={{ padding: "20px 16px", fontWeight: 900, color: "var(--theme-primary, #ff0000)", fontSize: "1.2rem", textAlign: "right" }}>₹{new Intl.NumberFormat("en-IN").format(dTotal)}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}


      <FareCalendarModal
        isOpen={isFareCalendarOpen}
        onClose={() => setIsFareCalendarOpen(false)}
        onSelectDate={(dateYyyyMmDd) => {
          setSelectedDate(parseDateInput(dateYyyyMmDd));
          setSearchVersion((prev) => prev + 1);
        }}
        from={sourceCode}
        to={destinationCode}
        initialDate={formatDateInput(selectedDate)}
        travelClass={cabinClass}
        adults={travellerCounts.adults}
        children={travellerCounts.children}
        infants={travellerCounts.infants}
      />
    </main>
  );
}