import { useState } from "react";

const INTERESTS = ["Culture & History","Food & Cuisine","Nature & Hiking","Adventure Sports","Shopping","Nightlife","Art & Museums","Photography","Beaches","Architecture","Local Markets","Wellness & Spa","Religious Sites","Wildlife"];
const STYLES = ["budget","balanced","luxury"];
const STAYS = ["hostel","guesthouse","hotel","resort","airbnb"];
const CURRENCIES = ["USD","EUR","GBP","INR","JPY","AUD","CAD","SGD","AED","THB"];

export default function ItineraryForm({ onSubmit }) {
  const [form, setForm] = useState({ destination:"", days:3, budget:"", currency:"USD", interests:[], travelStyle:"balanced", accommodation:"hotel", travelDates:"" });
  const set = (k,v) => setForm(f => ({ ...f, [k]:v }));
  const toggleI = (i) => set("interests", form.interests.includes(i) ? form.interests.filter(x=>x!==i) : [...form.interests,i]);

  const submit = (e) => {
    e.preventDefault();
    if (!form.destination.trim()) return alert("Enter a destination");
    if (!form.budget || +form.budget <= 0) return alert("Enter a valid budget");
    if (!form.interests.length) return alert("Select at least one interest");
    onSubmit(form);
  };

  return (
    <div className="form-wrap">
      <div className="form-hero">
        <h2>Where do you want to go? 🌍</h2>
        <p>Tell us about your trip and our AI will build a personalized day-by-day plan.</p>
      </div>
      <form onSubmit={submit} className="form">

        <div className="form-row">
          <div className="fg">
            <label>📍 Destination *</label>
            <input type="text" placeholder="Paris, Tokyo, Bali..." value={form.destination} onChange={e=>set("destination",e.target.value)} required/>
          </div>
          <div className="fg">
            <label>📅 Days *</label>
            <input type="number" min="1" max="14" value={form.days} onChange={e=>set("days",e.target.value)}/>
          </div>
        </div>

        <div className="form-row">
          <div className="fg">
            <label>💰 Budget *</label>
            <input type="number" min="1" placeholder="e.g. 1500" value={form.budget} onChange={e=>set("budget",e.target.value)} required/>
          </div>
          <div className="fg">
            <label>💱 Currency</label>
            <select value={form.currency} onChange={e=>set("currency",e.target.value)}>
              {CURRENCIES.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="fg">
            <label>🎒 Travel Style</label>
            <select value={form.travelStyle} onChange={e=>set("travelStyle",e.target.value)}>
              {STYLES.map(s=><option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
            </select>
          </div>
          <div className="fg">
            <label>🏨 Accommodation</label>
            <select value={form.accommodation} onChange={e=>set("accommodation",e.target.value)}>
              {STAYS.map(s=><option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
            </select>
          </div>
        </div>

        <div className="fg full">
          <label>📆 Travel Dates <span className="muted">(optional — for weather accuracy)</span></label>
          <input type="text" placeholder="e.g. Dec 20 – Dec 27, 2025" value={form.travelDates} onChange={e=>set("travelDates",e.target.value)}/>
        </div>

        <div className="fg full">
          <label>🎯 Interests * <span className="muted">({form.interests.length} selected)</span></label>
          <div className="tags">
            {INTERESTS.map(i=>(
              <button key={i} type="button" className={`tag ${form.interests.includes(i)?"on":""}`} onClick={()=>toggleI(i)}>{i}</button>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-submit">🚀 Generate My Itinerary</button>
      </form>
    </div>
  );
}
