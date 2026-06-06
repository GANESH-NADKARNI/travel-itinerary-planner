export default function BudgetChart({ days, currency, totalBudget }) {
  if (!days?.length) return null;
  const maxCost = Math.max(...days.map(d => d.totalCost || 0), 1);
  const dailyBudget = totalBudget / days.length;

  const totals = days.reduce((acc, d) => {
    const mealCost = (d.meals || []).reduce((s, m) => s + (m.estimatedCost || 0), 0);
    const accomCost = d.accommodation?.estimatedCost || 0;
    const slotCost = ["morning","afternoon","evening"].reduce((s, p) => s + (d[p]?.cost || 0), 0);
    acc.meals += mealCost;
    acc.accommodation += accomCost;
    acc.activities += slotCost;
    return acc;
  }, { meals: 0, accommodation: 0, activities: 0 });

  const total = totals.meals + totals.accommodation + totals.activities || 1;
  const pct = (v) => ((v / total) * 100).toFixed(1);

  return (
    <div className="budget-chart">
      <h3 className="chart-title">💰 Budget Breakdown</h3>

      <div className="donut-wrap">
        <svg viewBox="0 0 120 120" className="donut">
          {[
            { val: totals.activities, color: "#6366f1", label: "Activities" },
            { val: totals.meals,      color: "#f59e0b", label: "Meals" },
            { val: totals.accommodation, color: "#10b981", label: "Stay" },
          ].reduce((acc, seg, i, arr) => {
            const r = 40, cx = 60, cy = 60;
            const circ = 2 * Math.PI * r;
            const start = acc.offset;
            const dash = (seg.val / total) * circ;
            const rotate = (start / circ) * 360 - 90;
            acc.offset += dash;
            acc.els.push(
              <circle key={i} cx={cx} cy={cy} r={r}
                fill="none" stroke={seg.color} strokeWidth="20"
                strokeDasharray={`${dash} ${circ - dash}`}
                strokeDashoffset="0"
                transform={`rotate(${rotate} ${cx} ${cy})`}
              />
            );
            return acc;
          }, { offset: 0, els: [] }).els}
          <text x="60" y="56" textAnchor="middle" fill="#f1f5f9" fontSize="9" fontWeight="bold">{currency}</text>
          <text x="60" y="68" textAnchor="middle" fill="#f1f5f9" fontSize="8">{total.toLocaleString()}</text>
        </svg>
        <div className="legend">
          {[
            { label:"Activities", val: totals.activities, color:"#6366f1" },
            { label:"Meals",      val: totals.meals,      color:"#f59e0b" },
            { label:"Stay",       val: totals.accommodation, color:"#10b981" },
          ].map(s => (
            <div key={s.label} className="legend-item">
              <span className="dot" style={{background:s.color}}/>
              <span>{s.label}</span>
              <span className="leg-val">{currency} {s.val.toLocaleString()} ({pct(s.val)}%)</span>
            </div>
          ))}
        </div>
      </div>

      <h4 className="bar-title">Daily Spend vs Budget</h4>
      <div className="bars">
        {days.map(d => {
          const over = (d.totalCost || 0) > dailyBudget;
          return (
            <div key={d.day} className="bar-row">
              <span className="bar-label">Day {d.day}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{
                  width: `${Math.min(((d.totalCost||0)/maxCost)*100,100)}%`,
                  background: over ? "#ef4444" : "#6366f1",
                }}/>
                <div className="bar-budget-line" style={{ left: `${(dailyBudget/maxCost)*100}%` }}/>
              </div>
              <span className={`bar-val ${over?"over":""}`}>{currency} {(d.totalCost||0).toLocaleString()}</span>
            </div>
          );
        })}
      </div>
      <p className="bar-legend-note">▏ = daily budget line ({currency} {dailyBudget.toFixed(0)})</p>
    </div>
  );
}
