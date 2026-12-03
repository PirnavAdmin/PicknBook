import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { UserContext } from "../../contexts/UserContext";
import { subscribeAuthSession } from "../../services/authSession";
import {
  getTravelAssistantConfig,
  resetTravelAssistantSession,
  sendTravelAssistantMessage,
  sendTravelAssistantVoice,
  trackTravelAssistantClick,
} from "../../services/travelAssistantService";
import {
  buildTravelAssistantStorageKey,
  isSafeTravelAssistantRoute,
  shouldDisplayTravelAssistant,
} from "../../utils/travelAssistantSafety";
import TravelAssistantChat from "./TravelAssistantChat";
import "./TravelAssistant.css";

const DEFAULT_PROMPTS = [
  "Find AC sleeper buses from Hyderabad to Bangalore tomorrow evening under 1000",
  "Search flights from Hyderabad to Delhi next week",
  "Find 4-star hotels in Hyderabad for 2 adults this weekend",
];

const WELCOME_MSG = {
  id: "ta_welcome",
  role: "assistant",
  text: "Hi! I'm Pick&Book's AI Travel Discovery Assistant. Ask me to search live buses, flights, or hotels, compare fares, inspect boarding points or rooms, and jump straight to Pick&Book checkout.",
  resultType: "none",
  data: [],
  actions: [],
  quickReplies: DEFAULT_PROMPTS,
};

function detectVerticalHint(pathname, search) {
  const full = `${pathname || ""}${search || ""}`.toLowerCase();
  if (full.includes("flight")) return "flight";
  if (full.includes("bus")) return "bus";
  if (full.includes("hotel")) return "hotel";
  return "general";
}

function decodeJwtRoleClaim(token) {
  try {
    const parts = String(token || "").split(".");
    if (parts.length < 2 || typeof atob !== "function") return "";
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded)) || {};
    return (
      payload.role ||
      payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
      ""
    );
  } catch {
    return "";
  }
}

function resolveSessionRole(userData) {
  if (typeof window === "undefined") return "";
  try {
    const getStoreVal = (k) => {
      const val = window.localStorage.getItem(k) || window.sessionStorage.getItem(k);
      if (!val || val === "null" || val === "undefined") return "";
      return String(val).trim();
    };

    const adminToken = getStoreVal("adminToken");
    const adminRole = getStoreVal("adminRole");
    if (adminToken && adminRole) return adminRole;

    const b2bToken = getStoreVal("b2b_token");
    const b2bRole = getStoreVal("b2b_role");
    const activePortal = getStoreVal("active_portal");
    if (b2bToken && b2bRole) return b2bRole;
    if (activePortal.toLowerCase() === "b2b") return "b2b";

    const storedRole = getStoreVal("role");
    if (storedRole) return storedRole;

    const userRole = userData?.role || userData?.Role;
    if (userRole) return userRole;

    const token = getStoreVal("token") || getStoreVal("adminToken") || getStoreVal("b2b_token");
    return decodeJwtRoleClaim(token);
  } catch {
    return userData?.role || userData?.Role || "";
  }
}

