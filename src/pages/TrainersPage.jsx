import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Avatar from "../components/Avatar.jsx";
import Icon from "../components/Icon.jsx";
import { TrainerCreateModal, TrainerFeeModal } from "../components/ApiForms.jsx";
import { api } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";
import { toneByIndex } from "../utils/format.js";

const money = (n) => n.toLocaleString("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });

// GET /api/trainers + her eğitmen için GET /api/trainers/{id}/fee.
// Ekleme: POST /api/trainers. Ücret: PUT .../fee. Silme: DELETE /api/trainers/{id} (oturumu varsa 409).
export default function TrainersPage() {
  const { notify } = useStudio();
  const [edit, setEdit] = useState(null);
  const [modal, setModal] = useState(false);
  const [removing, setRemoving] = useState(null);
  const res = useApiData(async () => {
    const [trainers, sessions] = await Promise.all([api.trainers(), api.sessions()]);
    const fees = await Promise.all(trainers.map((t) => api.trainerFee(t.id)));
    return trainers.map((t, i) => ({ ...t, hourlyFee: fees[i].hourlyFee, weekly: sessions.filter((s) => s.trainerId === t.id).length }));
  });
  return (
    <>
      <PageHeader tone="pink" eyebrow="Stüdyo ayarları" title="Eğitmenler" text="Ekibinizi yönetin: eğitmen ekleyin, silin, saatlik ücretlerini güncelleyin."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal(true)}><Icon name="userPlus" size={18} />Yeni eğitmen</button>} />
      <ApiBoundary res={res}>
        {(trainers) => (
          <section className="card-grid">
            {trainers.map((t, i) => (
              <article key={t.id} className={`info-card tone-${toneByIndex(i + 3)}`}>
                <div className="info-top">
                  <Avatar name={t.name} tone={toneByIndex(i + 3)} size="lg" />
                  <span className="pill"><Icon name="clock" size={14} />{t.weekly} oturum</span>
                </div>
                <h3>{t.name}</h3>
                <dl className="facts"><div><dt>Saatlik ücret</dt><dd>{money(t.hourlyFee)}</dd></div></dl>
                <div className="card-actions">
                  <button type="button" className="btn btn-soft btn-sm" onClick={() => setEdit(t)}>Ücreti düzenle</button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setRemoving(t)}>Sil</button>
                </div>
              </article>
            ))}
            {trainers.length === 0 && <p className="muted">Henüz eğitmen yok. "Yeni eğitmen" ile ekleyin.</p>}
          </section>
        )}
      </ApiBoundary>
      {modal && <TrainerCreateModal onClose={() => setModal(false)} onSaved={res.reload} />}
      {edit && <TrainerFeeModal trainer={edit} fee={edit.hourlyFee} onClose={() => setEdit(null)} onSaved={res.reload} />}
      {removing && (
        <ConfirmModal title={`${removing.name} silinsin mi?`} text="Bu işlem geri alınamaz (DELETE /api/trainers/{id})."
          onConfirm={async () => { await api.deleteTrainer(removing.id); notify(`${removing.name} silindi`, "coral"); res.reload(); }}
          onClose={() => setRemoving(null)} />
      )}
    </>
  );
}
