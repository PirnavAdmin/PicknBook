import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  MessageCircle,
  Send,
  X,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Headphones,
} from "lucide-react";
import { UserContext } from "../../contexts/UserContext";
import { getChatbotConfig, sendChatbotMessage } from "../../services/chatbotService";
import {
  buildChatStorageKey,
  isSafeInternalActionPath,
  shouldDisplayChatbot,
} from "../../utils/chatbotVisibility";
import "./TravelChatbotWidget.css";

const DEFAULT_STARTER_PROMPTS = [
  "Plan a 2-day Goa trip from Hyderabad",
  "Bus vs flight from Hyderabad to Bengaluru?",
  "Find flights from Hyderabad to Goa tomorrow",
  "How do cancellations and refunds work?",
];

const WELCOME_MESSAGE = {
  id: "welcome",
  role: "assistant",
  text: "Hi! I'm your Pick&Book Travel Concierge. Ask me to plan a trip, compare flight vs bus options, search routes, or help with tickets and refunds.",
  actions: [],
  quickReplies: DEFAULT_STARTER_PROMPTS.slice(0, 3),
};

function renderInlineBold(line, keyPrefix) {
  const parts = String(line || "").split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={`${keyPrefix}_b_${idx}`}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={`${keyPrefix}_t_${idx}`}>{part}</React.Fragment>;
  });
}

function renderFormattedText(text) {
  const lines = String(text || "").split(/\r?\n/);
  return lines.map((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      return <div key={`sp_${idx}`} className="pnb-chat-line-gap" />;
    }
    const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      return (
        <div key={`bl_${idx}`} className="pnb-chat-bullet">
          <span className="pnb-chat-bullet-dot">•</span>
          <span>{renderInlineBold(bulletMatch[1], `bl_${idx}`)}</span>
        </div>
      );
    }
    return (
      <div key={`ln_${idx}`} className="pnb-chat-line">
        {renderInlineBold(trimmed, `ln_${idx}`)}
      </div>
    );
  });
}

function detectVerticalHint(pathname, search) {
  const full = `${pathname || ""}${search || ""}`.toLowerCase();
  if (full.includes("flight")) return "flight";
  if (full.includes("bus")) return "bus";
  if (full.includes("hotel")) return "hotel";
  return "general";
}

function resolveSessionRole(userData) {
  if (typeof window === "undefined") {
    return "";
  }
  try {
    const adminToken = window.localStorage.getItem("adminToken") || window.sessionStorage.getItem("adminToken");
    const adminRole = window.localStorage.getItem("adminRole") || window.sessionStorage.getItem("adminRole");
    if (adminToken && adminRole && adminToken !== "null" && adminToken !== "undefined") {
      return adminRole;
    }
    const storedRole = window.localStorage.getItem("role") || window.sessionStorage.getItem("role");
    return storedRole || userData?.role || userData?.Role || "";
  } catch {
    return userData?.role || userData?.Role || "";
  }
}

