import React from "react";

export default function QuickReplies({ quickReplies, disabled, onSelect }) {
  if (!Array.isArray(quickReplies) || quickReplies.length === 0) {
    return null;
  }

  return (
    <div className="pnb-ta-chips">
      {quickReplies.map((chip, idx) => (
        <button
          key={`qr_${idx}_${chip}`}
          type="button"
          className="pnb-ta-chip"
          onClick={() => onSelect(chip)}
          disabled={disabled}
        >
          {chip}
        </button>
      ))}
    </div>
  );
}
