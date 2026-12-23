import Meter from "./Meter.jsx";
import { DAYS, todayIndex } from "../utils/format.js";

// Haftalık pano: her gün bir sütun, oturumlar saat sırasıyla kart olarak dizilir.
export default function WeekBoard({ sessions }) {
  const today = todayIndex();
  return (
    <div className="week">
      {DAYS.map((name, d) => {
        const list = sessions.filter((s) => s.day === d);
        return (
          <div key={name} className={d === today ? "week-col today" : "week-col"}>
            <div className="week-head"><span>{name}</span><small>{list.length} ders</small></div>
            {list.map((s) => (
              <article key={s.id} className={`slot tone-${s.lessonTone}`}>
                <div className="slot-time">{s.time}</div>
                <strong>{s.lesson}</strong>
                <small>{s.room} · {s.trainer}</small>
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
