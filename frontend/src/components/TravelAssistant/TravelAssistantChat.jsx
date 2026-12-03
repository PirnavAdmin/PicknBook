import React, { useEffect, useRef, useState } from "react";
import { Compass, Mic, MicOff, RotateCcw, Send, X } from "lucide-react";
import { TRAVEL_ASSISTANT_LANGUAGES } from "../../utils/travelAssistantSafety";
import MessageBubble from "./MessageBubble";

export default function TravelAssistantChat({
  messages,
  language,
  onLanguageChange,
  voiceEnabled,
  maxMessageLength,
  isSending,
  onSendMessage,
  onReset,
  onClose,
  onNavigate,
  onActionClick,
}) {
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState("");
  const listEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (listEndRef.current) {
      listEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isSending]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop?.();
      } catch {}
    };
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      try {
        recognitionRef.current?.stop?.();
      } catch {}
      setIsListening(false);
      onClose();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;
    setVoiceNotice("");
    onSendMessage(input.trim());
    setInput("");
  };

  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;
    setVoiceNotice("");

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNotice("Voice recognition is not supported in this browser. Please type your query.");
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop?.();
      } catch {}
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang =
        language === "hi"
          ? "hi-IN"
          : language === "te"
          ? "te-IN"
          : language === "ta"
          ? "ta-IN"
          : language === "kn"
          ? "kn-IN"
          : "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (evt) => {
        const transcript = evt.results?.[0]?.[0]?.transcript || "";
        if (transcript.trim()) {
          onSendMessage(transcript.trim(), null, true);
        }
        setIsListening(false);
      };
      recognition.onerror = (evt) => {
        setIsListening(false);
        const errCode = evt?.error || "";
        if (errCode === "not-allowed" || errCode === "service-not-allowed") {
          setVoiceNotice("Microphone permission denied. Enable mic access or type your query.");
        } else if (errCode === "no-speech") {
          setVoiceNotice("No speech detected. Try again or type your query.");
        } else if (errCode !== "aborted") {
          setVoiceNotice("Voice recognition service is unavailable right now. Please type your query.");
        }
      };
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNotice("Could not start voice input in this browser.");
    }
  };

  const supportsBrowserSpeech =
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  return (
    <section
      className="pnb-ta-panel"
      role="dialog"
      aria-modal="false"
      aria-labelledby="pnb-ta-dialog-title"
      onKeyDown={handleKeyDown}
    >
      <header className="pnb-ta-header">
        <div className="pnb-ta-header-title">
          <div className="pnb-ta-badge-icon" aria-hidden="true">
            <Compass size={18} />
          </div>
          <div>
            <h3 id="pnb-ta-dialog-title">Pick&amp;Book Travel Discovery</h3>
            <p>Live Buses, Flights, Hotels &amp; Compare</p>
          </div>
        </div>

        <div className="pnb-ta-header-actions">
          <select
            className="pnb-ta-lang-select"
            aria-label="Preferred language"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
          >
            {TRAVEL_ASSISTANT_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="pnb-ta-icon-btn"
            onClick={onReset}
            title="Start new search session"
            aria-label="Start new search session"
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="pnb-ta-icon-btn"
            onClick={onClose}
            title="Close Travel Discovery Assistant"
            aria-label="Close Travel Discovery Assistant"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="pnb-ta-body" role="log" aria-live="polite" aria-relevant="additions">
        {messages.map((msg, idx) => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            isLatestAssistant={msg.role === "assistant" && idx === messages.length - 1}
            isSending={isSending}
            onPrompt={(text, refId) => onSendMessage(text, refId, false)}
            onNavigate={onNavigate}
            onActionClick={onActionClick}
            onRetry={(retryText) => onSendMessage(retryText, null, false)}
          />
        ))}

        {isSending && (
          <div className="pnb-ta-msg assistant">
            <div className="pnb-ta-typing" aria-label="Searching live options">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
        <div ref={listEndRef} />
      </div>

      <div className="pnb-ta-footer">
        {voiceNotice && (
          <div className="pnb-ta-voice-notice" role="status" aria-live="polite">
            {voiceNotice}
          </div>
        )}
        <form className="pnb-ta-form" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="text"
            className="pnb-ta-input"
            value={input}
            maxLength={maxMessageLength}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search buses, flights, hotels or compare..."
            aria-label="Travel discovery query"
            disabled={isSending}
          />
          {voiceEnabled && (
            <button
              type="button"
              className={`pnb-ta-mic-btn ${isListening ? "listening" : ""}`}
              onClick={toggleVoiceInput}
              disabled={isSending}
              aria-pressed={isListening}
              title={
                !supportsBrowserSpeech
                  ? "Voice recognition unavailable in this browser"
                  : isListening
                  ? "Stop voice input"
                  : "Speak your travel request"
              }
              aria-label={isListening ? "Stop voice input" : "Voice input"}
            >
              {isListening ? <MicOff size={16} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
            </button>
          )}
          <button
            type="submit"
            className="pnb-ta-send-btn"
            disabled={isSending || !input.trim()}
            aria-label="Send message"
          >
            <Send size={16} aria-hidden="true" />
          </button>
        </form>
        <div className="pnb-ta-note">
          Read-only travel discovery · Continue on PickNBook to complete booking
        </div>
      </div>
    </section>
  );
}
