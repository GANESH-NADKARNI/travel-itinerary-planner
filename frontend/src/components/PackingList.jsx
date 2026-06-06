import { useState } from "react";
import { generatePacking } from "../services/api";

export default function PackingList({ destination, days, interests, travelStyle, accommodation }) {
  const [packing, setPacking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState({});
  const [error, setError] = useState(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await generatePacking({ destination, days, interests, travelStyle, accommodation });
      if (res.success) setPacking(res.packing);
      else throw new Error(res.error);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  const toggle = (key) => setChecked(c => ({ ...c, [key]: !c[key] }));
  const total = packing?.categories?.reduce((s, c) => s + c.items.length, 0) || 0;
  const done = Object.values(checked).filter(Boolean).length;

  if (loading) return (
    <div className="packing-loading">
      <div className="spinner"/> Generating smart packing list...
    </div>
  );

  if (!packing) return (
    <div className="packing-empty">
      <div className="packing-icon">🎒</div>
      <h3>Smart Packing List</h3>
      <p>AI will generate a destination-specific packing list based on your trip details.</p>
      {error && <p className="pack-error">{error}</p>}
      <button className="btn-primary" onClick={generate}>Generate Packing List</button>
    </div>
  );

  return (
    <div className="packing-wrap">
      <div className="packing-header">
        <h3>🎒 Packing List — {destination}</h3>
        <div className="pack-progress">
          <div className="pack-bar"><div className="pack-fill" style={{width:`${(done/total)*100}%`}}/></div>
          <span>{done}/{total} packed</span>
        </div>
        <button className="btn-sm" onClick={() => { setPacking(null); setChecked({}); }}>↺ Regenerate</button>
      </div>
      <div className="packing-grid">
        {packing.categories?.map(cat => (
          <div key={cat.name} className="pack-cat">
            <h4>{cat.emoji} {cat.name}</h4>
            <ul>
              {cat.items.map(item => {
                const key = `${cat.name}:${item}`;
                return (
                  <li key={key} className={checked[key] ? "checked" : ""} onClick={() => toggle(key)}>
                    <span className="checkmark">{checked[key] ? "✅" : "⬜"}</span>
                    {item}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
