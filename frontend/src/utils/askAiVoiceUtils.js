/* eslint-disable */

export const VOICE_LANGUAGES = [
  { code: "en-IN", shortCode: "en", label: "English", nativeLabel: "English", speechLang: "en-IN", ttsLangPrefix: "en", currencyWord: "rupees" },
  { code: "hi-IN", shortCode: "hi", label: "Hindi", nativeLabel: "हिन्दी", speechLang: "hi-IN", ttsLangPrefix: "hi", currencyWord: "रुपये" },
  { code: "te-IN", shortCode: "te", label: "Telugu", nativeLabel: "తెలుగు", speechLang: "te-IN", ttsLangPrefix: "te", currencyWord: "రూపాయలు" },
  { code: "ta-IN", shortCode: "ta", label: "Tamil", nativeLabel: "தமிழ்", speechLang: "ta-IN", ttsLangPrefix: "ta", currencyWord: "ரூபாய்" },
  { code: "kn-IN", shortCode: "kn", label: "Kannada", nativeLabel: "ಕನ್ನಡ", speechLang: "kn-IN", ttsLangPrefix: "kn", currencyWord: "ರೂಪಾಯಿ" },
];

export const DEFAULT_VOICE_SETTINGS = {
  voiceOutputEnabled: true,
  isMuted: false,
  autoSendVoice: false,
  conversationMode: "tap",
  language: "en-IN",
  speechRate: 1.0,
  voiceName: "",
};

export const VOICE_UI_STRINGS = {
  "en-IN": {
    listening: "Listening... speak clearly",
    paused: "Listening paused",
    processing: "Thinking & checking live travel data...",
    speaking: "Speaking response... tap mic or Interrupt to speak",
    tapMic: "Tap mic to speak",
    continuousOn: "Voice Conversation Active",
    endConversation: "End Voice Conversation",
    micDenied: "Microphone permission was denied. Please allow mic access in browser settings.",
    unsupported: "Voice recognition is not supported in this browser. Try Chrome or Edge, or type your message.",
  },
  "hi-IN": {
    listening: "सुन रहा हूँ... कृपया बोलें",
    paused: "माइक रुका हुआ है",
    processing: "लाइव यात्रा जानकारी खोज रहा हूँ...",
    speaking: "जवाब पढ़ रहा हूँ... बोलने के लिए रोक सकते हैं",
    tapMic: "बोलने के लिए माइक दबाएं",
    continuousOn: "लगातार वॉइस चैट चालू है",
    endConversation: "वॉइस चैट समाप्त करें",
    micDenied: "माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग में अनुमति दें।",
    unsupported: "इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है।",
  },
  "te-IN": {
    listening: "వింటున్నాను... దయచేసి మాట్లాడండి",
    paused: "మైక్ పాజ్ చేయబడింది",
    processing: "లైవ్ ప్రయాణ వివరాలు వెతుకుతున్నాను...",
    speaking: "సమాధానం చదువుతున్నాను... మాట్లాడటానికి ఆపవచ్చు",
    tapMic: "మాట్లాడటానికి మైక్ నొక్కండి",
    continuousOn: "వాయిస్ సంభాషణ కొనసాగుతోంది",
    endConversation: "వాయిస్ సంభాషణ ముగించండి",
    micDenied: "మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. బ్రౌజర్ సెట్టింగ్స్‌లో అనుమతి ఇవ్వండి.",
    unsupported: "ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ సపోర్ట్ లేదు.",
  },
  "ta-IN": {
    listening: "கேட்கிறேன்... தயவுசெய்து பேசுங்கள்",
    paused: "மைக் இடைநிறுத்தப்பட்டது",
    processing: "நேரடி பயண விவரங்களை தேடுகிறேன்...",
    speaking: "பதில் படிக்கப்படுகிறது...",
    tapMic: "பேச மைக்கை அழுத்தவும்",
    continuousOn: "தொடர் குரல் உரையாடல் செயலில்",
    endConversation: "குரல் உரையாடலை முடி",
    micDenied: "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது.",
    unsupported: "இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை.",
  },
  "kn-IN": {
    listening: "ಕೇಳುತ್ತಿದ್ದೇನೆ... ದಯವಿಟ್ಟು ಮಾತನಾಡಿ",
    paused: "ಮೈಕ್ ವಿರಾಮಗೊಳಿಸಲಾಗಿದೆ",
    processing: "ಲೈವ್ ಪ್ರಯಾಣ ವಿವರಗಳನ್ನು ಹುಡುಕುತ್ತಿದೆ...",
    speaking: "ಉತ್ತರವನ್ನು ಓದುತ್ತಿದೆ...",
    tapMic: "ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿರಿ",
    continuousOn: "ನಿರಂತರ ಧ್ವನಿ ಸಂವಾದ ಸಕ್ರಿಯವಾಗಿದೆ",
    endConversation: "ಧ್ವನಿ ಸಂವಾದ ಮುಗಿಸಿ",
    micDenied: "ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿಯನ್ನು ನಿರಾಕರಿಸಲಾಗಿದೆ.",
    unsupported: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಬೆಂಬಲಿತವಾಗಿಲ್ಲ.",
  },
};