export default function TravelAssistantWidget() {
  const location = useLocation();
  const navigate = useNavigate();
  const { userData } = useContext(UserContext) || {};
  const [authVersion, setAuthVersion] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const bump = () => setAuthVersion((v) => v + 1);
    const unsub = subscribeAuthSession(bump);
    window.addEventListener("storage", bump);
    return () => {
      unsub();
      window.removeEventListener("storage", bump);
    };
  }, []);

  const role = useMemo(() => resolveSessionRole(userData), [userData, authVersion]);
  const visible = shouldDisplayTravelAssistant(location.pathname, role);

  const identityKey =
    userData?.userId ||
    userData?.UserId ||
    userData?.id ||
    userData?.Id ||
    userData?.email ||
    "guest";

  const storageKey = useMemo(
    () => buildTravelAssistantStorageKey(identityKey),
    [identityKey]
  );

  // Disabled until backend /api/public/travel-assistant/config confirms Enabled = true
  const [enabled, setEnabled] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [maxMessageLength, setMaxMessageLength] = useState(1000);
  const [starterPrompts, setStarterPrompts] = useState(DEFAULT_PROMPTS);
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState("en");
  const [conversationId, setConversationId] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const inFlightRef = useRef(false);
  const abortControllerRef = useRef(null);
  const launcherRef = useRef(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!visible) {
      setIsOpen(false);
      return;
    }

    let active = true;
    getTravelAssistantConfig()
      .then((cfg) => {
        if (!active || !cfg) return;
        setEnabled(Boolean(cfg.enabled));
        setVoiceEnabled(Boolean(cfg.voiceEnabled));
        if (typeof cfg.maxMessageLength === "number" && cfg.maxMessageLength > 0) {
          setMaxMessageLength(cfg.maxMessageLength);
        }
        if (Array.isArray(cfg.starterPrompts) && cfg.starterPrompts.length > 0) {
          setStarterPrompts(cfg.starterPrompts);
        }
      })
      .catch(() => {
        if (active) setEnabled(false);
      });

    return () => {
      active = false;
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    setConversationId(null);
    try {
      const saved = window.sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.messages) && parsed.messages.length > 0) {
          setMessages(parsed.messages);
          setConversationId(parsed.conversationId || null);
          if (parsed.language) setLanguage(parsed.language);
          return;
        }
      }
    } catch {}
    setMessages([WELCOME_MSG]);
  }, [storageKey, visible]);

  useEffect(() => {
    if (!visible || !enabled) return;
    try {
      window.sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          conversationId,
          language,
          messages: messages.slice(-20),
        })
      );
    } catch {}
  }, [conversationId, enabled, language, messages, storageKey, visible]);

  if (!visible || !enabled) {
    return null;
  }

  const handleNavigate = (route, vertical = "general", resultRef = null) => {
    if (!isSafeTravelAssistantRoute(route)) return;
    trackTravelAssistantClick({
      conversationId,
      eventType: "navigation_handoff",
      vertical,
      resultRef,
      targetRoute: route,
      language,
    });
    navigate(route);
    setIsOpen(false);
  };

  const handleActionClick = (action, supportPrefill) => {
    if (!action || !isSafeTravelAssistantRoute(action.route)) return;
    trackTravelAssistantClick({
      conversationId,
      eventType: action.type === "support" ? "result_click" : "navigation_handoff",
      vertical: action.vertical || "general",
      resultRef: action.resultRef || null,
      targetRoute: action.route,
      language,
    });

    if (action.route.startsWith("/contact-us") && supportPrefill) {
      navigate(action.route, { state: { supportPrefill } });
    } else {
      navigate(action.route);
    }
    setIsOpen(false);
  };

  const handleReset = async () => {
    abortControllerRef.current?.abort();
    inFlightRef.current = false;
    setIsSending(false);
    try {
      await resetTravelAssistantSession(conversationId);
    } catch {}
    setConversationId(null);
    setMessages([{ ...WELCOME_MSG, quickReplies: starterPrompts.slice(0, 3) }]);
    try {
      window.sessionStorage.removeItem(storageKey);
    } catch {}
  };

  const handleClose = () => {
    setIsOpen(false);
    window.requestAnimationFrame(() => {
      launcherRef.current?.focus();
    });
  };

  const handleSendMessage = async (rawText, selectedResultRef = null, isVoiceInput = false) => {
    const trimmed = String(rawText || "").trim();
    if (!trimmed || isSending || inFlightRef.current) return;

    const bounded = trimmed.slice(0, maxMessageLength);
    setMessages((prev) => [
      ...prev,
      { id: `ta_u_${Date.now()}`, role: "user", text: bounded },
    ]);
    const controller = new AbortController();
    abortControllerRef.current = controller;
    inFlightRef.current = true;
    setIsSending(true);

    const invokeTurn = async (convIdOverride) => {
      if (isVoiceInput) {
        const voiceRes = await sendTravelAssistantVoice({
          transcript: bounded,
          conversationId: convIdOverride,
          language,
          activeVertical: detectVerticalHint(location.pathname, location.search),
          currentPath: location.pathname,
          signal: controller.signal,
        });
        return voiceRes?.assistantResponse;
      }
      return sendTravelAssistantMessage({
        message: bounded,
        conversationId: convIdOverride,
        language,
        activeVertical: detectVerticalHint(location.pathname, location.search),
        currentPath: location.pathname,
        selectedResultRef,
        signal: controller.signal,
      });
    };

    try {
      let response;
      try {
        response = await invokeTurn(conversationId);
      } catch (firstErr) {
        if (firstErr?.status === 403 && firstErr?.code === "CONVERSATION_ACCESS_DENIED") {
          // Recover seamlessly from stale guest/user conversation mismatch after login/logout
          setConversationId(null);
          try { window.sessionStorage.removeItem(storageKey); } catch {}
          response = await invokeTurn(null);
        } else {
          throw firstErr;
        }
      }

      if (response?.conversationId) {
        setConversationId(response.conversationId);
      }
      if (response?.language) {
        setLanguage(response.language);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ta_a_${Date.now()}`,
          role: "assistant",
          text: response?.reply || "Here are the live options I found.",
          resultType: response?.resultType || "none",
          data: response?.data || [],
          actions: Array.isArray(response?.actions) ? response.actions : [],
          quickReplies: Array.isArray(response?.quickReplies) ? response.quickReplies : [],
          disclaimer: response?.disclaimer || "",
          supportPrefill: response?.supportPrefill || null,
        },
      ]);
    } catch (err) {
      if (err?.status === 403 && err?.code === "USER_PORTAL_ONLY") {
        setIsOpen(false);
        setEnabled(false);
        return;
      }
      if (err?.status === 403) {
        setConversationId(null);
      }

      const isAborted = err?.name === "AbortError";
      if (isAborted) {
        return;
      }

      const isRateLimit = err?.status === 429;
      const waitMsg = err?.retryAfterSeconds
        ? `Please wait ${err.retryAfterSeconds} seconds before trying again.`
        : "Please wait a minute before trying again.";
      setMessages((prev) => [
        ...prev,
        {
          id: `ta_err_${Date.now()}`,
          role: "assistant",
          text: isRateLimit
            ? `You have sent too many requests in a short window. ${waitMsg}`
            : (err?.message || "Could not complete your travel search right now."),
          resultType: "none",
          data: [],
          actions: [
            { type: "navigate", label: "Search Buses", route: "/?tab=buses" },
            { type: "navigate", label: "Search Flights", route: "/?tab=flights" },
            { type: "navigate", label: "Search Hotels", route: "/?tab=hotels" },
          ],
          quickReplies: starterPrompts.slice(0, 2),
          errorRetryText: isRateLimit ? null : bounded,
        },
      ]);
    } finally {
      abortControllerRef.current = null;
      inFlightRef.current = false;
      setIsSending(false);
    }
  };

  return (
    <div className={`pnb-ta-root${isOpen ? " open" : ""}`} data-testid="travel-assistant-v2-widget">
      {!isOpen ? (
        <button
          ref={launcherRef}
          type="button"
          className="pnb-ta-launcher"
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
          aria-label="Open AI Travel Discovery Assistant"
        >
          <Sparkles size={19} aria-hidden="true" />
          <span className="pnb-ta-launcher-text">AI Trip Search</span>
        </button>
      ) : (
        <TravelAssistantChat
          messages={messages}
          language={language}
          onLanguageChange={setLanguage}
          voiceEnabled={voiceEnabled}
          maxMessageLength={maxMessageLength}
          isSending={isSending}
          onSendMessage={handleSendMessage}
          onReset={handleReset}
          onClose={handleClose}
          onNavigate={handleNavigate}
          onActionClick={handleActionClick}
        />
      )}
    </div>
  );
}
