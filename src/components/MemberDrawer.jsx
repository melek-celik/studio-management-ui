import { useEffect } from "react";
import useStudio from "../state/useStudio.js";
import Avatar from "./Avatar.jsx";
import Badge from "./Badge.jsx";
import Icon from "./Icon.jsx";
import { DAYS_SHORT, shortDate, statusTone } from "../utils/format.js";

// Üyeye tıklayınca sağdan açılan profil paneli. Üyeler sayfasından veya Ctrl+K aramasından açılır.
export default function MemberDrawer() {
  const { profileId } = useStudio();
  return profileId ? <DrawerBody id={profileId} /> : null;
}

function DrawerBody({ id }) {
  const { memberBy, planBy, loyaltyOf, bookings, payments, closeProfile, toggleMemberStatus } = useStudio();
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && closeProfile();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [closeProfile]);

  const m = memberBy[id];
  if (!m) return null;
  const plan = planBy[m.planId];
  const lv = loyaltyOf(id);
  const mine = bookings.filter((b) => b.memberId === id);
  const pay = payments.find((p) => p.memberId === id);
  const progress = lv.next ? Math.round((lv.visits / lv.next) * 100) : 100;

  return (
    <div className="drawer-overlay" onMouseDown={(e) => e.target === e.currentTarget && closeProfile()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Üye profili">
        <button type="button" className="modal-close" onClick={closeProfile} aria-label="Kapat"><Icon name="x" size={18} /></button>

        <div className="drawer-top">
          <Avatar name={m.name} tone={lv.tone} size="lg" />
          <div>
            <h2>{m.name}</h2>
            <p className="muted"><Icon name="phone" size={14} /> {m.phone}</p>
          </div>
        </div>
        <div className="drawer-badges"><Badge>{m.status}</Badge><span className={`pill tone-${lv.tone}`}>{lv.name} üye</span></div>

        <section className={`loyalty tone-${lv.tone}`}>
          <div className="loyalty-top"><strong>Sadakat seviyesi: {lv.name}</strong><small>{lv.visits} ders</small></div>
          <span className="meter"><span style={{ "--w": `${progress}%` }} /></span>
          <small>{lv.next ? `Sonraki seviyeye ${lv.next - lv.visits} ders kaldı` : "En üst seviyedesiniz"}</small>
        </section>

        <dl className="facts drawer-facts">
          <div><dt>Üyelik</dt><dd>{plan.name}</dd></div>
          <div><dt>Kalan hak</dt><dd>{m.credits === null ? "Sınırsız" : `${m.credits} ders`}</dd></div>
          <div><dt>Katılım</dt><dd>{shortDate(m.joined)}</dd></div>
          <div><dt>Aidat</dt><dd>{pay ? <Badge>{pay.status}</Badge> : "—"}</dd></div>
        </dl>
        {pay && <p className="muted drawer-pay">Aidat vadesi: {shortDate(pay.due)}</p>}

        <h3 className="drawer-h">Ders geçmişi</h3>
        <ul className="history">
          {mine.slice(0, 6).map((b) => (
            <li key={b.id} className={`tone-${b.lessonTone}`}>
              <i className="dot" />
              <span><strong>{b.lesson}</strong><small>{DAYS_SHORT[b.day]} {b.time} · {b.room}</small></span>
              <span className={`badge tone-${statusTone[b.status]}`}>{b.status}</span>
            </li>
          ))}
          {mine.length === 0 && <li className="muted">Henüz ders kaydı yok.</li>}
        </ul>

        <button type="button" className="btn btn-soft drawer-act" onClick={() => toggleMemberStatus(id)}>
          {m.status === "Aktif" ? "Üyeliği dondur" : "Üyeliği aktifleştir"}
        </button>
      </aside>
    </div>
  );
}
