import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Icon from "../components/Icon.jsx";
import { AnnouncementModal } from "../components/Forms.jsx";
import useStudio from "../state/useStudio.js";
import { shortDate, tagTone } from "../utils/format.js";

export default function AnnouncementsPage() {
  const { announcements, togglePin, removeAnnouncement } = useStudio();
  const [removing, setRemoving] = useState(null);
  const [modal, setModal] = useState(false);
  const list = [...announcements].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date));

  return (
    <>
      <PageHeader tone="coral" eyebrow="Operasyon" title="Duyurular" text="Üyelere ve ekibe iletilecek kampanya, tatil ve bilgi notları."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal(true)}><Icon name="plus" size={18} />Yeni duyuru</button>} />

      {list.length === 0 && <EmptyState icon="megaphone" title="Duyuru yok" text="Yeni duyuru ekleyerek başlayın." />}
      <section className="news-list">
        {list.map((a) => (
          <article key={a.id} className={`news-card tone-${tagTone[a.tag]} ${a.pinned ? "pinned" : ""}`}>
            <span className="info-icon"><Icon name="megaphone" size={22} /></span>
            <div className="news-body">
              <div className="news-top">
                <span className="pill">{a.tag}</span>
                {a.pinned && <span className="pill pill-solid"><Icon name="pushpin" size={12} />Sabit</span>}
                <small>{shortDate(a.date)}</small>
              </div>
              <h3>{a.title}</h3>
              <p className="muted">{a.text}</p>
            </div>
            <div className="news-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => togglePin(a.id)}>{a.pinned ? "Sabitlemeyi kaldır" : "Sabitle"}</button>
              <button type="button" className="btn btn-sm btn-danger" onClick={() => setRemoving(a)}>Sil</button>
            </div>
          </article>
        ))}
      </section>
      {modal && <AnnouncementModal onClose={() => setModal(false)} />}
      {removing && <ConfirmModal title="Duyuru silinsin mi?" text={removing.title} onConfirm={() => removeAnnouncement(removing.id)} onClose={() => setRemoving(null)} />}
    </>
  );
}