export function getVoiceLanguageMeta(code) {
  return VOICE_LANGUAGES.find((l) => l.code === code || l.shortCode === code) || VOICE_LANGUAGES[0];
}

export function getVoiceUiStrings(code) {
  const meta = getVoiceLanguageMeta(code);
  return VOICE_UI_STRINGS[meta.code] || VOICE_UI_STRINGS["en-IN"];
}

export function normalizeMultilingualTravelQuery(input) {
  let text = String(input || "").trim();
  if (!text) return "";

  text = text.replace(/\b([A-Za-z]+)\s+(?:nunchi|nundi|irundhu|inda|se)\s+([A-Za-z]+)\s+(?:ki|ku|ko|tak|varaku)\b/gi, "from $1 to $2");
  text = text.replace(/\b([A-Za-z]{2,25})\s+lo\s+/gi, "in $1 ");
  text = text.replace(/\b([A-Za-z]{2,25})\s+(?:ki|ku)\s+(bus|buses|flight|flights|hotel|hotels|ticket|tickets)\b/gi, "to $1 $2");

  const tokenReplacements = [
    [/\b(?:repu|kal|nalai|naale)\b/gi, "tomorrow"],
    [/\b(?:eroju|ee\s+roju|ivala|aaj|indru|ivattu)\b/gi, "today"],
    [/\b(?:cheyyali|cheyyandi|cheyandi|karni\s+hai|karna\s+hai|chahiye|chahie)\b/gi, ""],
    [/\b(?:chupinchu|chupinchandi|dikhao|dikhaiye|batao|bataiye|kaattu)\b/gi, "show"],
    [/\b(?:daggara|aas\s*paas|aaspaas|pakathula|hattira)\b/gi, "nearby"],
    [/\b(?:sasta|sabse\s+sasta|takkuva\s+dhara|takkuva|kam\s*daam)\b/gi, "cheapest"],
    [/\b(?:udayam|subah|kaalai)\b/gi, "morning"],
    [/\b(?:rathri|raat|iravu)\b/gi, "night"],
  ];

  for (const [pattern, replacement] of tokenReplacements) {
    text = text.replace(pattern, replacement);
  }

  return text.replace(/\s+/g, " ").trim();
}

export function sanitizeTextForSpeech(text, { cards = [], language = "en-IN" } = {}) {
  const meta = getVoiceLanguageMeta(language);
  const hasItinerary = Array.isArray(cards) && cards.some((c) => c.cardType === "itinerary");
  let clean = String(text || "");

  clean = clean.replace(/\[INTENT:[A-Z_]+\]/g, "");
  clean = clean.replace(/```[\s\S]*?```/g, "");
  clean = clean.replace(/\{[^}]{20,}\}/g, "");
  clean = clean.replace(/https?:\/\/\S+/g, "");
  clean = clean.replace(/\b(?:ResultIndex|TraceId|SrdvType|SrdvIndex)\s*[:=]\s*[^\s,;]+/gi, "");

  clean = clean
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*•#]+\s*/gm, "");

  clean = clean.replace(/₹\s*([\d,]+(?:\.\d+)?)/g, `$1 ${meta.currencyWord}`);
  clean = clean.replace(/→/g, " to ");
  clean = clean.replace(/\s*\n+\s*/g, ". ");
  clean = clean.replace(/\s{2,}/g, " ").trim();

  if (hasItinerary) {
    const itin = cards.find((c) => c.cardType === "itinerary")?.data;
    if (itin?.destination) {
      const estTotal =
        Number(itin?.costBreakdown?.accommodationEstimateInr || 0) +
        Number(itin?.costBreakdown?.transportEstimateInr || 0) +
        Number(itin?.costBreakdown?.localFoodAndActivitiesEstimateInr || 0);
      return `Here is your ${itin.days || ""}-day ${itin.destination} trip itinerary. ${estTotal > 0 ? `Estimated total budget is around ${Math.round(estTotal)} ${meta.currencyWord}. ` : ""}You can view day-by-day places directly on screen.`;
    }
  }

  if (clean.length > 480) {
    clean = clean.slice(0, 460).replace(/[^.!?]*$/, "").trim() || clean.slice(0, 460);
  }
  return clean;
}

