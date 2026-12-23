import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Avatar from "../components/Avatar.jsx";
import Badge from "../components/Badge.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Icon from "../components/Icon.jsx";
import { RegistrationFormModal } from "../components/ApiForms.jsx";
import { api } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";
import { toneByIndex } from "../utils/format.js";

const longDay = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "short", weekday: "short" });
const STATUS = { Registered: ["Kayıtlı", "mint"], Waitlisted: ["Bekleme listesinde", "amber"] };

// GET /api/registrations. Yeni kayıt: POST /api/registrations. Kayıt silme: DELETE /api/sessions/{sessionId}/members/{memberId}
// Yalnızca üye-oturum bağı silinir; üye ve oturum kayıtları yerinde kalır.
export default function BookingsPage() {
  const { notify } = useStudio();
  const res = useApiData(() => api.registrations());
  const [modal, setModal] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Tümü");

  return (
    <>
      <PageHeader tone="mint" eyebrow="Günlük işler" title="Ders Kayıtları" text="Hangi üyenin hangi oturuma kayıtlı olduğunu görün; yanlış kaydı kaldırın."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal(true)}><Icon name="plus" size={18} />Yeni kayıt</button>} />
      <section className="card">
        <div className="filters">
          <label className="search"><Icon name="search" size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Üye ara…" /></label>
          <div className="tabs tabs-inline">
            {[["Tümü", "Tümü"], ["Registered", "Kayıtlı"], ["Waitlisted", "Bekleme"]].map(([key, label]) => (
              <button key={key} type="button" className={status === key ? "tab active" : "tab"} onClick={() => setStatus(key)}>
                {label}<span>{key === "Tümü" ? (res.data?.length ?? 0) : (res.data?.filter((r) => r.status === key).length ?? 0)}</span>
              </button>
            ))}
          </div>
        </div>
        <ApiBoundary res={res}>
          {(all) => {
            const rows = all.filter((r) => (status === "Tümü" || r.status === status) && r.member.toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR")))
              .map((r) => ({ ...r, id: `${r.sessionId}-${r.memberId}` }));
            const columns = [
              { key: "m", header: "Üye", render: (r) => <span className="person"><Avatar name={r.member} tone={toneByIndex(r.memberId)} /><a className="name-btn" href={`#members/${r.memberId}`}>{r.member}</a></span> },
              { key: "l", header: "Ders", render: (r) => r.lesson },
              { key: "t", header: "Tarih / saat", render: (r) => `${longDay(r.date)} ${r.time.replace(".", ":")}` },
              { key: "r", header: "Salon", render: (r) => r.room },
              { key: "s", header: "Durum", render: (r) => <Badge tone={STATUS[r.status][1]}>{STATUS[r.status][0]}</Badge> },
              { key: "a", header: "", render: (r) => <button type="button" className="btn btn-danger btn-sm" onClick={() => setRemoving(r)}>Kaydı kaldır</button> },
            ];
            return (
              <>
                <p className="muted list-count">{rows.length} kayıt listeleniyor</p>
                <DataTable columns={columns} rows={rows} emptyTitle="Ders kaydı yok" emptyText="Yeni kayıt ekleyerek üyeleri oturumlara yazdırın." />
              </>
            );
          }}
        </ApiBoundary>
      </section>
      {modal && <RegistrationFormModal onClose={() => setModal(false)} onSaved={res.reload} />}
      {removing && (
        <ConfirmModal title="Ders kaydı kaldırılsın mı?" confirmLabel="Kaydı kaldır"
          text={`${removing.member} · ${removing.lesson} · ${longDay(removing.date)}. Üye ve oturum silinmez; yalnızca bu kayıt kalkar.`}
          onConfirm={async () => { await api.unregister(removing.sessionId, removing.memberId); notify("Ders kaydı kaldırıldı", "coral"); res.reload(); }}
          onClose={() => setRemoving(null)} />
      )}
    </>
  );
}
