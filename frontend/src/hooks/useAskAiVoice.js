/* eslint-disable */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_VOICE_SETTINGS,
  getVoiceLanguageMeta,
  getVoiceUiStrings,
  sanitizeTextForSpeech,
  selectPreferredSpeechVoice,
} from "../utils/askAiVoiceUtils";

const VOICE_SETTINGS_STORAGE_KEY = "travel_assistant_voice_settings_v2";

function loadSavedVoiceSettings() {
  if (typeof window === "undefined") return DEFAULT_VOICE_SETTINGS;
  try {
    const raw = window.localStorage.getItem(VOICE_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_VOICE_SETTINGS;
    return { ...DEFAULT_VOICE_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_VOICE_SETTINGS;
  }
}

export default function useAskAiVoice({ onTranscriptChange, onAutoSubmitTranscript }) {
  const [voiceSettings, setVoiceSettings] = useState(() => loadSavedVoiceSettings());
  const [recognitionStatus, setRecognitionStatus] = useState("idle");
  const [voiceError, setVoiceError] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [lastFinalTranscript, setLastFinalTranscript] = useState("");
  const [waveformBars, setWaveformBars] = useState(() => Array(12).fill(18));
  const [voiceConversationActive, setVoiceConversationActive] = useState(false);

  const [availableVoices, setAvailableVoices] = useState([]);
  const [speechStatus, setSpeechStatus] = useState("idle");
  const [speakingMessageId, setSpeakingMessageId] = useState(null);

  const recognitionRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioContextRef = useRef(null);
  const rafRef = useRef(null);
  const manualStopRef = useRef(false);
  const pausedByUserRef = useRef(false);
  const canceledRef = useRef(false);
  const settingsRef = useRef(voiceSettings);
  const continuousActiveRef = useRef(voiceConversationActive);
  const onTranscriptChangeRef = useRef(onTranscriptChange);
  const onAutoSubmitRef = useRef(onAutoSubmitTranscript);
  const lastTranscriptRef = useRef("");

  settingsRef.current = voiceSettings;
  continuousActiveRef.current = voiceConversationActive;
  onTranscriptChangeRef.current = onTranscriptChange;
  onAutoSubmitRef.current = onAutoSubmitTranscript;

  const isSttSupported =
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const isTtsSupported =
    typeof window !== "undefined" && Boolean(window.speechSynthesis);

  const updateVoiceSettings = useCallback((patch) => {
    setVoiceSettings((prev) => {
      const next = typeof patch === "function" ? patch(prev) : { ...prev, ...patch };
      try {
        window.localStorage.setItem(VOICE_SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      if (next.isMuted || !next.voiceOutputEnabled) {
        try {
          window.speechSynthesis?.cancel();
        } catch {}
        setSpeechStatus("idle");
        setSpeakingMessageId(null);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!isTtsSupported) return;
    const syncVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      setAvailableVoices(list);
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", syncVoices);
    };
  }, [isTtsSupported]);

  const stopAudioMeter = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {}
      });
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch {}
      audioContextRef.current = null;
    }
    setWaveformBars(Array(12).fill(18));
  }, []);

  const startAudioMeter = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      return true;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioContextRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          if (!mediaStreamRef.current) return;
          analyser.getByteFrequencyData(dataArray);
          const nextBars = Array.from({ length: 12 }, (_, idx) => {
            const val = dataArray[idx % dataArray.length] || 0;
            return Math.min(100, Math.max(18, Math.round((val / 255) * 95 + 16)));
          });
          setWaveformBars(nextBars);
          rafRef.current = window.requestAnimationFrame(tick);
        };
        rafRef.current = window.requestAnimationFrame(tick);
      }
      return true;
    } catch (err) {
      const strings = getVoiceUiStrings(settingsRef.current.language);
      if (err?.name === "NotAllowedError" || err?.name === "PermissionDeniedError") {
        setVoiceError(strings.micDenied);
      } else {
        setVoiceError(err?.message || "Could not access microphone.");
      }
      setRecognitionStatus("error");
      return false;
    }
  }, []);

  const stopSpeech = useCallback(() => {
    if (isTtsSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    setSpeechStatus("idle");
    setSpeakingMessageId(null);
  }, [isTtsSupported]);

  const pauseSpeech = useCallback(() => {
    if (!isTtsSupported) return;
    try {
      window.speechSynthesis.pause();
      setSpeechStatus("paused");
    } catch {}
  }, [isTtsSupported]);

  const resumeSpeech = useCallback(() => {
    if (!isTtsSupported) return;
    try {
      window.speechSynthesis.resume();
      setSpeechStatus("speaking");
    } catch {}
  }, [isTtsSupported]);

  const startListening = useCallback(async ({ overrideLang } = {}) => {
    const strings = getVoiceUiStrings(overrideLang || settingsRef.current.language);
    if (!isSttSupported) {
      setRecognitionStatus("error");
      setVoiceError(strings.unsupported);
      return;
    }

    if (isTtsSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
      setSpeechStatus("idle");
      setSpeakingMessageId(null);
    }

    if (recognitionRef.current) {
      try {
        manualStopRef.current = true;
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }

    stopAudioMeter();
    setVoiceError("");
    setInterimTranscript("");
    lastTranscriptRef.current = "";
    manualStopRef.current = false;
    pausedByUserRef.current = false;
    canceledRef.current = false;
    setRecognitionStatus("requesting");

    const micOk = await startAudioMeter();
    if (!micOk) return;

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRec();
    const langMeta = getVoiceLanguageMeta(overrideLang || settingsRef.current.language);
    recognition.lang = langMeta.speechLang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setRecognitionStatus("listening");
    };

    // Iterate from 0 so multi-segment speech transcripts are preserved completely
    recognition.onresult = (event) => {
      let finalChunk = "";
      let interimChunk = "";
      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i];
        const piece = res?.[0]?.transcript || "";
        if (res.isFinal) {
          finalChunk += `${piece} `;
        } else {
          interimChunk += `${piece} `;
        }
      }
      const combined = `${finalChunk} ${interimChunk}`.replace(/\s+/g, " ").trim();
      if (combined) {
        setInterimTranscript(combined);
        lastTranscriptRef.current = combined;
        onTranscriptChangeRef.current?.(combined);
      }
      if (finalChunk.trim()) {
        setLastFinalTranscript(finalChunk.trim());
      }
    };

    recognition.onerror = (event) => {
      stopAudioMeter();
      if (canceledRef.current || manualStopRef.current) {
        setRecognitionStatus("idle");
        return;
      }
      const code = event?.error || "unknown";
      if (code === "not-allowed" || code === "service-not-allowed") {
        setVoiceError(strings.micDenied);
        setVoiceConversationActive(false);
        setRecognitionStatus("error");
      } else if (code === "no-speech") {
        setVoiceError(
          continuousActiveRef.current
            ? "Didn't hear anything — click Retry Mic or End Voice."
            : "No speech detected. Please speak again."
        );
        setRecognitionStatus("error");
      } else if (code === "network") {
        setVoiceError("Voice recognition network error. Check connection or type your message.");
        setRecognitionStatus("error");
      } else if (code !== "aborted") {
        setVoiceError(`Voice recognition error (${code}).`);
        setRecognitionStatus("error");
      } else {
        setRecognitionStatus("idle");
      }
    };

    recognition.onend = () => {
      stopAudioMeter();
      recognitionRef.current = null;
      if (canceledRef.current) {
        setRecognitionStatus("idle");
        setInterimTranscript("");
        return;
      }
      if (pausedByUserRef.current) {
        setRecognitionStatus("paused");
        return;
      }

      const spoken = String(lastTranscriptRef.current || "").trim();
      setInterimTranscript("");
      setRecognitionStatus("idle");

      const shouldSubmitNow =
        Boolean(spoken) &&
        !manualStopRef.current &&
        (settingsRef.current.autoSendVoice ||
          settingsRef.current.conversationMode === "continuous" ||
          continuousActiveRef.current);

      if (shouldSubmitNow) {
        onAutoSubmitRef.current?.(spoken);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (err) {
      stopAudioMeter();
      setRecognitionStatus("error");
      setVoiceError(err?.message || "Failed to start microphone recognition.");
    }
  }, [isSttSupported, isTtsSupported, startAudioMeter, stopAudioMeter]);

  const stopListening = useCallback(() => {
    manualStopRef.current = true;
    pausedByUserRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    stopAudioMeter();
    setRecognitionStatus("idle");
  }, [stopAudioMeter]);

  const pauseListening = useCallback(() => {
    pausedByUserRef.current = true;
    manualStopRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    stopAudioMeter();
    setRecognitionStatus("paused");
  }, [stopAudioMeter]);

  const cancelListening = useCallback(() => {
    canceledRef.current = true;
    manualStopRef.current = true;
    pausedByUserRef.current = false;
    lastTranscriptRef.current = "";
    setInterimTranscript("");
    onTranscriptChangeRef.current?.("");
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
    }
    stopAudioMeter();
    setVoiceError("");
    setRecognitionStatus("idle");
  }, [stopAudioMeter]);

  const speakResponse = useCallback(
    (messageId, rawText, { cards = [], forcePlay = false, onSpeechComplete } = {}) => {
      const cfg = settingsRef.current;
      if (!isTtsSupported) {
        onSpeechComplete?.();
        return;
      }
      if (!forcePlay && (!cfg.voiceOutputEnabled || cfg.isMuted)) {
        onSpeechComplete?.();
        return;
      }

      const spoken = sanitizeTextForSpeech(rawText, { cards, language: cfg.language });
      if (!spoken) {
        onSpeechComplete?.();
        return;
      }

      try {
        window.speechSynthesis.cancel();
      } catch {}

      const voices = window.speechSynthesis.getVoices() || availableVoices;
      const chosenVoice =
        voices.find((v) => v.name === cfg.voiceName) ||
        selectPreferredSpeechVoice(voices, cfg.language);

      const utterance = new SpeechSynthesisUtterance(spoken);
      utterance.lang = getVoiceLanguageMeta(cfg.language).speechLang;
      utterance.rate = Math.min(1.6, Math.max(0.75, Number(cfg.speechRate) || 1.0));
      if (chosenVoice) utterance.voice = chosenVoice;

      utterance.onstart = () => {
        setSpeechStatus("speaking");
        setSpeakingMessageId(messageId);
      };
      utterance.onpause = () => setSpeechStatus("paused");
      utterance.onresume = () => setSpeechStatus("speaking");
      utterance.onend = () => {
        setSpeechStatus("idle");
        setSpeakingMessageId(null);
        onSpeechComplete?.();
        if (continuousActiveRef.current) {
          window.setTimeout(() => {
            if (continuousActiveRef.current) {
              startListening();
            }
          }, 250);
        }
      };
      utterance.onerror = () => {
        setSpeechStatus("idle");
        setSpeakingMessageId(null);
        onSpeechComplete?.();
      };

      setSpeechStatus("speaking");
      setSpeakingMessageId(messageId);
      window.speechSynthesis.speak(utterance);
    },
    [availableVoices, isTtsSupported, startListening]
  );

  const startVoiceConversation = useCallback(() => {
    updateVoiceSettings({
      conversationMode: "continuous",
      voiceOutputEnabled: true,
      isMuted: false,
      autoSendVoice: true,
    });
    setVoiceConversationActive(true);
    continuousActiveRef.current = true;
    startListening();
  }, [startListening, updateVoiceSettings]);

  const endVoiceConversation = useCallback(() => {
    continuousActiveRef.current = false;
    setVoiceConversationActive(false);
    updateVoiceSettings({ conversationMode: "tap" });
    cancelListening();
    stopSpeech();
  }, [cancelListening, stopSpeech, updateVoiceSettings]);

  const interruptAndSpeak = useCallback(() => {
    stopSpeech();
    startListening();
  }, [startListening, stopSpeech]);

  useEffect(() => {
    return () => {
      continuousActiveRef.current = false;
      canceledRef.current = true;
      try {
        recognitionRef.current?.abort();
      } catch {}
      stopAudioMeter();
      try {
        window.speechSynthesis?.cancel();
      } catch {}
    };
  }, [stopAudioMeter]);

  return {
    isSttSupported,
    isTtsSupported,
    voiceSettings,
    updateVoiceSettings,
    recognitionStatus,
    voiceError,
    setVoiceError,
    interimTranscript,
    lastFinalTranscript,
    waveformBars,
    voiceConversationActive,
    availableVoices,
    speechStatus,
    speakingMessageId,
    startListening,
    stopListening,
    pauseListening,
    cancelListening,
    speakResponse,
    stopSpeech,
    pauseSpeech,
    resumeSpeech,
    startVoiceConversation,
    endVoiceConversation,
    interruptAndSpeak,
  };
}
