/* eslint-disable */
import React, { useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sparkles, X } from "lucide-react";
import { UserContext } from "../../contexts/UserContext";
import { shouldDisplayTravelAssistant } from "../../utils/travelAssistantSafety";
import TravelAssistantExperience from "./TravelAssistantExperience";
import "../../STYLES/AskAi.css";

export default function TravelAssistantWidget() {
  const location = useLocation();
  const navigate = useNavigate();
  const userCtx = useContext(UserContext);
  const role = userCtx?.user?.role || "";
  const [isOpen, setIsOpen] = useState(false);

  const path = String(location.pathname || "").toLowerCase();
  const isFullPageAssistant = path === "/ask-ai" || path.startsWith("/ask-ai/") || path === "/assistant";
  if (isFullPageAssistant || !shouldDisplayTravelAssistant(location.pathname, role)) {
    return null;
  }

  return (
    <div className="askai-widget-root">
      {isOpen && (
        <div className="askai-floating-panel" role="dialog" aria-label="Ask AI Travel Assistant">
          <TravelAssistantExperience
            mode="panel"
            onClosePanel={() => setIsOpen(false)}
            onExpandToFullPage={() => {
              setIsOpen(false);
              navigate("/ask-ai");
            }}
          />
        </div>
      )}

      <button
        type="button"
        className={`askai-floating-trigger ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close Ask AI" : "Open Ask AI"}
      >
        {isOpen ? <X size={20} /> : <Sparkles size={20} />}
        <span>{isOpen ? "Close AI" : "Ask AI"}</span>
      </button>
    </div>
  );
}
