import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Icon from "../components/Icon.jsx";
import { EquipmentFormModal } from "../components/ApiForms.jsx";
import { api, errorLines } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";
import { equipmentTone, shortDate } from "../utils/format.js";

const plus = (days) => new Date(Date.now() + days * 86400000).toLocaleDateString("sv-SE");

// Salonlardaki aletlerin takibi. GET /api/equipment; durum değişimi PUT; silme DELETE /api/equipment/{id}.
export default function EquipmentPage() {
  const { notify } = useStudio();
  const res = useApiData(() => api.equipment());
  const [modal, setModal] = useState(null); // "new" | ekipman nesnesi
  const [removing, setRemoving] = useState(null);

  const setStatus = async (e, status) => {
    const back = status === "Çalışıyor"; // kullanıma alınınca bakım tarihleri yenilenir
    try {
      await api.updateEquipment(e.id, { name: e.name, roomId: e.roomId, qty: e.qty, status,
        lastService: back ? plus(0) : e.lastService, nextService: back ? plus(90) : e.nextService });
      notify(back ? "Ekipman tekrar kullanıma alındı" : `Ekipman durumu: ${status}`, back ? "mint" : "amber");
      res.reload();
    } catch (err) { notify(errorLines(err)[0], "coral"); }
  };

  return (
    <>
      <PageHeader tone="mint" eyebrow="Operasyon" title="Ekipman" text="Salonlardaki aletleri, bakım tarihlerini ve çalışma durumlarını takip edin."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal("new")}><Icon name="plus" size={18} />Yeni ekipman</button>} />
      <ApiBoundary res={res}>
        {(list) => {
          const count = (s) => list.filter((e) => e.status === s).length;
          const columns = [
            { key: "name", header: "Ekipman", render: (e) => <strong>{e.name}</strong> },
            { key: "room", header: "Salon" },
            { key: "qty", header: "Adet" },
            { key: "last", header: "Son bakım", render: (e) => shortDate(e.lastService) },
            { key: "next", header: "Sonraki bakım", render: (e) => shortDate(e.nextService) },
            { key: "status", header: "Durum", render: (e) => <Badge tone={equipmentTone[e.status]}>{e.status}</Badge> },
            { key: "act", header: "", render: (e) => (
              <span className="row-actions">
                {e.status === "Çalışıyor"
                  ? <button type="button" className="btn btn-soft btn-sm" onClick={() => setStatus(e, "Bakımda")}>Bakıma al</button>
                  : <button type="button" className="btn btn-soft btn-sm" onClick={() => setStatus(e, "Çalışıyor")}>Kullanıma al</button>}
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModal(e)}>Düzenle</button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setRemoving(e)}>Sil</button>
              </span>
            ) },
          ];
          return (
            <>
              <section className="stats stats-compact">
                <article className="tone-mint count-card semantic"><span className="stat-icon"><Icon name="check" size={22} /></span><p>Çalışıyor</p><strong>{count("Çalışıyor")}</strong></article>
                <article className="tone-amber count-card semantic"><span className="stat-icon"><Icon name="wrench" size={22} /></span><p>Bakımda</p><strong>{count("Bakımda")}</strong></article>
                <article className="tone-coral count-card semantic"><span className="stat-icon"><Icon name="alert" size={22} /></span><p>Arızalı</p><strong>{count("Arızalı")}</strong></article>
              </section>
              <section className="card"><DataTable columns={columns} rows={list} emptyTitle="Ekipman yok" /></section>
            </>
          );
        }}
      </ApiBoundary>
      {modal && <EquipmentFormModal item={modal === "new" ? undefined : modal} onClose={() => setModal(null)} onSaved={res.reload} />}
      {removing && <ConfirmModal title={`${removing.name} silinsin mi?`} text={`Ekipman envanterden kaldırılır.`}
        onConfirm={async () => { await api.deleteEquipment(removing.id); notify("Ekipman silindi", "coral"); res.reload(); }} onClose={() => setRemoving(null)} />}
    </>
  );
}
