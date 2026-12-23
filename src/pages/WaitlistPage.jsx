import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import Meter from "../components/Meter.jsx";
import Avatar from "../components/Avatar.jsx";
import Icon from "../components/Icon.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { WaitlistModal } from "../components/Forms.jsx";
import useStudio from "../state/useStudio.js";
import { DAYS, shortDate, toneByIndex } from "../utils/format.js";

// Dolu derslere sıra bekleyen üyeler. Rezervasyon iptal edilince sıradaki üye otomatik derse alınır
// (mantık: state/StudioProvider.jsx içindeki setBookingStatus).
export default function WaitlistPage() {
  const { sessions, waitlist, bookings, setBookingStatus, promoteWaiting, leaveWaitlist, promoted, members } = useStudio();
  const [modal, setModal] = useState(false);

  const full = sessions.filter((s) => s.booked >= s.capacity);
  const shown = sessions.filter((s) => s.booked >= s.capacity || s.waiting > 0);

  // Canlı gösterim için: bu oturumdaki ilk onaylı rezervasyonu iptal eder, sıradaki üye otomatik girer
  const simulateCancel = (sessionId) => {
    const b = bookings.find((x) => x.sessionId === sessionId && x.status === "Onaylı");
    if (b) setBookingStatus(b.id, "İptal");
  };

  return (
    <>
      <PageHeader tone="pink" eyebrow="Günlük işler" title="Bekleme Listesi"
        text="Dolu derslere sıra bekleyen üyeler. Bir yer açılınca sıradaki üye otomatik derse alınır."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal(true)}><Icon name="plus" size={18} />Listeye ekle</button>} />

      <section className="stats stats-compact">
        <StatCard label="Sırada bekleyen" value={waitlist.length} icon="hourglass" tone="pink" hint="Üye" />
        <StatCard label="Dolu oturum" value={full.length} icon="calendar" tone="amber" hint="Bu hafta" />
        <StatCard label="Listeden alınan" value={promoted} icon="check" tone="mint" hint="Otomatik veya elle" />
      </section>

      <section className="card">
        <div className="card-head"><h2>Nasıl çalışır?</h2></div>
        <ol className="steps">
          <li><span className="step-no tone-amber">1</span><div><strong>Ders dolar</strong><small>Kontenjan bitince rezervasyon yerine liste açılır.</small></div></li>
          <li><span className="step-no tone-pink">2</span><div><strong>Üye sıraya girer</strong><small>Sıra, eklenme zamanına göre belirlenir.</small></div></li>
          <li><span className="step-no tone-mint">3</span><div><strong>Biri iptal edince</strong><small>Sıradaki aktif üye otomatik derse alınır ve bildirim düşer.</small></div></li>
        </ol>
      </section>

      {shown.length === 0 && <EmptyState icon="hourglass" title="Bekleme listesi boş" text="Dolu bir oturum olduğunda burada görünür." />}

      <section className="wait-grid">
        {shown.map((s) => {
          const queue = waitlist.filter((w) => w.sessionId === s.id);
          const hasSeat = s.booked < s.capacity;
          return (
            <article key={s.id} className={`card wait-card tone-${s.lessonTone}`}>
              <div className="wait-top">
                <div>
                  <span className="lesson-tag"><i className="dot" />{s.lesson}</span>
                  <h3>{DAYS[s.day]} · {s.time}</h3>
                  <small>{s.room} · {s.trainer}</small>
                </div>
                <span className={hasSeat ? "badge tone-mint" : "badge tone-coral"}>{hasSeat ? "Yer açıldı" : "Dolu"}</span>
              </div>
              <Meter value={s.booked} max={s.capacity} />

              <h4 className="wait-h">Sıra ({queue.length})</h4>
              <ol className="queue">
                {queue.map((w) => (
                  <li key={w.id}>
                    <span className="pos">{w.position}</span>
                    <Avatar name={w.memberName} tone={toneByIndex(members.findIndex((m) => m.id === w.memberId))} />
                    <span className="q-name"><strong>{w.memberName}</strong><small>Eklendi {shortDate(w.createdAt.slice(0, 10))}</small></span>
                    <button type="button" className="btn btn-soft btn-sm" disabled={!hasSeat} onClick={() => promoteWaiting(w.id)}>Derse al</button>
                    <button type="button" className="icon-x" onClick={() => leaveWaitlist(w.id)} aria-label="Listeden çıkar"><Icon name="x" size={14} /></button>
                  </li>
                ))}
                {queue.length === 0 && <li className="muted">Sırada bekleyen yok.</li>}
              </ol>

              {queue.length > 0 && !hasSeat && (
                <button type="button" className="btn btn-ghost btn-sm demo-btn" onClick={() => simulateCancel(s.id)}>
                  <Icon name="sparkle" size={16} />İptal simüle et (demo)
                </button>
              )}
            </article>
          );
        })}
      </section>

      {modal && <WaitlistModal onClose={() => setModal(false)} />}
    </>
  );
}
