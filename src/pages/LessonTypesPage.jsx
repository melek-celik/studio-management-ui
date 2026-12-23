import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Icon from "../components/Icon.jsx";
import { LessonTypeFormModal } from "../components/ApiForms.jsx";
import { api } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";
import { toneByIndex } from "../utils/format.js";

// GET /api/lesson-types + GET /api/sessions. Ekleme: POST. Silme: DELETE (oturum veya üye kaydı varsa 409).
export default function LessonTypesPage() {
  const { notify } = useStudio();
  const res = useApiData(() => Promise.all([api.lessonTypes(), api.sessions()]));
  const [modal, setModal] = useState(null); // "new" | ders türü nesnesi
  const [removing, setRemoving] = useState(null);

  return (
    <>
      <PageHeader tone="sky" eyebrow="Stüdyo ayarları" title="Ders Türleri" text="Stüdyoda verilen ders türlerini ekleyin, düzenleyin, silin ve planlanan oturum sayılarını görün."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal("new")}><Icon name="plus" size={18} />Yeni ders türü</button>} />
      <ApiBoundary res={res}>
        {([types, sessions]) => (
          <section className="card-grid">
            {types.map((l, i) => (
              <article key={l.id} className={`info-card tone-${toneByIndex(i + 4)}`}>
                <div className="info-top"><span className="info-icon"><Icon name="book" size={24} /></span><span className="pill">No {l.id}</span></div>
                <h3>{l.name}</h3>
                <dl className="facts"><div><dt>Planlanan oturum</dt><dd>{sessions.filter((s) => s.lessonTypeId === l.id).length}</dd></div></dl>
                <div className="card-actions"><button type="button" className="btn btn-soft btn-sm" onClick={() => setModal(l)}>Düzenle</button><button type="button" className="btn btn-danger btn-sm" onClick={() => setRemoving(l)}>Sil</button></div>
              </article>
            ))}
            {types.length === 0 && <p className="muted">Henüz ders türü yok. "Yeni ders türü" ile ekleyin.</p>}
          </section>
        )}
      </ApiBoundary>
      {modal && <LessonTypeFormModal lessonType={modal === "new" ? undefined : modal} onClose={() => setModal(null)} onSaved={res.reload} />}
      {removing && (
        <ConfirmModal title={`${removing.name} silinsin mi?`} text="Bu işlem geri alınamaz."
          onConfirm={async () => { await api.deleteLessonType(removing.id); notify(`${removing.name} silindi`, "coral"); res.reload(); }}
          onClose={() => setRemoving(null)} />
      )}
    </>
  );
}
