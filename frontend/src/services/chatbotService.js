import { toApiUrl, readResponsePayload, normalizeResponseMessage } from "./apiClient";

const GUEST_ID_STORAGE_KEY = "picknbook_chat_guest_id";

export function getOrCreateChatGuestId() {
  if (typeof window === "undefined") {
    return "guest_browser";
  }

  try {
    const existing = window.sessionStorage.getItem(GUEST_ID_STORAGE_KEY);
    if (existing && /^guest_[a-zA-Z0-9-]+$/.test(existing)) {
      return existing;
    }

    const randomPart =
      typeof window.crypto?.randomUUID === "function"
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    const guestId = `guest_${randomPart}`;
    window.sessionStorage.setItem(GUEST_ID_STORAGE_KEY, guestId);
    return guestId;
  } catch {
    return `guest_${Date.now()}`;
  }
}

function getCustomerAuthToken() {
  if (typeof window === "undefined") {
    return "";
  }

  try {
    const token =
      window.localStorage.getItem("token") ||
      window.sessionStorage.getItem("token") ||
      "";
    const trimmed = String(token).trim();
    if (!trimmed || trimmed === "null" || trimmed === "undefined") {
      return "";
    }
    return trimmed;
  } catch {
    return "";
  }
}

function buildHeaders() {
  const headers = {
    "Content-Type": "application/json",
    "X-Guest-Id": getOrCreateChatGuestId(),
  };

  const token = getCustomerAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

export async function getChatbotConfig() {
  const response = await fetch(toApiUrl("/api/public/chat/config"), {
    method: "GET",
    headers: buildHeaders(),
  });

  const payload = await readResponsePayload(response);
  if (!response.ok) {
    throw new Error(normalizeResponseMessage(payload, "Failed to load assistant configuration."));
  }
  return payload;
}

export async function sendChatbotMessage({ message, history = [], context = {} }) {
  const response = await fetch(toApiUrl("/api/public/chat"), {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify({
      message,
      history,
      context,
    }),
  });

  const payload = await readResponsePayload(response);
  if (!response.ok) {
    const serverReason = payload?.reply ? String(payload.reply).trim() : "";
    const error = new Error(
      serverReason ||
      normalizeResponseMessage(payload, "Assistant is temporarily busy. Please try again shortly.")
    );
    error.status = response.status;
    error.code = payload?.errorCode || payload?.code || "";
    throw error;
  }

  return payload;
}
