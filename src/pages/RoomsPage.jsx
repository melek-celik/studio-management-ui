import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Icon from "../components/Icon.jsx";
import { RoomFormModal } from "../components/ApiForms.jsx";
import { api } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";
import { toneByIndex } from "../utils/format.js";

// GET /api/rooms + GET /api/sessions. Ekleme: POST /api/rooms. Silme: DELETE /api/rooms/{id}
// (salonda oturum varsa API 409 döner; mesaj onay penceresinde gösterilir).
export default function RoomsPage() {
  const { notify } = useStudio();
  const res = useApiData(() => Promise.all([api.rooms(), api.sessions()]));
  const [modal, setModal] = useState(null); // "new" | salon nesnesi
  const [removing, setRemoving] = useState(null);

  return (
    <>
      <PageHeader tone="accent" eyebrow="Stüdyo ayarları" title="Salonlar" text="Stüdyodaki çalışma salonlarını ekleyin, düzenleyin, silin ve planlanan oturum sayılarını görün."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal("new")}><Icon name="plus" size={18} />Yeni salon</button>} />
      <ApiBoundary res={res}>
        {([rooms, sessions]) => (
          <section className="card-grid">
            {rooms.map((r, i) => (
              <article key={r.id} className={`info-card tone-${toneByIndex(i)}`}>
                <div className="info-top"><span className="info-icon"><Icon name="door" size={24} /></span><span className="pill">No {r.id}</span></div>
                <h3>{r.name}</h3>
                <dl className="facts"><div><dt>Planlanan oturum</dt><dd>{sessions.filter((s) => s.roomId === r.id).length}</dd></div><div><dt>Kontenjan</dt><dd>{r.capacity} kişi</dd></div></dl>
                <div className="card-actions"><button type="button" className="btn btn-soft btn-sm" onClick={() => setModal(r)}>Düzenle</button><button type="button" className="btn btn-danger btn-sm" onClick={() => setRemoving(r)}>Sil</button></div>
              </article>
            ))}
            {rooms.length === 0 && <p className="muted">Henüz salon yok. "Yeni salon" ile ekleyin.</p>}
          </section>
        )}
      </ApiBoundary>
      {modal && <RoomFormModal room={modal === "new" ? undefined : modal} onClose={() => setModal(null)} onSaved={res.reload} />}
      {removing && (
        <ConfirmModal title={`${removing.name} silinsin mi?`} text="Salonda planlanmış oturum varsa silinemez; önce oturumları başka salona taşıyın."
          onConfirm={async () => { await api.deleteRoom(removing.id); notify(`${removing.name} silindi`, "coral"); res.reload(); }}
          onClose={() => setRemoving(null)} />
      )}
    </>
  );
}