const ORDINAL_MAP = {
  first: 0, "1st": 0, one: 0, "1": 0,
  second: 1, "2nd": 1, two: 1, "2": 1,
  third: 2, "3rd": 2, three: 2, "3": 2,
  fourth: 3, "4th": 3, four: 3, "4": 3,
  fifth: 4, "5th": 4, five: 4, "5": 4,
};

export function parseVoiceActionCommand(rawText, { lastAssistantMessage = null } = {}) {
  const lower = String(rawText || "").toLowerCase().trim();
  const cards = Array.isArray(lastAssistantMessage?.cards) ? lastAssistantMessage.cards : [];
  const resultCards = cards.filter((c) => ["flight_result", "bus_result", "hotel_result"].includes(c.cardType));
  const itineraryCard = cards.find((c) => c.cardType === "itinerary");

  if (/\bcompare\b/.test(lower) && resultCards.length >= 2) {
    if (/\bclear\b/.test(lower)) return { type: "CLEAR_COMPARE" };
    return {
      type: "COMPARE_CARDS",
      cards: resultCards.slice(0, 2),
      spokenReply: `Comparing ${resultCards[0].title} and ${resultCards[1].title} side by side on screen.`,
    };
  }

  if (/\b(?:select|book|open|choose|pick)\b.*\bcheapest\b/.test(lower) && resultCards.length > 0) {
    const cheapest = [...resultCards].sort(
      (a, b) => Number(a.data?.fareInr || a.data?.priceInr || 999999) - Number(b.data?.fareInr || b.data?.priceInr || 999999)
    )[0];
    const action = cheapest?.actions?.[0];
    if (action?.route) {
      return {
        type: "NAVIGATE_ACTION",
        action,
        card: cheapest,
        spokenReply: `Opening ${cheapest.title} at the lowest fare.`,
      };
    }
  }

  const selectMatch = lower.match(/\b(?:select|book|open|choose|pick)\s+(?:the\s+)?(first|second|third|fourth|fifth|1st|2nd|3rd|4th|5th|one|two|three|four|five|\d)\s*(?:flight|bus|hotel|option|one|result)?\b/);
  if (selectMatch && resultCards.length > 0) {
    const idx = ORDINAL_MAP[selectMatch[1]];
    if (Number.isInteger(idx) && resultCards[idx]) {
      const chosen = resultCards[idx];
      const action = chosen.actions?.[0];
      if (action?.route) {
        return {
          type: "NAVIGATE_ACTION",
          action,
          card: chosen,
          spokenReply: `Selecting ${chosen.title} and opening booking details.`,
        };
      }
    }
  }

  if (itineraryCard?.data) {
    const addMatch = lower.match(/\badd\s+(?:a\s+|an\s+|the\s+)?(.+?)\s+to\s+day\s+(one|two|three|four|five|\d+)\b/i);
    if (addMatch) {
      const placeName = addMatch[1].trim();
      const dayToken = addMatch[2].toLowerCase();
      const dayIdx = ORDINAL_MAP[dayToken] ?? (Math.max(1, Number(dayToken) || 1) - 1);
      return {
        type: "ITINERARY_EDIT",
        edit: { action: "add_place", dayIndex: dayIdx, placeName, itinerary: itineraryCard.data },
        spokenReply: `Added ${placeName} to Day ${dayIdx + 1} of your itinerary.`,
      };
    }

    const removeMatch = lower.match(/\bremove\s+(?:the\s+)?(.+?)(?:\s+activity|\s+from\s+day.*)?$/i);
    if (removeMatch) {
      const needle = removeMatch[1].trim();
      const days = itineraryCard.data.dayWisePlan || [];
      for (let dIdx = 0; dIdx < days.length; dIdx += 1) {
        const places = days[dIdx].places || [];
        const pIdx = places.findIndex((p) => String(p).toLowerCase().includes(needle));
        if (pIdx >= 0) {
          return {
            type: "ITINERARY_EDIT",
            edit: { action: "remove_place", dayIndex: dIdx, placeIndex: pIdx, itinerary: itineraryCard.data },
            spokenReply: `Removed ${places[pIdx]} from Day ${dIdx + 1}.`,
          };
        }
      }
    }
  }

  return null;
}

export function selectPreferredSpeechVoice(voices, languageCode) {
  if (!Array.isArray(voices) || voices.length === 0) return null;
  const meta = getVoiceLanguageMeta(languageCode);
  return (
    voices.find((v) => String(v.lang || "").toLowerCase() === meta.code.toLowerCase()) ||
    voices.find((v) => String(v.lang || "").toLowerCase().startsWith(meta.ttsLangPrefix)) ||
    voices.find((v) => String(v.lang || "").toLowerCase().startsWith("en-in")) ||
    voices.find((v) => String(v.lang || "").toLowerCase().startsWith("en")) ||
    voices[0]
  );
}
