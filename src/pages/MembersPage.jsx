import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import DataTable from "../components/DataTable.jsx";
import Avatar from "../components/Avatar.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Icon from "../components/Icon.jsx";
import { MemberCreateModal, MemberDetailModal } from "../components/ApiForms.jsx";
import { api } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";
import { toneByIndex } from "../utils/format.js";

// Liste GET /api/members yanıtından gelir. Yeni üye POST, düzenleme PUT, silme DELETE ile yapılır.
export default function MembersPage() {
  const { notify } = useStudio();
  const res = useApiData(() => api.members());
  const [removing, setRemoving] = useState(null);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null); // "new" | üye nesnesi

  return (
    <>
      <PageHeader tone="coral" eyebrow="Günlük işler" title="Üyeler" text="Üyeleri arayın, derslerini, aylık aidatlarını ve bilgilerini yönetin."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal("new")}><Icon name="userPlus" size={18} />Yeni üye</button>} />

      <ApiBoundary res={res}>
        {(members) => {
          const rows = members.filter((m) => m.name.toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR")));
          const columns = [
            { key: "id", header: "No", render: (m) => <span className="muted">#{m.id}</span> },
            { key: "name", header: "Üye", render: (m) => (
              <span className="person"><Avatar name={m.name} tone={toneByIndex(members.indexOf(m))} /><span><a className="name-btn" href={`#members/${m.id}`}>{m.name}</a></span></span>
            ) },
            { key: "act", header: "", render: (m) => (
              <span className="row-actions">
                <a className="btn btn-ghost btn-sm" href={`#members/${m.id}`}>Detay</a>
                <button type="button" className="btn btn-soft btn-sm" onClick={() => setModal(m)}>Düzenle</button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setRemoving(m)}>Sil</button>
              </span>
            ) },
          ];
          return (
            <>
              <section className="stats stats-compact">
                <StatCard label="Toplam üye" value={members.length} icon="users" tone="coral" />
                <StatCard label="Arama sonucu" value={rows.length} icon="search" tone="sky" />
              </section>
              <section className="card">
                <div className="filters">
                  <label className="search"><Icon name="search" size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Üye ara…" /></label>
                </div>
                <DataTable columns={columns} rows={rows} emptyTitle="Üye bulunamadı" emptyText="Aramayı değiştirmeyi deneyin." />
              </section>
            </>
          );
        }}
      </ApiBoundary>

      {modal === "new" && <MemberCreateModal onClose={() => setModal(null)} onSaved={res.reload} />}
      {modal && modal !== "new" && <MemberDetailModal member={modal} onClose={() => setModal(null)} onSaved={res.reload} onDelete={(m) => { setModal(null); setRemoving(m); }} />}
      {removing && (
        <ConfirmModal title={`${removing.name} silinsin mi?`} text="Üyenin ders kayıtları ve aidat kayıtları da silinir. Bu işlem geri alınamaz."
          onConfirm={async () => { await api.deleteMember(removing.id); notify(`${removing.name} silindi`, "coral"); res.reload(); }}
          onClose={() => setRemoving(null)} />
      )}
    </>
  );
}
