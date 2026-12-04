/* eslint-disable */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Bus,
  Compass,
  Expand,
  GitCompare,
  Globe,
  HelpCircle,
  History,
  LocateFixed,
  MapPin,
  Maximize2,
  MessageSquarePlus,
  Mic,
  MicOff,
  Minimize2,
  Pause,
  PhoneCall,
  PhoneOff,
  Plane,
  Play,
  RefreshCw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Tag,
  Ticket,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  fetchNearbyPlaces,
  getTravelAssistantConfig,
  resetTravelAssistantSession,
  sendTravelAssistantMessage,
  trackTravelAssistantClick,
  validateTravelCoupon,
} from "../../services/travelAssistantService";
import { isSafeTravelAssistantRoute } from "../../utils/travelAssistantSafety";
import useAskAiVoice from "../../hooks/useAskAiVoice";
import {
  VOICE_LANGUAGES,
  getVoiceUiStrings,
  normalizeMultilingualTravelQuery,
  parseVoiceActionCommand,
} from "../../utils/askAiVoiceUtils";
import TravelAssistantStructuredCard from "./TravelAssistantStructuredCard";

const THREADS_STORAGE_KEY = "pnb_ta_v2_threads_meta";
const MAX_STORED_THREADS = 10;

const PRIMARY_BOOKING_CARDS = [
  { id: "bus", title: "Book a Bus", description: "Find buses, seats and fares", icon: "bus", prompt: "Search buses tomorrow" },
  { id: "flight", title: "Find Flights", description: "Search and compare flights", icon: "plane", prompt: "Search flights tomorrow" },
  { id: "hotel", title: "Book Hotels", description: "Find stays and best deals", icon: "hotel", prompt: "Find hotels this weekend" },
  { id: "trip", title: "Plan a Trip", description: "Get itinerary and travel ideas", icon: "compass", prompt: "Plan a 3-day trip to Mysore under ₹20000" },
];

const ADDITIONAL_SHORTCUTS = [
  { id: "offers", label: "Offers & Coupons", icon: "tag", prompt: "What offers and coupons are available right now?" },
  { id: "bookings", label: "My Bookings", icon: "ticket", prompt: "Show my upcoming bookings." },
  { id: "refund", label: "Refund Status", icon: "shield", prompt: "Check my refund and payment status." },
  { id: "faqs", label: "Pick&Book FAQs", icon: "faq", prompt: "How do cancellations and refunds work?" },
  { id: "nearby", label: "Nearby Places", icon: "map", prompt: "Find nearby attractions" },
];

function inferActiveVertical(pathname) {
  const path = String(pathname || "").toLowerCase();
  if (path.includes("bus")) return "bus";
  if (path.includes("flight")) return "flight";
  if (path.includes("hotel")) return "hotel";
  return "general";
}

function loadSessionThreads() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(THREADS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSessionThreads(threads) {
  if (typeof window === "undefined") return;
  try {
    // Strip any private booking/payment card data before storing in sessionStorage
    const sanitized = threads.slice(0, MAX_STORED_THREADS).map((t) => ({
      ...t,
      messages: (t.messages || []).slice(-20).map((m) => ({
        ...m,
        cards: Array.isArray(m.cards)
          ? m.cards.filter((c) => !["booking_history", "refund_status", "payment_summary"].includes(c.cardType))
          : [],
      })),
    }));
    window.sessionStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Non-blocking storage fallback
  }
}

function QuickIcon({ type, size = 18 }) {
  switch (type) {
    case "bus": return <Bus size={size} />;
    case "plane": return <Plane size={size} />;
    case "hotel": return <Building2 size={size} />;
    case "compass": return <Compass size={size} />;
    case "map": return <MapPin size={size} />;
    case "ticket": return <Ticket size={size} />;
    case "tag": return <Tag size={size} />;
    case "faq": return <HelpCircle size={size} />;
    default: return <ShieldCheck size={size} />;
  }
}

function TravelAiIllustration() {
  return (
    <svg viewBox="0 0 220 150" fill="none" xmlns="http://www.w3.org/2000/svg" className="askai-hero-svg" aria-hidden="true">
      <circle cx="118" cy="75" r="56" fill="#FFE4E6" opacity="0.65" />
      <circle cx="118" cy="75" r="40" stroke="#F20D19" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M56 96C84 62 126 48 176 54" stroke="#F20D19" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 4" />
      <g transform="translate(152 38) rotate(14)">
        <path d="M2 10L22 4L14 14L17 20L10 15L2 10Z" fill="#F20D19" />
      </g>
      <rect x="44" y="88" width="64" height="36" rx="10" fill="#FFFFFF" stroke="#F2DCDF" strokeWidth="1.5" />
      <rect x="52" y="96" width="18" height="18" rx="6" fill="#FFF1F2" />
      <path d="M57 107V102C57 100.9 57.9 100 59 100H63C64.1 100 65 100.9 65 102V107H57Z" stroke="#F20D19" strokeWidth="1.5" />
      <rect x="76" y="99" width="24" height="4" rx="2" fill="#101828" />
      <rect x="76" y="107" width="16" height="4" rx="2" fill="#98A2B3" />
      <rect x="118" y="84" width="66" height="38" rx="10" fill="#FFFFFF" stroke="#F2DCDF" strokeWidth="1.5" />
      <circle cx="135" cy="103" r="9" fill="#FFF1F2" />
      <path d="M135 97L136.6 101.4L141 103L136.6 104.6L135 109L133.4 104.6L129 103L133.4 101.4L135 97Z" fill="#F20D19" />
      <rect x="149" y="97" width="26" height="4" rx="2" fill="#101828" />
      <rect x="149" y="105" width="18" height="4" rx="2" fill="#98A2B3" />
    </svg>
  );
}

function renderFormattedText(text) {
  const lines = String(text || "").split("\n");
  return lines.map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className="askai-msg-line">
        {parts.map((p, idx) =>
          p.startsWith("**") && p.endsWith("**") ? (
            <strong key={idx}>{p.slice(2, -2)}</strong>
          ) : (
            <React.Fragment key={idx}>{p}</React.Fragment>
          )
        )}
      </p>
    );
  });
}

