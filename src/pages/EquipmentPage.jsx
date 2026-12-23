import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Icon from "../components/Icon.jsx";
import { EquipmentModal } from "../components/Forms.jsx";
import useStudio from "../state/useStudio.js";
import { equipmentTone, shortDate } from "../utils/format.js";

export default function EquipmentPage() {
  const { equipment, setEquipmentStatus, removeEquipment } = useStudio();
  const [removing, setRemoving] = useState(null);
  const [modal, setModal] = useState(false);
  const count = (s) => equipment.filter((e) => e.status === s).length;

  const columns = [
    { key: "name", header: "Ekipman", render: (e) => <strong>{e.name}</strong> },
    { key: "room", header: "Salon", render: (e) => e.room },
    { key: "qty", header: "Adet", render: (e) => e.qty },
    { key: "last", header: "Son bakım", render: (e) => shortDate(e.lastService) },
    { key: "next", header: "Sonraki bakım", render: (e) => shortDate(e.nextService) },
    { key: "status", header: "Durum", render: (e) => <Badge tone={equipmentTone[e.status]}>{e.status}</Badge> },
    { key: "act", header: "", render: (e) => (
      <span className="row-actions">
        {e.status === "Çalışıyor"
          ? <button type="button" className="btn btn-soft btn-sm" onClick={() => setEquipmentStatus(e.id, "Bakımda")}>Bakıma al</button>
          : <button type="button" className="btn btn-soft btn-sm" onClick={() => setEquipmentStatus(e.id, "Çalışıyor")}>Kullanıma al</button>}
        <button type="button" className="btn btn-danger btn-sm" onClick={() => setRemoving(e)}>Sil</button>
      </span>
    ) },
  ];

  return (
    <>
      <PageHeader tone="mint" eyebrow="Operasyon" title="Ekipman" text="Salonlardaki aletleri, bakım tarihlerini ve çalışma durumlarını takip edin."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal(true)}><Icon name="plus" size={18} />Yeni ekipman</button>} />

      <section className="stats stats-compact">
        <article className="tone-mint count-card semantic"><span className="stat-icon"><Icon name="check" size={22} /></span><p>Çalışıyor</p><strong>{count("Çalışıyor")}</strong></article>
        <article className="tone-amber count-card semantic"><span className="stat-icon"><Icon name="wrench" size={22} /></span><p>Bakımda</p><strong>{count("Bakımda")}</strong></article>
        <article className="tone-coral count-card semantic"><span className="stat-icon"><Icon name="alert" size={22} /></span><p>Arızalı</p><strong>{count("Arızalı")}</strong></article>
      </section>

      <section className="card">
        <DataTable columns={columns} rows={equipment} emptyTitle="Ekipman yok" />
      </section>
      {modal && <EquipmentModal onClose={() => setModal(false)} />}
      {removing && <ConfirmModal title={`${removing.name} silinsin mi?`} text="Ekipman envanterden kaldırılır." onConfirm={() => removeEquipment(removing.id)} onClose={() => setRemoving(null)} />}
    </>
  );
}
