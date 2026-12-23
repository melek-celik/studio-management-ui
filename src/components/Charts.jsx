import { TONE_HEX } from "../utils/format.js";

// Yatay çubuk listesi: items = [{ label, value, display?, tone }]
export function BarList({ items, max }) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="bar-list">
      {items.map((i) => (
        <li key={i.label} className={`tone-${i.tone || "accent"}`}>
          <span className="bar-label">{i.label}</span>
          <span className="meter"><span style={{ "--w": `${Math.min(100, (i.value / top) * 100)}%` }} /></span>
          <span className="bar-value">{i.display ?? i.value}</span>
        </li>
      ))}
    </ul>
  );
}

// Dikey sütun grafiği
export function ColumnChart({ items }) {
  const top = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="columns">
      {items.map((i) => (
        <div key={i.label} className={`col tone-${i.tone || "accent"}`}>
          <span className="col-value">{i.value}</span>
          <span className="col-bar" style={{ "--h": `${(i.value / top) * 100}%` }} />
          <span className="col-label">{i.label}</span>
        </div>
      ))}
    </div>
  );
}

// Halka grafik: conic-gradient ile çizilir
export function Donut({ items, center, caption }) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const stops = items.map((i, idx) => {
    const before = items.slice(0, idx).reduce((n, x) => n + x.value, 0);
    return `${TONE_HEX[i.tone]} ${(before / total) * 100}% ${((before + i.value) / total) * 100}%`;
  });
  return (
    <div className="donut-wrap">
      <div className="donut" style={{ background: `conic-gradient(${stops.join(",")})` }}>
        <span><strong>{center}</strong><small>{caption}</small></span>
      </div>
      <ul className="legend">
        {items.map((i) => (
          <li key={i.label} className={`tone-${i.tone}`}><i className="dot" />{i.label}<b>{i.value}</b></li>
        ))}
      </ul>
    </div>
  );
}