export default function TravelAssistantExperience({
  mode = "full",
  onClosePanel,
  onExpandToFullPage,
  initialPrompt = "",
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const messagesEndRef = useRef(null);

  const [config, setConfig] = useState({ enabled: true, aiConfigured: true, voiceEnabled: true, starterPrompts: [] });
  const [threads, setThreads] = useState(() => loadSessionThreads());
  const [activeThreadId, setActiveThreadId] = useState(() => loadSessionThreads()[0]?.localId || `t_${Date.now()}`);
  const [conversationId, setConversationId] = useState(() => loadSessionThreads()[0]?.conversationId || null);
  const [messages, setMessages] = useState(() => loadSessionThreads()[0]?.messages || []);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [lastFailedPrompt, setLastFailedPrompt] = useState("");
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(mode === "full");
  const [userLocation, setUserLocation] = useState(null);
  const [gpsPermissionGranted, setGpsPermissionGranted] = useState(false);
  const [preferredCityInput, setPreferredCityInput] = useState("");
  const [locationStatus, setLocationStatus] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [comparedCards, setComparedCards] = useState([]);
  const [nearbyRadiusKm, setNearbyRadiusKm] = useState(10);
  const [nearbyCategory, setNearbyCategory] = useState("all");
  const [nearbyDestinationInput, setNearbyDestinationInput] = useState("");
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);

  const sendFnRef = useRef(null);
  const voice = useAskAiVoice({
    onTranscriptChange: (text) => setInputValue(text),
    onAutoSubmitTranscript: (text) => sendFnRef.current?.(text, { fromVoice: true }),
  });
  const voiceStrings = useMemo(() => getVoiceUiStrings(voice.voiceSettings.language), [voice.voiceSettings.language]);

  useEffect(() => {
    let mounted = true;
    getTravelAssistantConfig()
      .then((cfg) => {
        if (mounted && cfg) setConfig(cfg);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!messages.length) return;
    setThreads((prev) => {
      const firstUser = messages.find((m) => m.role === "user");
      const lastMsg = messages[messages.length - 1];
      const entry = {
        localId: activeThreadId,
        conversationId,
        title: (firstUser?.content || "Travel Chat").slice(0, 42),
        lastMessagePreview: (lastMsg?.content || "").slice(0, 56),
        updatedAt: Date.now(),
        messages,
      };
      const rest = prev.filter((t) => t.localId !== activeThreadId);
      const next = [entry, ...rest].slice(0, MAX_STORED_THREADS);
      saveSessionThreads(next);
      return next;
    });
  }, [messages, activeThreadId, conversationId]);

  useEffect(() => {
    if (initialPrompt) {
      sendFnRef.current?.(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleNavigateSafe = (route, actionMeta = null) => {
    if (!route || !isSafeTravelAssistantRoute(route)) return;
    trackTravelAssistantClick({
      conversationId,
      eventType: "navigation_handoff",
      vertical: actionMeta?.vertical || inferActiveVertical(location.pathname),
      resultRef: actionMeta?.resultRef || null,
      targetRoute: route,
      language: String(voice.voiceSettings.language || "en").slice(0, 2),
    });
    if (voice.voiceConversationActive) voice.endVoiceConversation();
    if (mode === "panel" && onClosePanel) onClosePanel();
    navigate(route);
  };

  const handleNewChat = async () => {
    voice.stopSpeech();
    setErrorMessage("");
    setComparedCards([]);
    if (conversationId) {
      resetTravelAssistantSession(conversationId).catch(() => {});
    }
    setActiveThreadId(`t_${Date.now()}`);
    setConversationId(null);
    setMessages([]);
    if (mode === "panel") setShowHistoryDrawer(false);
  };

  const handleSelectThread = (thread) => {
    voice.stopSpeech();
    setErrorMessage("");
    setComparedCards([]);
    setActiveThreadId(thread.localId);
    setConversationId(thread.conversationId || null);
    setMessages(Array.isArray(thread.messages) ? thread.messages : []);
    if (mode === "panel") setShowHistoryDrawer(false);
  };

  const handleDeleteThread = (e, localId) => {
    e.stopPropagation();
    const target = threads.find((t) => t.localId === localId);
    if (target?.conversationId) {
      resetTravelAssistantSession(target.conversationId).catch(() => {});
    }
    setThreads((prev) => {
      const next = prev.filter((t) => t.localId !== localId);
      saveSessionThreads(next);
      return next;
    });
    if (localId === activeThreadId) {
      setActiveThreadId(`t_${Date.now()}`);
      setConversationId(null);
      setMessages([]);
    }
  };

  const handleSend = async (overrideText, opts = {}) => {
    const rawText = String(overrideText ?? inputValue).trim();
    if (!rawText || isSending) return;

    voice.stopSpeech();
    setErrorMessage("");
    setLastFailedPrompt("");
    if (!overrideText) setInputValue("");

    const text = normalizeMultilingualTravelQuery(rawText) || rawText;
    const optimisticUser = {
      id: `u_${Date.now()}`,
      role: "user",
      content: rawText,
      createdAtUtc: new Date().toISOString(),
    };

    const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant") || null;
    const voiceCmd = parseVoiceActionCommand(rawText, { lastAssistantMessage: lastAssistant });
    if (voiceCmd) {
      setMessages((prev) => [...prev, optimisticUser]);
      if (voiceCmd.type === "COMPARE_CARDS") {
        setComparedCards(voiceCmd.cards);
        const ack = { id: `vc_${Date.now()}`, role: "assistant", content: voiceCmd.spokenReply };
        setMessages((prev) => [...prev, ack]);
        voice.speakResponse(ack.id, ack.content);
        return;
      }
      if (voiceCmd.type === "CLEAR_COMPARE") {
        setComparedCards([]);
        const ack = { id: `vc_${Date.now()}`, role: "assistant", content: "Cleared your comparison view." };
        setMessages((prev) => [...prev, ack]);
        voice.speakResponse(ack.id, ack.content);
        return;
      }
      if (voiceCmd.type === "NAVIGATE_ACTION" && voiceCmd.action?.route) {
        const ack = { id: `vc_${Date.now()}`, role: "assistant", content: voiceCmd.spokenReply };
        setMessages((prev) => [...prev, ack]);
        voice.speakResponse(ack.id, ack.content);
        handleNavigateSafe(voiceCmd.action.route, voiceCmd.action);
        return;
      }
      if (voiceCmd.type === "ITINERARY_EDIT") {
        handleUpdateItinerary(voiceCmd.edit);
        const ack = { id: `vc_${Date.now()}`, role: "assistant", content: voiceCmd.spokenReply };
        setMessages((prev) => [...prev, ack]);
        voice.speakResponse(ack.id, ack.content);
        return;
      }
    }

    setMessages((prev) => [...prev, optimisticUser]);
    setIsSending(true);

    try {
      const langShort = String(voice.voiceSettings.language || "en").slice(0, 2).toLowerCase();
      const messageWithLoc =
        userLocation?.city && /\bnearby\b/i.test(text) && !new RegExp(userLocation.city, "i").test(text)
          ? `${text} in ${userLocation.city}`
          : text;

      const res = await sendTravelAssistantMessage({
        message: messageWithLoc,
        conversationId,
        language: langShort,
        activeVertical: inferActiveVertical(location.pathname),
        currentPath: `${location.pathname}${location.search}`,
        isVoiceInput: Boolean(opts?.fromVoice),
      });

      if (res?.conversationId && res.conversationId !== conversationId) {
        setConversationId(res.conversationId);
      }

      const assistantMsg = {
        id: `a_${Date.now()}`,
        role: "assistant",
        content: res?.reply || "Here is what I found for you.",
        intent: res?.intent || "general",
        cards: Array.isArray(res?.cards) ? res.cards : [],
        suggestedActions: Array.isArray(res?.quickReplies) ? res.quickReplies : [],
        disclaimer: res?.disclaimer || null,
        createdAtUtc: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      voice.speakResponse(assistantMsg.id, assistantMsg.content, { cards: assistantMsg.cards });
    } catch (err) {
      setErrorMessage(err?.message || "Failed to reach Pick&Book Travel Assistant. Please try again.");
      setLastFailedPrompt(rawText);
    } finally {
      setIsSending(false);
    }
  };
  sendFnRef.current = handleSend;

  const handleRequestLocation = () => {
    if (!navigator?.geolocation) {
      setLocationStatus("Browser geolocation is unavailable. Enter a city name instead.");
      return;
    }
    setLocationStatus("Detecting location...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = {
          latitude: Number(pos.coords.latitude.toFixed(5)),
          longitude: Number(pos.coords.longitude.toFixed(5)),
        };
        setUserLocation(coords);
        setGpsPermissionGranted(true);
        setLocationStatus("GPS location shared");
        try {
          const placesRes = await fetchNearbyPlaces({
            latitude: coords.latitude,
            longitude: coords.longitude,
            category: nearbyCategory,
            radiusKm: nearbyRadiusKm,
          });
          if (placesRes?.places) {
            const cards = placesRes.places.slice(0, 8).map((p) => ({
              cardType: "nearby_place",
              title: p.name,
              subtitle: `${p.category} · ${p.distanceLabel}`,
              data: p,
              actions: [{ label: "Open Map", type: "open_map", route: p.navigationUrl }],
            }));
            setMessages((prev) => [
              ...prev,
              {
                id: `loc_${Date.now()}`,
                role: "assistant",
                content: `Here are nearby places within **${nearbyRadiusKm} km** of your shared location:`,
                intent: "nearby",
                cards,
              },
            ]);
          }
        } catch {}
      },
      () => {
        setGpsPermissionGranted(false);
        setLocationStatus("Location permission declined. Enter a preferred city instead.");
      }
    );
  };

  const handleNearbyFilterSearch = async (radiusVal = nearbyRadiusKm, categoryVal = nearbyCategory) => {
    setNearbyRadiusKm(radiusVal);
    setNearbyCategory(categoryVal);
    const dest = nearbyDestinationInput.trim() || userLocation?.city || "";
    if (!dest && !userLocation) return;

    setIsSending(true);
    try {
      const placesRes = await fetchNearbyPlaces({
        destination: dest || undefined,
        latitude: !dest ? userLocation?.latitude : undefined,
        longitude: !dest ? userLocation?.longitude : undefined,
        category: categoryVal,
        radiusKm: radiusVal,
      });
      const cards = (placesRes?.places || []).slice(0, 8).map((p) => ({
        cardType: "nearby_place",
        title: p.name,
        subtitle: `${p.category} · ${p.distanceLabel}`,
        data: p,
        actions: [{ label: "Open Map", type: "open_map", route: p.navigationUrl }],
      }));
      setMessages((prev) => [
        ...prev,
        {
          id: `nearby_${Date.now()}`,
          role: "assistant",
          content: cards.length
            ? `Showing ${cards.length} places (${categoryVal}, within ${radiusVal} km):`
            : placesRes?.message || "No places matched that filter.",
          intent: "nearby",
          cards,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleUpdateItinerary = ({ action, dayIndex, placeIndex, placeName, itinerary }) => {
    if (!itinerary) return;
    if (action === "regenerate") {
      handleSend(`Plan a ${itinerary.days || 3}-day trip to ${itinerary.destination} under ₹${itinerary.estimatedBudgetInr || 20000}`);
      return;
    }

    setMessages((prev) =>
      prev.map((m) => {
        if (!Array.isArray(m.cards)) return m;
        const nextCards = m.cards.map((c) => {
          if (c.cardType !== "itinerary" || c.data?.destination !== itinerary.destination) return c;
          const nextDays = (c.data.dayWisePlan || []).map((d, dIdx) => {
            if (dIdx !== dayIndex) return d;
            const places = [...(d.places || [])];
            if (action === "add_place" && placeName) places.push(placeName);
            if (action === "remove_place") places.splice(placeIndex, 1);
            if (action === "move_up" && placeIndex > 0) {
              [places[placeIndex - 1], places[placeIndex]] = [places[placeIndex], places[placeIndex - 1]];
            }
            if (action === "move_down" && placeIndex < places.length - 1) {
              [places[placeIndex + 1], places[placeIndex]] = [places[placeIndex], places[placeIndex + 1]];
            }
            return { ...d, places };
          });
          return { ...c, data: { ...c.data, dayWisePlan: nextDays } };
        });
        return { ...m, cards: nextCards };
      })
    );
  };

  const handleToggleCompare = (card) => {
    setComparedCards((prev) => {
      const exists = prev.some((c) => c === card || (c.title === card.title && c.subtitle === card.subtitle));
      if (exists) return prev.filter((c) => c !== card && !(c.title === card.title && c.subtitle === card.subtitle));
      return [...prev.slice(-2), card];
    });
  };

  const showNearbyToolsBar = useMemo(() => {
    const last = messages[messages.length - 1];
    return last?.intent === "nearby";
  }, [messages]);

  return (
    <div className={`askai-shell ${mode === "full" ? "askai-shell-full" : "askai-shell-panel"} ${isFullscreen ? "askai-shell-fullscreen" : ""}`}>
      {(showHistoryDrawer || mode === "full") && (
        <aside className={`askai-sidebar ${showHistoryDrawer ? "open" : ""}`}>
          <div className="askai-sidebar-header">
            <button type="button" className="askai-new-chat-btn" onClick={handleNewChat}>
              <MessageSquarePlus size={16} /> New Chat
            </button>
            {mode === "panel" && (
              <button type="button" className="askai-icon-btn" onClick={() => setShowHistoryDrawer(false)} aria-label="Close history">
                <X size={16} />
              </button>
            )}
          </div>
          <div className="askai-sidebar-section-title">Recent Conversations</div>
          <div className="askai-session-list">
            {threads.length === 0 ? (
              <div className="askai-empty-sessions">No saved chats in this session yet. Start asking below!</div>
            ) : (
              threads.map((s) => (
                <div
                  key={s.localId}
                  className={`askai-session-item ${s.localId === activeThreadId ? "active" : ""}`}
                  onClick={() => handleSelectThread(s)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="askai-session-title">{s.title || "Travel Chat"}</div>
                  {s.lastMessagePreview && <div className="askai-session-preview">{s.lastMessagePreview}</div>}
                  <button
                    type="button"
                    className="askai-session-del"
                    onClick={(e) => handleDeleteThread(e, s.localId)}
                    aria-label="Delete conversation"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
      )}

      <div className="askai-main">
        <header className="askai-header">
          <div className="askai-header-left">
            <button
              type="button"
              className="askai-icon-btn askai-history-toggle"
              onClick={() => setShowHistoryDrawer((p) => !p)}
              title="Conversation History"
              aria-label="Conversation History"
            >
              <History size={17} />
            </button>
            <div className="askai-brand-badge">
              <Sparkles size={17} />
            </div>
            <div className="askai-title-stack">
              <div className="askai-title-row">
                <h2 className="askai-header-title">Ask AI</h2>
                <span className="askai-online-pill">
                  <span className="askai-online-dot" /> Online
                </span>
              </div>
              <span className="askai-header-subtitle">Pick&amp;Book – Live Search, Coupons, Itineraries &amp; Support</span>
            </div>
          </div>

          <div className="askai-header-actions">
            {config.voiceEnabled !== false && (
              <button
                type="button"
                className={`askai-chip-btn ${voice.voiceConversationActive ? "voice-active" : ""}`}
                onClick={() =>
                  voice.voiceConversationActive
                    ? voice.endVoiceConversation()
                    : voice.startVoiceConversation()
                }
                title={voice.voiceConversationActive ? "End continuous voice chat" : "Start hands-free voice chat"}
              >
                {voice.voiceConversationActive ? <PhoneOff size={14} /> : <PhoneCall size={14} />}
                <span>{voice.voiceConversationActive ? "End Voice" : "Voice Chat"}</span>
              </button>
            )}

            <button
              type="button"
              className="askai-icon-btn"
              onClick={() => voice.updateVoiceSettings((p) => ({ ...p, isMuted: !p.isMuted }))}
              title={voice.voiceSettings.isMuted ? "Enable sound" : "Disable sound"}
              aria-label={voice.voiceSettings.isMuted ? "Enable sound" : "Disable sound"}
            >
              {voice.voiceSettings.isMuted || !voice.voiceSettings.voiceOutputEnabled ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            <button
              type="button"
              className={`askai-icon-btn ${showVoiceSettings ? "active" : ""}`}
              onClick={() => setShowVoiceSettings((p) => !p)}
              title="Voice & Language Settings"
              aria-label="Voice & Language Settings"
            >
              <SlidersHorizontal size={16} />
            </button>

            <button type="button" className="askai-chip-btn" onClick={handleNewChat} title="Start New Chat">
              <MessageSquarePlus size={14} /> <span>New Chat</span>
            </button>

            {mode === "panel" && onExpandToFullPage ? (
              <button
                type="button"
                className="askai-icon-btn"
                onClick={() => {
                  if (voice.voiceConversationActive) voice.endVoiceConversation();
                  else voice.cancelListening();
                  onExpandToFullPage();
                }}
                title="Expand to full screen"
                aria-label="Expand to full screen"
              >
                <Expand size={16} />
              </button>
            ) : (
              <button
                type="button"
                className={`askai-icon-btn ${isFullscreen ? "active" : ""}`}
                onClick={() => setIsFullscreen((p) => !p)}
                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            )}

            {mode === "panel" && onClosePanel && (
              <button
                type="button"
                className="askai-icon-btn"
                onClick={() => {
                  if (voice.voiceConversationActive) voice.endVoiceConversation();
                  else {
                    voice.cancelListening();
                    voice.stopSpeech();
                  }
                  onClosePanel();
                }}
                title="Minimize Ask AI"
                aria-label="Minimize Ask AI"
              >
                <Minimize2 size={16} />
              </button>
            )}
          </div>
        </header>

        <div className="askai-context-bar">
          <div className="askai-context-location">
            <MapPin size={14} className="askai-context-pin" />
            {gpsPermissionGranted && userLocation?.latitude != null ? (
              <span className="askai-location-badge granted">
                GPS Shared ({userLocation.latitude}, {userLocation.longitude})
              </span>
            ) : userLocation?.city ? (
              <span className="askai-location-badge city">
                City: <strong>{userLocation.city}</strong>
              </span>
            ) : (
              <span className="askai-location-badge muted">Location not shared</span>
            )}

            <form
              className="askai-city-picker"
              onSubmit={(e) => {
                e.preventDefault();
                const cityVal = preferredCityInput.trim();
                if (!cityVal) return;
                setUserLocation((prev) => ({ ...(prev || {}), city: cityVal }));
                setLocationStatus(`Preferred city updated to ${cityVal}`);
                setPreferredCityInput("");
              }}
            >
              <input
                type="text"
                placeholder="Set city (e.g. Hyderabad)"
                value={preferredCityInput}
                onChange={(e) => setPreferredCityInput(e.target.value)}
                aria-label="Preferred city location"
              />
              {preferredCityInput.trim() && (
                <button type="submit" className="askai-context-mini-btn">Set</button>
              )}
            </form>

            <button
              type="button"
              className={`askai-context-mini-btn ${gpsPermissionGranted ? "active" : ""}`}
              onClick={handleRequestLocation}
              title="Grant GPS location permission for nearby places"
            >
              <LocateFixed size={12} /> {gpsPermissionGranted ? "Refresh GPS" : "Share Location"}
            </button>
          </div>

          <div className="askai-context-lang">
            <Globe size={14} className="askai-context-pin" />
            <select
              className="askai-lang-select"
              value={voice.voiceSettings.language}
              onChange={(e) => voice.updateVoiceSettings({ language: e.target.value, voiceName: "" })}
              aria-label="Language selection"
            >
              {VOICE_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label} ({l.nativeLabel})
                </option>
              ))}
            </select>
          </div>
        </div>

        {showVoiceSettings && (
          <div className="askai-voice-settings-panel">
            <div className="askai-voice-toggles">
              <label>
                <input
                  type="checkbox"
                  checked={voice.voiceSettings.voiceOutputEnabled}
                  onChange={(e) => voice.updateVoiceSettings({ voiceOutputEnabled: e.target.checked })}
                />
                <span>Speak AI Responses</span>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={voice.voiceSettings.autoSendVoice}
                  onChange={(e) => voice.updateVoiceSettings({ autoSendVoice: e.target.checked })}
                />
                <span>Auto-send after speaking</span>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={voice.voiceSettings.conversationMode === "continuous"}
                  onChange={(e) =>
                    e.target.checked
                      ? voice.startVoiceConversation()
                      : voice.endVoiceConversation()
                  }
                />
                <span>Continuous Conversation Mode</span>
              </label>
            </div>
            <div className="askai-voice-settings-grid">
              <label className="askai-voice-setting-field">
                <span>Speech Speed ({Number(voice.voiceSettings.speechRate || 1).toFixed(2)}x)</span>
                <input
                  type="range"
                  min="0.75"
                  max="1.5"
                  step="0.05"
                  value={voice.voiceSettings.speechRate}
                  onChange={(e) => voice.updateVoiceSettings({ speechRate: Number(e.target.value) })}
                />
              </label>
              <label className="askai-voice-setting-field">
                <span>System Voice ({voice.availableVoices.length} available)</span>
                <select
                  value={voice.voiceSettings.voiceName}
                  onChange={(e) => voice.updateVoiceSettings({ voiceName: e.target.value })}
                >
                  <option value="">Auto-select for {voice.voiceSettings.language}</option>
                  {voice.availableVoices.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        )}

        {locationStatus && <div className="askai-location-banner">{locationStatus}</div>}

        <div className="askai-messages-scroll">
          {messages.length === 0 ? (
            <div className="askai-welcome-container">
              <section className="askai-welcome-banner">
                <div className="askai-welcome-copy">
                  <span className="askai-welcome-eyebrow">
                    <Sparkles size={13} /> Pick&amp;Book Smart Concierge
                  </span>
                  <h3>Hi! Where would you like to travel today?</h3>
                  <p>
                    Search live buses, flights, and hotels, plan custom trips, discover nearby places, check active offers, and view your bookings or refunds.
                  </p>
                </div>
                <div className="askai-welcome-illustration">
                  <TravelAiIllustration />
                </div>
              </section>

              <div className="askai-booking-grid">
                {PRIMARY_BOOKING_CARDS.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    className="askai-booking-card-btn"
                    onClick={() => handleSend(card.prompt)}
                  >
                    <span className="askai-booking-card-icon">
                      <QuickIcon type={card.icon} size={20} />
                    </span>
                    <span className="askai-booking-card-body">
                      <strong>{card.title}</strong>
                      <small>{card.description}</small>
                    </span>
                    <span className="askai-booking-card-arrow">
                      <ArrowRight size={17} />
                    </span>
                  </button>
                ))}
              </div>

              <div className="askai-also-ask">
                <div className="askai-suggested-heading">You can also ask me about</div>
                <div className="askai-also-ask-row">
                  {ADDITIONAL_SHORTCUTS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="askai-shortcut-pill"
                      onClick={() => handleSend(item.prompt)}
                    >
                      <QuickIcon type={item.icon} size={14} />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="askai-messages-list">
              {messages.map((m, idx) => (
                <div key={m.id || idx} className={`askai-msg-row ${m.role === "user" ? "user" : "assistant"}`}>
                  <div className={`askai-msg-bubble ${m.role === "user" ? "user" : "assistant"}`}>
                    <div className="askai-msg-text">{renderFormattedText(m.content)}</div>

                    {Array.isArray(m.cards) && m.cards.length > 0 && (
                      <div className="askai-cards-stack">
                        {m.cards.map((card, cIdx) => (
                          <TravelAssistantStructuredCard
                            key={cIdx}
                            card={card}
                            onNavigate={(route, actionMeta) => handleNavigateSafe(route, actionMeta)}
                            onPrompt={(pText) => handleSend(pText)}
                            onApplyCoupon={async (payload) => {
                              try {
                                const res = await validateTravelCoupon(payload);
                                const d = res?.data;
                                if (d?.isValid) {
                                  return `Valid coupon ${payload.couponCode}: saves ₹${d.discountAmount} (Final ₹${d.finalTotal})`;
                                }
                                return d?.message || res?.message || "Coupon not eligible.";
                              } catch (err) {
                                return err?.message || "Coupon validation failed.";
                              }
                            }}
                            onToggleCompare={handleToggleCompare}
                            isCompared={comparedCards.includes(card)}
                            onUpdateItinerary={handleUpdateItinerary}
                          />
                        ))}
                      </div>
                    )}

                    {Array.isArray(m.suggestedActions) && m.suggestedActions.length > 0 && (
                      <div className="askai-followup-row">
                        {m.suggestedActions.map((s, sIdx) => (
                          <button key={sIdx} type="button" className="askai-followup-chip" onClick={() => handleSend(s)}>
                            {s}
                          </button>
                        ))}
                      </div>
                    )}

                    {m.role === "assistant" && (
                      <div className="askai-msg-voice-bar">
                        <button
                          type="button"
                          className={`askai-voice-mini-btn ${voice.speakingMessageId === (m.id || idx) ? "active" : ""}`}
                          onClick={() => voice.speakResponse(m.id || idx, m.content, { cards: m.cards, forcePlay: true })}
                          title="Read this response aloud"
                        >
                          <Volume2 size={12} /> {voice.speakingMessageId === (m.id || idx) ? "Replay" : "Listen"}
                        </button>
                        {voice.speakingMessageId === (m.id || idx) && voice.speechStatus === "speaking" && (
                          <button type="button" className="askai-voice-mini-btn" onClick={voice.pauseSpeech}>
                            <Pause size={12} /> Pause
                          </button>
                        )}
                        {voice.speakingMessageId === (m.id || idx) && voice.speechStatus === "paused" && (
                          <button type="button" className="askai-voice-mini-btn" onClick={voice.resumeSpeech}>
                            <Play size={12} /> Resume
                          </button>
                        )}
                        {voice.speakingMessageId === (m.id || idx) && voice.speechStatus !== "idle" && (
                          <button type="button" className="askai-voice-mini-btn" onClick={voice.stopSpeech}>
                            <Square size={11} /> Stop
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {showNearbyToolsBar && (
                <div className="askai-nearby-toolbar">
                  <input
                    type="text"
                    placeholder="Destination city (optional if location shared)"
                    value={nearbyDestinationInput}
                    onChange={(e) => setNearbyDestinationInput(e.target.value)}
                  />
                  <select value={nearbyCategory} onChange={(e) => handleNearbyFilterSearch(nearbyRadiusKm, e.target.value)}>
                    <option value="all">All Categories</option>
                    <option value="attractions">Tourist Attractions</option>
                    <option value="restaurants">Restaurants</option>
                    <option value="shopping">Shopping</option>
                    <option value="beaches">Beaches</option>
                    <option value="temples">Temples &amp; Monuments</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="adventure">Adventure</option>
                    <option value="family">Family-Friendly</option>
                  </select>
                  <div className="askai-radius-pills">
                    {[5, 10, 25, 50].map((km) => (
                      <button
                        key={km}
                        type="button"
                        className={nearbyRadiusKm === km ? "active" : ""}
                        onClick={() => handleNearbyFilterSearch(km, nearbyCategory)}
                      >
                        Within {km} km
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isSending && (
                <div className="askai-msg-row assistant">
                  <div className="askai-typing-indicator" aria-label="Travel assistant is thinking">
                    <span /><span /><span />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {comparedCards.length >= 2 && (
          <div className="askai-compare-bar">
            <div className="askai-compare-head">
              <strong><GitCompare size={14} /> Side-by-Side Comparison ({comparedCards.length})</strong>
              <button type="button" className="askai-btn-outline" onClick={() => setComparedCards([])}>Clear</button>
            </div>
            <div className="askai-compare-grid">
              {comparedCards.map((c, idx) => (
                <div key={idx} className="askai-compare-col">
                  <strong>{c.title}</strong>
                  <div>{c.subtitle}</div>
                  <div>Fare: <strong>₹{Number(c.data?.fareInr || c.data?.priceInr || 0).toLocaleString("en-IN")}</strong></div>
                  <div>Duration: {c.data?.durationLabel || c.data?.duration || "--"}</div>
                  <div>Departs: {String(c.data?.departureTime || "--").slice(0, 16)}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="askai-error-banner" role="alert">
            <AlertCircle size={15} />
            <span>{errorMessage}</span>
            {lastFailedPrompt && (
              <button type="button" onClick={() => handleSend(lastFailedPrompt)}>
                <RefreshCw size={13} /> Retry
              </button>
            )}
          </div>
        )}

        {(voice.recognitionStatus !== "idle" ||
          voice.speechStatus !== "idle" ||
          voice.voiceError ||
          voice.voiceConversationActive) && (
          <div className="askai-voice-live-bar" aria-live="polite">
            <div className="askai-voice-live-left">
              {voice.recognitionStatus === "listening" && (
                <div className="askai-waveform" aria-hidden="true">
                  {voice.waveformBars.map((h, i) => (
                    <span key={i} className="askai-waveform-bar" style={{ height: `${Math.round((h / 100) * 22)}px` }} />
                  ))}
                </div>
              )}
              <div style={{ minWidth: 0 }}>
                <div className="askai-voice-status-text">
                  {voice.voiceError
                    ? voice.voiceError
                    : voice.recognitionStatus === "listening"
                      ? voiceStrings.listening
                      : voice.recognitionStatus === "paused"
                        ? voiceStrings.paused
                        : voice.recognitionStatus === "requesting"
                          ? "Requesting microphone..."
                          : voice.speechStatus !== "idle"
                            ? voiceStrings.speaking
                            : voiceStrings.continuousOn}
                </div>
                {voice.interimTranscript && (
                  <div className="askai-voice-interim">"{voice.interimTranscript}"</div>
                )}
              </div>
            </div>

            <div className="askai-voice-live-controls">
              {voice.recognitionStatus === "listening" && (
                <>
                  <button type="button" className="askai-voice-mini-btn" onClick={voice.pauseListening}>
                    <Pause size={12} /> Pause
                  </button>
                  <button type="button" className="askai-voice-mini-btn active" onClick={voice.stopListening}>
                    <Square size={11} /> Stop
                  </button>
                  <button type="button" className="askai-voice-mini-btn" onClick={voice.cancelListening}>
                    <X size={12} /> Cancel
                  </button>
                </>
              )}
              {voice.recognitionStatus === "paused" && (
                <>
                  <button type="button" className="askai-voice-mini-btn active" onClick={() => voice.startListening()}>
                    <Play size={12} /> Resume
                  </button>
                  <button type="button" className="askai-voice-mini-btn" onClick={voice.cancelListening}>
                    <X size={12} /> Cancel
                  </button>
                </>
              )}
              {voice.speechStatus !== "idle" && (
                <>
                  <button type="button" className="askai-voice-mini-btn active" onClick={voice.interruptAndSpeak}>
                    <Mic size={12} /> Interrupt &amp; Speak
                  </button>
                  <button type="button" className="askai-voice-mini-btn" onClick={voice.stopSpeech}>
                    <Square size={11} /> Mute Reply
                  </button>
                </>
              )}
              {voice.voiceError && (
                <>
                  <button type="button" className="askai-voice-mini-btn active" onClick={() => voice.startListening()}>
                    <RefreshCw size={12} /> Retry Mic
                  </button>
                  <button type="button" className="askai-voice-mini-btn" onClick={() => voice.setVoiceError("")}>
                    <X size={12} /> Dismiss
                  </button>
                </>
              )}
              {voice.voiceConversationActive && (
                <button type="button" className="askai-btn-primary" style={{ padding: "5px 10px", fontSize: "11.5px" }} onClick={voice.endVoiceConversation}>
                  <PhoneOff size={12} /> {voiceStrings.endConversation}
                </button>
              )}
            </div>
          </div>
        )}

        <footer className="askai-input-footer">
          <form
            className="askai-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            {config.voiceEnabled !== false && (
              <button
                type="button"
                className={`askai-mic-btn ${
                  voice.recognitionStatus === "listening"
                    ? "listening"
                    : voice.recognitionStatus === "paused"
                      ? "paused"
                      : ""
                }`}
                onClick={() => {
                  if (voice.recognitionStatus === "listening") voice.stopListening();
                  else voice.startListening();
                }}
                aria-label={voice.recognitionStatus === "listening" ? "Stop voice input" : "Start voice input"}
                title={
                  voice.isSttSupported
                    ? voice.recognitionStatus === "listening"
                      ? "Stop recording"
                      : voiceStrings.tapMic
                    : voiceStrings.unsupported
                }
              >
                {voice.recognitionStatus === "listening" ? <MicOff size={20} /> : <Mic size={20} />}
              </button>
            )}

            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask anything or tap the mic to speak..."
              disabled={isSending}
            />

            {config.voiceEnabled !== false && (
              <button
                type="button"
                className={`askai-continuous-pill ${voice.voiceConversationActive ? "active" : ""}`}
                onClick={() =>
                  voice.voiceConversationActive
                    ? voice.endVoiceConversation()
                    : voice.startVoiceConversation()
                }
                title="Toggle continuous hands-free voice conversation"
              >
                {voice.voiceConversationActive ? <PhoneOff size={13} /> : <PhoneCall size={13} />}
                <span>{voice.voiceConversationActive ? "Live Voice On" : "Voice Mode"}</span>
              </button>
            )}

            <button
              type="submit"
              className="askai-send-btn"
              disabled={isSending || !inputValue.trim()}
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>
          <div className="askai-input-helper">
            Tap the mic to speak or enable continuous voice chat. Read-only live discovery — complete checkout securely on Pick&amp;Book.
          </div>
        </footer>
      </div>
    </div>
  );
}