export default function TravelChatbotWidget() {
  const location = useLocation();
  const navigate = useNavigate();
  const { userData } = useContext(UserContext) || {};
  const role = resolveSessionRole(userData);

  const visible = shouldDisplayChatbot(location.pathname, role);
  const storageKey = useMemo(
    () => buildChatStorageKey(userData?.id || userData?.Id || userData?.email || "guest"),
    [userData?.id, userData?.Id, userData?.email]
  );

  const [isOpen, setIsOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [maxMessageLength, setMaxMessageLength] = useState(500);
  const [starterPrompts, setStarterPrompts] = useState(DEFAULT_STARTER_PROMPTS);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const listEndRef = useRef(null);

  useEffect(() => {
    if (!visible) {
      setIsOpen(false);
      return;
    }

    try {
      const saved = window.sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }
    setMessages([WELCOME_MESSAGE]);
  }, [storageKey, visible]);

  useEffect(() => {
    if (!visible) return;
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(messages.slice(-20)));
    } catch {
      // Ignore storage quota issues
    }
  }, [messages, storageKey, visible]);

  useEffect(() => {
    if (!visible || !isOpen) return;
    let active = true;

    getChatbotConfig()
      .then((cfg) => {
        if (!active || !cfg) return;
        if (typeof cfg.enabled === "boolean") setEnabled(cfg.enabled);
        if (typeof cfg.maxMessageLength === "number" && cfg.maxMessageLength > 0) {
          setMaxMessageLength(cfg.maxMessageLength);
        }
        if (Array.isArray(cfg.starterPrompts) && cfg.starterPrompts.length > 0) {
          setStarterPrompts(cfg.starterPrompts);
          setMessages((prev) =>
            prev.length === 1 && prev[0].id === "welcome"
              ? [{ ...prev[0], quickReplies: cfg.starterPrompts.slice(0, 3) }]
              : prev
          );
        }
      })
      .catch(() => {
        // Keep defaults if config lookup fails transiently
      });

    return () => {
      active = false;
    };
  }, [visible, isOpen]);

  useEffect(() => {
    if (isOpen && listEndRef.current) {
      listEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isSending, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  if (!visible || !enabled) {
    return null;
  }

  const handleActionClick = (action, supportPrefill) => {
    if (!action || !isSafeInternalActionPath(action.path)) {
      return;
    }

    if (action.path.startsWith("/contact-us") && supportPrefill) {
      navigate(action.path, { state: { supportPrefill } });
    } else {
      navigate(action.path);
    }
    setIsOpen(false);
  };

  const handleReset = () => {
    const resetState = [
      {
        ...WELCOME_MESSAGE,
        quickReplies: starterPrompts.slice(0, 3),
      },
    ];
    setMessages(resetState);
    try {
      window.sessionStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
  };

  const submitMessage = async (rawText) => {
    const trimmed = String(rawText || "").trim();
    if (!trimmed || isSending) {
      return;
    }

    const boundedText = trimmed.slice(0, maxMessageLength);
    const userMsg = {
      id: `u_${Date.now()}`,
      role: "user",
      text: boundedText,
    };

    const historyPayload = messages
      .filter((m) => m.id !== "welcome" && (m.role === "user" || m.role === "assistant"))
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsSending(true);

    try {
      const response = await sendChatbotMessage({
        message: boundedText,
        history: historyPayload,
        context: {
          currentPath: location.pathname,
          activeVertical: detectVerticalHint(location.pathname, location.search),
        },
      });

      const assistantMsg = {
        id: `a_${Date.now()}`,
        role: "assistant",
        text: response?.reply || "Here is what I found to help with your trip.",
        actions: Array.isArray(response?.actions) ? response.actions : [],
        quickReplies: Array.isArray(response?.quickReplies) ? response.quickReplies : [],
        disclaimer: response?.disclaimer || "",
        supportPrefill: response?.supportPrefill || null,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          text:
            err?.message ||
            "I couldn't reach the assistant right now. You can search directly or reach our support team.",
          actions: [
            { type: "navigate", label: "Print / Fetch Ticket", path: "/print-ticket" },
            { type: "support", label: "Contact Support", path: "/contact-us" },
          ],
          quickReplies: ["Search flights", "Cancellation policy"],
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    submitMessage(input);
  };

  return (
    <div className="pnb-chat-root" data-testid="travel-chatbot-widget">
      {!isOpen ? (
        <button
          type="button"
          className="pnb-chat-launcher"
          onClick={() => setIsOpen(true)}
          aria-label="Open Pick&Book Travel Assistant"
        >
          <MessageCircle size={20} />
          <span className="pnb-chat-launcher-text">Travel Assistant</span>
        </button>
      ) : (
        <section className="pnb-chat-panel" aria-label="Pick&Book Travel Assistant">
          <header className="pnb-chat-header">
            <div className="pnb-chat-header-title">
              <div className="pnb-chat-badge-icon">
                <Sparkles size={17} />
              </div>
              <div>
                <h3>Pick&amp;Book Assistant</h3>
                <p>Flights, Buses, Hotels &amp; Support</p>
              </div>
            </div>

            <div className="pnb-chat-header-actions">
              <button
                type="button"
                className="pnb-chat-icon-btn"
                onClick={handleReset}
                title="Start new conversation"
                aria-label="Start new conversation"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                className="pnb-chat-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Close assistant"
                aria-label="Close assistant"
              >
                <X size={16} />
              </button>
            </div>
          </header>

          <div className="pnb-chat-body">
            {messages.map((msg, idx) => {
              const isLatestAssistant =
                msg.role === "assistant" && idx === messages.length - 1;

              return (
                <div key={msg.id} className={`pnb-chat-msg ${msg.role}`}>
                  <div className="pnb-chat-bubble">
                    {msg.role === "assistant" ? renderFormattedText(msg.text) : msg.text}
                  </div>

                  {msg.role === "assistant" &&
                    Array.isArray(msg.actions) &&
                    msg.actions.length > 0 && (
                      <div className="pnb-chat-actions">
                        {msg.actions
                          .filter((a) => isSafeInternalActionPath(a?.path))
                          .map((action, actionIdx) => (
                            <button
                              key={`${msg.id}_act_${actionIdx}`}
                              type="button"
                              className="pnb-chat-action-btn"
                              onClick={() =>
                                handleActionClick(action, msg.supportPrefill)
                              }
                            >
                              {action.type === "support" ? (
                                <Headphones size={13} />
                              ) : (
                                <ArrowRight size={13} />
                              )}
                              <span>{action.label}</span>
                            </button>
                          ))}
                      </div>
                    )}

                  {msg.role === "assistant" && msg.disclaimer && (
                    <div className="pnb-chat-disclaimer">{msg.disclaimer}</div>
                  )}

                  {isLatestAssistant &&
                    Array.isArray(msg.quickReplies) &&
                    msg.quickReplies.length > 0 && (
                      <div className="pnb-chat-chips">
                        {msg.quickReplies.map((chip, chipIdx) => (
                          <button
                            key={`${msg.id}_chip_${chipIdx}`}
                            type="button"
                            className="pnb-chat-chip"
                            onClick={() => submitMessage(chip)}
                            disabled={isSending}
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {isSending && (
              <div className="pnb-chat-msg assistant">
                <div className="pnb-chat-typing" aria-label="Assistant is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          <div className="pnb-chat-footer">
            <form className="pnb-chat-form" onSubmit={handleFormSubmit}>
              <input
                type="text"
                className="pnb-chat-input"
                value={input}
                maxLength={maxMessageLength}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about flights, buses, hotels, refunds..."
                aria-label="Ask Pick&Book Assistant"
                disabled={isSending}
              />
              <button
                type="submit"
                className="pnb-chat-send-btn"
                disabled={isSending || !input.trim()}
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </form>
            <div className="pnb-chat-note">
              Customer travel guide only · Never share passwords, OTPs, or card PINs
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
