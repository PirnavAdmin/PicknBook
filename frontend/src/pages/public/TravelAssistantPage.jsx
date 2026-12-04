/* eslint-disable */
import React from "react";
import TravelAssistantExperience from "../../components/TravelAssistant/TravelAssistantExperience";
import "../../STYLES/AskAi.css";

export default function TravelAssistantPage() {
  return (
    <main className="askai-full-page">
      <div className="askai-full-container">
        <TravelAssistantExperience mode="full" />
      </div>
    </main>
  );
}
