import EmptyState from "./EmptyState.jsx";
import Meter from "./Meter.jsx";

export default function ScheduleTable({ rows }) {
  if (rows.length === 0) {
    return <EmptyState icon="calendar" title="Bu gün için oturum yok" text="Yeni oturum ekleyerek programı doldurabilirsiniz." />;
  }
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Saat</th> <th>Ders</th>
            <th>Salon</th>
            <th>Eğitmen</th> <th>Doluluk</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => (
            <tr key={s.id}>
              <td className="time">{s.time}</td>
              <td><span className={`lesson-tag tone-${s.lessonTone}`}><i className="dot" />{s.lesson}</span></td>
              <td>{s.room}</td>
              <td>{s.trainer}</td>
              <td><span className="load-cell"><Meter value={s.booked} max={s.capacity} />{s.waiting > 0 && <a className="wait-tag" href="#waitlist">+{s.waiting} sırada</a>}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
// map her kayıt için bir satır üretir. key satırı güncellemeler arasında tanıtır (id her kayıtta farklıdır).
