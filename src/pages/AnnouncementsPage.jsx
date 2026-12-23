import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Icon from "../components/Icon.jsx";
import { AnnouncementFormModal } from "../components/ApiForms.jsx";
import { api, errorLines } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";
import { shortDate, tagTone } from "../utils/format.js";

// Duyurular: GET /api/announcements (sabitlenenler üstte). Sabitle = PUT, Sil = DELETE /api/announcements/{id}.
export default function AnnouncementsPage() {
  const { notify } = useStudio();
  const res = useApiData(() => api.announcements());
  const [modal, setModal] = useState(null);
  const [removing, setRemoving] = useState(null);

  const togglePin = async (a) => {
    try {
      await api.updateAnnouncement(a.id, { title: a.title, text: a.text, tag: a.tag, pinned: !a.pinned });
      res.reload();
    } catch (err) { notify(errorLines(err)[0], "coral"); }
  };

  return (
    <>
      <PageHeader tone="coral" eyebrow="Operasyon" title="Duyurular" text="Üyelere ve ekibe iletilecek kampanya, tatil ve bilgi notları."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal("new")}><Icon name="plus" size={18} />Yeni duyuru</button>} />
      <ApiBoundary res={res}>
        {(list) => (
          <>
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
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => togglePin(a)}>{a.pinned ? "Sabitlemeyi kaldır" : "Sabitle"}</button>
                    <button type="button" className="btn btn-soft btn-sm" onClick={() => setModal(a)}>Düzenle</button>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => setRemoving(a)}>Sil</button>
                  </div>
                </article>
              ))}
            </section>
          </>
        )}
      </ApiBoundary>
      {modal && <AnnouncementFormModal item={modal === "new" ? undefined : modal} onClose={() => setModal(null)} onSaved={res.reload} />}
      {removing && <ConfirmModal title="Duyuru silinsin mi?" text={`${removing.title}`}
        onConfirm={async () => { await api.deleteAnnouncement(removing.id); notify("Duyuru silindi", "coral"); res.reload(); }} onClose={() => setRemoving(null)} />}
    </>
  );
}
