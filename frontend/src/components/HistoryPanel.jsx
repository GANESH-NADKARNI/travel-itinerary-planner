export default function HistoryPanel({ history, onLoad, onRemove, onClear, onClose }) {
  return (
    <>
      <div className="overlay" onClick={onClose}/>
      <div className="history-panel">
        <div className="hp-header">
          <h3>🕐 Trip History</h3>
          <div className="hp-actions">
            {history.length > 0 && <button className="btn-sm danger" onClick={onClear}>Clear All</button>}
            <button className="btn-sm" onClick={onClose}>✕</button>
          </div>
        </div>
        {history.length === 0 ? (
          <div className="hp-empty"><p>No saved trips yet.</p><small>Generate an itinerary and save it to see it here.</small></div>
        ) : (
          <div className="hp-list">
            {history.map(h => (
              <div key={h.id} className="hp-item">
                <div className="hp-info">
                  <strong>{h.destination}</strong>
                  <span>{h.totalDays} days · {h.currency} {h.totalBudget?.toLocaleString()}</span>
                  <small>{new Date(h.savedAt).toLocaleDateString()}</small>
                </div>
                <div className="hp-btns">
                  <button className="btn-sm" onClick={() => { onLoad(h); onClose(); }}>Load</button>
                  <button className="btn-sm danger" onClick={() => onRemove(h.id)}>✕</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
