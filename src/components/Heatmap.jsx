import { DAYS_SHORT, percent } from "../utils/format.js";

// Doluluk yüzdesini 5 net basamağa çevirir (1 = en açık, 5 = en koyu).
const level = (v) => (v <= 20 ? 1 : v <= 40 ? 2 : v <= 60 ? 3 : v <= 80 ? 4 : 5);
const LEVELS = [1, 2, 3, 4, 5];

// Yoğunluk ısı haritası: satır = saat, sütun = gün, yeşil koyulaştıkça doluluk artar.
export default function Heatmap({ sessions }) {
  // sadece en az bir dersin başladığı saatler gösterilir
  const rows = [...new Set(sessions.map((s) => parseInt(s.time, 10)))].sort((a, b) => a - b);

  const cell = (day, hour) => {
    const list = sessions.filter((s) => s.day === day && parseInt(s.time, 10) === hour);
    if (list.length === 0) return null;
    return percent(list.reduce((n, s) => n + s.booked, 0), list.reduce((n, s) => n + s.capacity, 0));
  };

  return (
    <div>
      <div className="heat">
        <span />
        {DAYS_SHORT.map((d) => <span key={d} className="heat-h">{d}</span>)}
        {rows.map((h) => (
          <div key={h} className="heat-row">
            <span className="heat-time">{String(h).padStart(2, "0")}:00</span>
            {DAYS_SHORT.map((d, i) => {
              const v = cell(i, h);
              return v === null
                ? <span key={d} className="heat-cell" />
                : <span key={d} className={`heat-cell has l${level(v)}`} title={`${d} ${h}:00 · %${v} dolu`}>%{v}</span>;
            })}
          </div>
        ))}
      </div>
      <div className="heat-legend">
        <small>Boş</small>
        <div className="heat-scale" aria-hidden="true">{LEVELS.map((l) => <i key={l} className={`heat-cell has l${l}`} />)}</div>
        <small>Dolu</small>
      </div>
    </div>
  );
}
