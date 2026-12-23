import { useState } from "react";
import StatCard from "../components/StatCard.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Icon from "../components/Icon.jsx";
import { MemberCreateModal, SessionFormModal } from "../components/ApiForms.jsx";
import { api } from "../api.js";
import useApiData from "../hooks/useApiData.js";

const lessonTone = ["accent", "pink", "violet", "sky", "mint", "amber"];

// Genel bakış: kartlardaki sayılar GET /api/dashboard/summary, tablo GET /api/sessions/today yanıtından gelir.
export default function HomePage() {
  const summary = useApiData(() => api.summary());
  const today = useApiData(() => api.todaySessions());
  const rooms = useApiData(() => api.rooms());
  const [modal, setModal] = useState(null);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar";
  const reloadAll = () => { summary.reload(); today.reload(); rooms.reload(); };

  return (
    <>
      <section className="hero">
        <span className="blob b1" /><span className="blob b2" /><span className="blob b3" />
        {["w1", "w2"].map((w) => (
          <svg key={w} className={`hero-waves ${w}`} viewBox="0 0 2400 200" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 100 C150 40 450 160 600 100 C750 40 1050 160 1200 100 C1350 40 1650 160 1800 100 C1950 40 2250 160 2400 100 V200 H0 Z" />
          </svg>
        ))}
        <div className="hero-body">
          <p className="hero-eyebrow">{greeting}</p>
          <h2>Bugün stüdyoda <em>{today.data ? today.data.length : "–"} oturum</em> var</h2>
          <p>Dersleri takip edin, yeni oturum planlayın ve üyelerinizi tek yerden yönetin.</p>
          <div className="hero-actions">
            <button type="button" className="btn btn-white" onClick={() => setModal("session")}><Icon name="plus" size={18} />Yeni oturum</button>
            <button type="button" className="btn btn-glass" onClick={() => setModal("member")}><Icon name="userPlus" size={18} />Yeni üye</button>
          </div>
        </div>
        <div className="hero-chips">
          <div className="chip"><Icon name="users" size={18} /><span><strong>{summary.data ? summary.data.members : "–"}</strong>kayıtlı üye</span></div>
          <div className="chip"><Icon name="door" size={18} /><span><strong>{summary.data ? summary.data.rooms : "–"}</strong>salon</span></div>
        </div>
      </section>

      {summary.error && !summary.data ? (
        <ApiBoundary res={summary}>{() => null}</ApiBoundary>
      ) : (
        <section className="stats" aria-label="Stüdyo Özeti">
          <StatCard label="Salon" value={summary.data?.rooms ?? 0} icon="door" tone="accent" hint="Kayıtlı salon" />
          <StatCard label="Eğitmen" value={summary.data?.trainers ?? 0} icon="user" tone="sky" hint="Kayıtlı eğitmen" />
          <StatCard label="Üye" value={summary.data?.members ?? 0} icon="users" tone="coral" hint="Kayıtlı üye" />
          <StatCard label="Bugünkü oturum" value={today.data?.length ?? 0} icon="calendar" tone="mint" hint="Planlanan ders" />
        </section>
      )}

      <div className="home-grid">
        <section className="schedule card" id="program">
          <div className="card-head">
            <div><p className="kicker">Ders programı</p><h2>Bugünün Ders Programı</h2></div>
            <a className="btn btn-soft btn-sm" href="#schedule">Tüm program <Icon name="arrow" size={16} /></a>
          </div>
          <ApiBoundary res={today}>
            {(rows) => rows.length === 0 ? (
              <EmptyState icon="calendar" title="Bu gün için oturum yok" text="Yeni oturum ekleyerek programı doldurabilirsiniz." />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Saat</th><th>Ders</th><th>Salon</th><th>Eğitmen</th></tr></thead>
                  <tbody>
                    {rows.map((s, i) => (
                      <tr key={s.id}>
                        <td className="time">{s.time.replace(".", ":")}</td>
                        <td><span className={`lesson-tag tone-${lessonTone[i % lessonTone.length]}`}><i className="dot" />{s.lesson}</span></td>
                        <td>{s.room}</td>
                        <td>{s.trainer}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </ApiBoundary>
        </section>

        <aside className="side-stack">
          <section className="card">
            <div className="card-head"><h2>Salonlar</h2><a className="link" href="#rooms">Tümü</a></div>
            <ul className="mini-list">
              {(rooms.data ?? []).map((r) => (
                <li key={r.id}><span className="news-icon tone-accent"><Icon name="door" size={16} /></span><span><strong>{r.name}</strong><small>Salon No: {r.id}</small></span></li>
              ))}
              {!rooms.data && <li className="muted">Yükleniyor…</li>}
            </ul>
          </section>

        </aside>
      </div>

      {modal === "session" && <SessionFormModal onClose={() => setModal(null)} onSaved={reloadAll} />}
      {modal === "member" && <MemberCreateModal onClose={() => setModal(null)} onSaved={reloadAll} />}
    </>
  );
}
