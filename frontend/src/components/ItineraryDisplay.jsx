import { useState } from "react";
import DayCard from "./DayCard";
import WeatherStrip from "./WeatherStrip";
import BudgetChart from "./BudgetChart";
import PackingList from "./PackingList";

export default function ItineraryDisplay({ itinerary, formData, onReset, onSave }) {
  const [tab, setTab] = useState("itinerary");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const { destination, totalDays, totalBudget, currency, summary, highlights, travelTips, days } = itinerary;
  const spent = days?.reduce((s, d) => s + (d.totalCost||0), 0) || 0;

  const handleShare = () => {
    const text = `✈️ ${totalDays}-Day ${destination} Trip\n💰 Budget: ${currency} ${totalBudget}\n\n${summary}\n\nHighlights:\n${highlights?.map(h=>`• ${h}`).join("\n")||""}`;
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  const handleSave = () => { onSave(itinerary); setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const handlePrint = () => window.print();

  const TABS = [
    { id:"itinerary", label:"📅 Itinerary" },
    { id:"budget",    label:"💰 Budget" },
    { id:"packing",   label:"🎒 Packing" },
  ];

  return (
    <div className="display-wrap">
      <WeatherStrip destination={destination} />

      <div className="display-hero">
        <button onClick={onReset} className="btn-back no-print">← New Trip</button>
        <div className="hero-content">
          <h2>🗺️ {totalDays}-Day {destination} Itinerary</h2>
          <p className="summary">{summary}</p>
          {highlights?.length > 0 && (
            <div className="highlights">
              {highlights.map((h,i) => <span key={i} className="highlight-tag">⭐ {h}</span>)}
            </div>
          )}
          <div className="budget-bar">
            <div className="b-item"><span>Budget</span><strong>{currency} {totalBudget?.toLocaleString()}</strong></div>
            <div className="b-item"><span>Est. Spend</span><strong>{currency} {spent?.toLocaleString()}</strong></div>
            <div className="b-item"><span>Remaining</span><strong className={spent>totalBudget?"over":"ok"}>{currency} {Math.abs(totalBudget-spent).toLocaleString()}</strong></div>
            <div className="b-item"><span>Per Day</span><strong>{currency} {(spent/totalDays).toFixed(0)}</strong></div>
          </div>
        </div>
        <div className="action-bar no-print">
          <button className="btn-action" onClick={handleSave}>{saved?"✅ Saved":"💾 Save"}</button>
          <button className="btn-action" onClick={handleShare}>{copied?"✅ Copied":"📋 Share"}</button>
          <button className="btn-action" onClick={handlePrint}>🖨️ Print</button>
        </div>
      </div>

      {travelTips?.length > 0 && (
        <div className="tips-box">
          <h3>💡 Essential Tips</h3>
          <ul>{travelTips.map((t,i) => <li key={i}>{t}</li>)}</ul>
        </div>
      )}

      <div className="tabs no-print">
        {TABS.map(t => (
          <button key={t.id} className={`tab ${tab===t.id?"active":""}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {tab === "itinerary" && (
        <div className="days-wrap">
          {days?.map(d => <DayCard key={d.day} day={d} currency={currency} />)}
        </div>
      )}

      {tab === "budget" && <BudgetChart days={days} currency={currency} totalBudget={totalBudget} />}

      {tab === "packing" && (
        <PackingList
          destination={destination}
          days={totalDays}
          interests={formData?.interests || []}
          travelStyle={formData?.travelStyle || "balanced"}
          accommodation={formData?.accommodation || "hotel"}
        />
      )}
    </div>
  );
}
