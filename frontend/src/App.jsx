import { useState } from "react";
import ItineraryForm from "./components/ItineraryForm";
import ItineraryDisplay from "./components/ItineraryDisplay";
import LoadingSpinner from "./components/LoadingSpinner";
import HistoryPanel from "./components/HistoryPanel";
import ChatBot from "./components/ChatBot";
import { generateItinerary } from "./services/api";
import { useHistory } from "./hooks/useHistory";
import "./index.css";

export default function App() {
  const [view, setView] = useState("form");
  const [itinerary, setItinerary] = useState(null);
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const { history, save, remove, clear } = useHistory();

  const handleGenerate = async (data) => {
    setFormData(data);
    setLoading(true);
    setError(null);
    setView("loading");
    try {
      const res = await generateItinerary(data);
      if (res.success) { setItinerary(res.itinerary); setView("result"); }
      else throw new Error(res.error);
    } catch (e) {
      setError(e.response?.data?.error || e.message || "Something went wrong");
      setView("error");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setView("form"); setItinerary(null); setError(null); };

  return (
    <div className="app">
      <header className="app-header">
        <div className="hdr-left">
          <span className="logo">✈️</span>
          <div>
            <h1>AI Travel Planner</h1>
            <p>Powered by Groq &amp; Gemini — Free</p>
          </div>
        </div>
        <div className="hdr-right">
          <button className="btn-history" onClick={() => setShowHistory(true)}>
            🕐 History {history.length > 0 && <span className="badge">{history.length}</span>}
          </button>
        </div>
      </header>

      <main className="main">
        {view === "form"    && <ItineraryForm onSubmit={handleGenerate}/>}
        {view === "loading" && <LoadingSpinner/>}
        {view === "error"   && (
          <div className="error-box">
            <h3>⚠️ Something went wrong</h3>
            <p>{error}</p>
            <button className="btn-primary" onClick={reset}>Try Again</button>
          </div>
        )}
        {view === "result" && itinerary && (
          <ItineraryDisplay
            itinerary={itinerary}
            formData={formData}
            onReset={reset}
            onSave={save}
          />
        )}
      </main>

      <footer className="app-footer no-print">
        <p>AI Travel Planner v2.1 · Groq LLaMA 3.3-70b · Gemini 1.5 Flash · Open-Meteo Weather</p>
      </footer>

      {showHistory && (
        <HistoryPanel
          history={history}
          onLoad={(h) => { setItinerary(h); setView("result"); }}
          onRemove={remove}
          onClear={clear}
          onClose={() => setShowHistory(false)}
        />
      )}

      {/* 💬 Floating AI Chatbot — always visible */}
      <ChatBot itinerary={itinerary} />
    </div>
  );
}
