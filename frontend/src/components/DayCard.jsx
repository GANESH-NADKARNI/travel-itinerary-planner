import { useState } from "react";
const PI = { morning:"🌅", afternoon:"☀️", evening:"🌙" };

export default function DayCard({ day, currency }) {
  const [open, setOpen] = useState(day.day === 1);
  const [done, setDone] = useState({});
  const toggle = (k) => setDone(d => ({ ...d, [k]: !d[k] }));

  return (
    <div className={`day-card ${open?"expanded":""}`}>
      <div className="day-header" onClick={() => setOpen(!open)}>
        <div className="day-title">
          <span className="day-badge">Day {day.day}</span>
          <h3>{day.theme}</h3>
        </div>
        <div className="day-meta">
          <span className="day-cost">{currency} {(day.totalCost||0).toLocaleString()}</span>
          <span className="chevron">{open?"▲":"▼"}</span>
        </div>
      </div>

      {open && (
        <div className="day-body">
          {["morning","afternoon","evening"].map(p => {
            const slot = day[p];
            if (!slot) return null;
            const k = `${day.day}-${p}`;
            return (
              <div key={p} className={`time-slot ${done[k]?"slot-done":""}`}>
                <div className="slot-header">
                  <span className="period-icon">{PI[p]}</span>
                  <div className="slot-info">
                    <span className="period-time">{slot.time}</span>
                    <h4>{slot.activity}</h4>
                  </div>
                  <span className="slot-cost">{currency} {(slot.cost||0).toLocaleString()}</span>
                  <button className="check-btn" onClick={(e)=>{e.stopPropagation();toggle(k)}} title="Mark done">
                    {done[k]?"✅":"⬜"}
                  </button>
                </div>
                <p className="slot-desc">{slot.description}</p>
                <div className="slot-footer">
                  <span className="location">📍 {slot.location}</span>
                  <span className="tip">💡 {slot.tips}</span>
                </div>
              </div>
            );
          })}

          {day.meals?.length > 0 && (
            <div className="meals-section">
              <h4>🍽️ Food Guide</h4>
              <div className="meals-grid">
                {day.meals.map((m,i) => (
                  <div key={i} className="meal-item">
                    <span className="meal-type">{m.type}</span>
                    <span className="meal-name">{m.suggestion}</span>
                    <span className="meal-cost">{currency} {m.estimatedCost}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {day.accommodation && (
            <div className="accom-section">
              <h4>🏨 {day.accommodation.name}</h4>
              <p>{day.accommodation.notes} — <strong>{currency} {day.accommodation.estimatedCost}/night</strong></p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
