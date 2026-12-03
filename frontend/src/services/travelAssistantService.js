import { toApiUrl, readResponsePayload, normalizeResponseMessage } from "./apiClient";

const TA_GUEST_ID_STORAGE_KEY = "picknbook_travel_assistant_guest_id";
const TA_GUEST_TOKEN_STORAGE_KEY = "picknbook_travel_assistant_guest_token";
const TA_GUEST_TOKEN_HEADER = "X-TravelAssistant-Guest-Token";
const DEFAULT_REQUEST_TIMEOUT_MS = 45000;

export function getOrCreateTravelAssistantGuestId() {
  if (typeof window === "undefined") {
    return "guest_ta_browser";
  }

  try {
    const existing = window.sessionStorage.getItem(TA_GUEST_ID_STORAGE_KEY);
    if (existing && /^guest_ta_[a-zA-Z0-9-]+$/.test(existing)) {
      return existing;
    }

    const randomPart =
      typeof window.crypto?.randomUUID === "function"
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    const guestId = `guest_ta_${randomPart}`;
    window.sessionStorage.setItem(TA_GUEST_ID_STORAGE_KEY, guestId);
    return guestId;
  } catch {
    return "guest_ta_browser";
  }
}

function getStoredGuestToken() {
  if (typeof window === "undefined") return "";
  try {
    return String(window.sessionStorage.getItem(TA_GUEST_TOKEN_STORAGE_KEY) || "").trim();
  } catch {
    return "";
  }
}

function captureGuestToken(response) {
  if (typeof window === "undefined" || !response?.headers) return;
  try {
    const issuedToken = response.headers.get(TA_GUEST_TOKEN_HEADER);
    if (issuedToken && issuedToken.trim()) {
      window.sessionStorage.setItem(TA_GUEST_TOKEN_STORAGE_KEY, issuedToken.trim());
    }
  } catch {
    // Ignore storage quota errors; HttpOnly cookie remains active
  }
}

function getCustomerAuthToken() {
  if (typeof window === "undefined") return "";
  try {
    const token =
      window.localStorage.getItem("token") ||
      window.sessionStorage.getItem("token") ||
      "";
    const trimmed = String(token).trim();
    if (!trimmed || trimmed === "null" || trimmed === "undefined") return "";
    return trimmed;
  } catch {
    return "";
  }
}

function buildHeaders() {
  const headers = {
    "Content-Type": "application/json",
  };
  const guestToken = getStoredGuestToken();
  if (guestToken) {
    headers[TA_GUEST_TOKEN_HEADER] = guestToken;
  }
  const authToken = getCustomerAuthToken();
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  return headers;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS, externalSignal = null) {
  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

function buildApiError(response, payload, fallbackMessage) {
  const serverReason = payload?.reply ? String(payload.reply).trim() : "";
  const error = new Error(
    serverReason || normalizeResponseMessage(payload, fallbackMessage)
  );
  error.status = response.status;
  error.code = payload?.errorCode || payload?.code || "";
  const retryHeader = response.headers?.get("Retry-After");
  const retrySeconds = Number(payload?.retryAfterSeconds || retryHeader || 0);
  if (Number.isFinite(retrySeconds) && retrySeconds > 0) {
    error.retryAfterSeconds = Math.ceil(retrySeconds);
  }
  return error;
}

export async function getTravelAssistantConfig(signal = null) {
  const response = await fetchWithTimeout(
    toApiUrl("/api/public/travel-assistant/config"),
    {
      method: "GET",
      headers: buildHeaders(),
      credentials: "include",
    },
    15000,
    signal
  );
  captureGuestToken(response);
  const payload = await readResponsePayload(response);
  if (!response.ok) {
    throw buildApiError(response, payload, "Failed to load Travel Assistant config.");
  }
  return payload;
}

export async function sendTravelAssistantMessage({
  message,
  conversationId = null,
  language = "en",
  activeVertical = "general",
  currentPath = "/",
  selectedResultRef = null,
  filters = null,
  isVoiceInput = false,
  signal = null,
}) {
  const response = await fetchWithTimeout(
    toApiUrl("/api/public/travel-assistant/chat"),
    {
      method: "POST",
      headers: buildHeaders(),
      credentials: "include",
      body: JSON.stringify({
        message,
        conversationId,
        language,
        activeVertical,
        currentPath,
        selectedResultRef,
        filters,
        isVoiceInput,
      }),
    },
    DEFAULT_REQUEST_TIMEOUT_MS,
    signal
  );

  captureGuestToken(response);
  const payload = await readResponsePayload(response);
  if (!response.ok) {
    throw buildApiError(response, payload, "Travel Assistant is temporarily unavailable.");
  }

  return payload;
}

export async function sendTravelAssistantVoice({
  transcript,
  conversationId = null,
  language = "en",
  activeVertical = "general",
  currentPath = "/",
  signal = null,
}) {
  const response = await fetchWithTimeout(
    toApiUrl("/api/public/travel-assistant/voice"),
    {
      method: "POST",
      headers: buildHeaders(),
      credentials: "include",
      body: JSON.stringify({
        transcript,
        conversationId,
        language,
        activeVertical,
        currentPath,
      }),
    },
    DEFAULT_REQUEST_TIMEOUT_MS,
    signal
  );
  captureGuestToken(response);
  const payload = await readResponsePayload(response);
  if (!response.ok) {
    throw buildApiError(response, payload, "Voice request failed.");
  }
  return payload;
}

export async function resetTravelAssistantSession(conversationId) {
  if (!conversationId) return { success: true, cleared: false };
  const response = await fetchWithTimeout(
    toApiUrl("/api/public/travel-assistant/session/reset"),
    {
      method: "POST",
      headers: buildHeaders(),
      credentials: "include",
      body: JSON.stringify({ conversationId }),
    },
    15000
  );
  captureGuestToken(response);
  return readResponsePayload(response);
}

export async function trackTravelAssistantClick({
  conversationId,
  eventType = "result_click",
  vertical = "general",
  resultRef = null,
  targetRoute = null,
  language = "en",
}) {
  try {
    const response = await fetchWithTimeout(
      toApiUrl("/api/public/travel-assistant/analytics/click"),
      {
        method: "POST",
        headers: buildHeaders(),
        credentials: "include",
        body: JSON.stringify({
          conversationId,
          eventType,
          vertical,
          resultRef,
          targetRoute,
          language,
        }),
      },
      10000
    );
    captureGuestToken(response);
  } catch {
    // Non-blocking analytics
  }
}
