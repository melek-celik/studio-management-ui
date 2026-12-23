import Meter from "./Meter.jsx";
import { DAYS, todayIndex } from "../utils/format.js";
import { addDays } from "../utils/occupancy.js";

// Haftalık pano: her gün bir sütun, oturumlar saat sırasıyla kart olarak dizilir (veri: GET /api/reports/occupancy).
export default function WeekBoard({ slots, monday, isCurrentWeek }) {
  const today = todayIndex();
  return (
    <div className="week">
      {DAYS.map((name, d) => {
        const list = slots.filter((s) => s.day === d).sort((a, b) => a.time.localeCompare(b.time));
        return (
          <div key={name} className={isCurrentWeek && d === today ? "week-col today" : "week-col"}>
            <div className="week-head"><span>{name}</span><small>{addDays(monday, d).slice(5).split("-").reverse().join(".")} · {list.length} ders</small></div>
            {list.map((s) => (
              <article key={s.id} className={`slot tone-${s.lessonTone}`}>
                <div className="slot-time">{s.time}</div>
                <strong>{s.lesson}</strong>
                <small>{s.room}</small>
                <Meter value={s.booked} max={s.capacity} />
                {s.waiting > 0 && <a className="wait-tag" href="#waitlist">+{s.waiting} sırada</a>}
              </article>
            ))}
            {list.length === 0 && <p className="week-empty">Ders yok</p>}
          </div>
        );
      })}
    </div>
  );
}
