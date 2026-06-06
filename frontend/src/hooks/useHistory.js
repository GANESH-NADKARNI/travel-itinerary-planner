import { useState } from "react";
const KEY = "travel_history_v2";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

export function useHistory() {
  const [history, setHistory] = useState(load);

  const save = (itinerary) => {
    const entry = { id: Date.now(), savedAt: new Date().toISOString(), ...itinerary };
    const updated = [entry, ...history].slice(0, 10);
    setHistory(updated);
    localStorage.setItem(KEY, JSON.stringify(updated));
    return entry;
  };

  const remove = (id) => {
    const updated = history.filter((h) => h.id !== id);
    setHistory(updated);
    localStorage.setItem(KEY, JSON.stringify(updated));
  };

  const clear = () => { setHistory([]); localStorage.removeItem(KEY); };

  return { history, save, remove, clear };
}
