import React from "react";
import { ArrowRight, Headphones } from "lucide-react";
import { isSafeTravelAssistantRoute } from "../../utils/travelAssistantSafety";

export default function TravelAssistantActions({ actions, supportPrefill, onActionClick }) {
  const safeActions = Array.isArray(actions)
    ? actions.filter((a) => isSafeTravelAssistantRoute(a?.route || a?.path))
    : [];

  if (safeActions.length === 0) {
    return null;
  }

  return (
    <div className="pnb-ta-actions">
      {safeActions.map((action, idx) => {
        const route = action.route || action.path;
        return (
          <button
            key={`act_${idx}_${route}`}
            type="button"
            className="pnb-ta-action-btn"
            onClick={() => onActionClick({ ...action, route }, supportPrefill)}
          >
            {action.type === "support" ? <Headphones size={13} /> : <ArrowRight size={13} />}
            <span>{action.label || "Continue on PickNBook"}</span>
          </button>
        );
      })}
    </div>
  );
}
