import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import Meter from "../components/Meter.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Avatar from "../components/Avatar.jsx";
import Icon from "../components/Icon.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import { RegistrationFormModal } from "../components/ApiForms.jsx";
import { api } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";
import { DAYS, toneByIndex } from "../utils/format.js";
import { dayIndex, toSlot } from "../utils/occupancy.js";

// Bekleme listesi API'de tutulur: salon kontenjanı dolunca yeni kayıtlar "Waitlisted" olur.
// Kayıtlı bir üye çıkarılınca API sıradaki üyeyi otomatik "Registered" yapar (PostgresStudioRepository.RemoveRegistration).
export default function WaitlistPage() {
  const { notify } = useStudio();
  const res = useApiData(() => Promise.all([api.occupancy(), api.registrations()]));
  const [removing, setRemoving] = useState(null);
  const [modal, setModal] = useState(false);

  return (
    <>
      <PageHeader tone="pink" eyebrow="Günlük işler" title="Bekleme Listesi"
        text="Dolu derslere sıra bekleyen üyeler. Bir yer açılınca sıradaki üye otomatik derse alınır."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal(true)}><Icon name="plus" size={18} />Listeye ekle</button>} />
      <ApiBoundary res={res}>
        {([occupancy, registrations]) => {
          const waiting = registrations.filter((r) => r.status === "Waitlisted");
          const full = occupancy.filter((o) => o.registered >= o.capacity);
          const shown = occupancy.filter((o) => o.registered >= o.capacity || o.waitlisted > 0).map(toSlot);
          return (
            <>
              <section className="stats stats-compact">
                <StatCard label="Sırada bekleyen" value={waiting.length} icon="hourglass" tone="pink" hint="Üye" />
                <StatCard label="Dolu oturum" value={full.length} icon="calendar" tone="amber" hint="Kontenjanı biten" />
              </section>
              <section className="card">
                <div className="card-head"><h2>Nasıl çalışır?</h2></div>
                <ol className="steps">
                  <li><span className="step-no tone-amber">1</span><div><strong>Ders dolar</strong><small>Salon kontenjanı bitince yeni kayıt bekleme listesine düşer.</small></div></li>
                  <li><span className="step-no tone-pink">2</span><div><strong>Üye sıraya girer</strong><small>Sıra, kayıt zamanına göre belirlenir.</small></div></li>
                  <li><span className="step-no tone-mint">3</span><div><strong>Biri kaydını kaldırınca</strong><small>Sıradaki üye API tarafından otomatik kayda alınır.</small></div></li>
                </ol>
              </section>
              {shown.length === 0 && <EmptyState icon="hourglass" title="Bekleme listesi boş" text="Bir oturumun kontenjanı dolunca burada görünür." />}
              <section className="wait-grid">
                {shown.map((s) => {
                  const queue = waiting.filter((w) => w.sessionId === s.id);
                  return (
                    <article key={s.id} className={`card wait-card tone-${s.lessonTone}`}>
                      <div className="wait-top">
                        <div>
                          <span className="lesson-tag"><i className="dot" />{s.lesson}</span>
                          <h3>{DAYS[dayIndex(s.date)]} · {s.time}</h3>
                          <small>{s.room} · {s.date.split("-").reverse().join(".")}</small>
                        </div>
                        <span className={s.booked < s.capacity ? "badge tone-mint" : "badge tone-coral"}>{s.booked < s.capacity ? "Yer var" : "Dolu"}</span>
                      </div>
                      <Meter value={s.booked} max={s.capacity} />
                      <h4 className="wait-h">Sıra ({queue.length})</h4>
                      <ol className="queue">
                        {queue.map((w, i) => (
                          <li key={w.memberId}>
                            <span className="pos">{i + 1}</span>
                            <Avatar name={w.member} tone={toneByIndex(w.memberId)} />
                            <span className="q-name"><strong>{w.member}</strong></span>
                            <button type="button" className="icon-x" onClick={() => setRemoving(w)} aria-label="Listeden çıkar"><Icon name="x" size={14} /></button>
                          </li>
                        ))}
                        {queue.length === 0 && <li className="muted">Sırada bekleyen yok.</li>}
                      </ol>
                    </article>
                  );
                })}
              </section>
            </>
          );
        }}
      </ApiBoundary>
      {modal && <RegistrationFormModal waitlist onClose={() => setModal(false)} onSaved={res.reload} />}
      {removing && (
        <ConfirmModal title="Listeden çıkarılsın mı?" confirmLabel="Çıkar" text={`${removing.member} bekleme listesinden çıkarılır.`}
          onConfirm={async () => { await api.unregister(removing.sessionId, removing.memberId); notify("Üye listeden çıkarıldı", "amber"); res.reload(); }}
          onClose={() => setRemoving(null)} />
      )}
    </>
  );
}
