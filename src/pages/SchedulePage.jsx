import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Icon from "../components/Icon.jsx";
import { SessionFormModal } from "../components/ApiForms.jsx";
import { api } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";

const longDay = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "short" });

// Liste GET /api/sessions?date=...&roomId=... ile gelir. Silme: DELETE /api/sessions/{id}. Filtre değişince istek yeniden atılır.
export default function SchedulePage() {
  const { notify } = useStudio();
  const [removing, setRemoving] = useState(null);
  const [date, setDate] = useState("");
  const [roomId, setRoomId] = useState("");
  const [modal, setModal] = useState(null); // "new" | oturum nesnesi
  const rooms = useApiData(() => api.rooms());
  const res = useApiData(() => api.sessions({ date, roomId }), [date, roomId]);

  const columns = [
    { key: "date", header: "Tarih", render: (s) => longDay(s.date) },
    { key: "time", header: "Saat", render: (s) => <span className="time-cell">{s.time.replace(".", ":")}</span> },
    { key: "lesson", header: "Ders" },
    { key: "room", header: "Salon" },
    { key: "trainer", header: "Eğitmen" },
    { key: "act", header: "", render: (s) => (
      <span className="row-actions">
        <button type="button" className="btn btn-soft btn-sm" onClick={() => setModal(s)}>Düzenle</button>
        <button type="button" className="btn btn-danger btn-sm" onClick={() => setRemoving(s)}>Sil</button>
      </span>
    ) },
  ];

  return (
    <>
      <PageHeader tone="sky" eyebrow="Günlük işler" title="Ders Programı" text="Oturumları tarihe ve salona göre süzün, yeni oturum ekleyin veya düzenleyin."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal("new")}><Icon name="plus" size={18} />Yeni oturum</button>} />

      <section className="card">
        <div className="filters">
          <label className="field field-inline"><span>Tarih</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="field field-inline"><span>Salon</span>
            <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
              <option value="">Tüm salonlar</option>
              {(rooms.data ?? []).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          {(date || roomId) && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setDate(""); setRoomId(""); }}>Filtreyi temizle</button>}
        </div>
        <ApiBoundary res={res}>
          {(sessions) => (
            <>
              <p className="muted list-count">{sessions.length} oturum listeleniyor</p>
              <DataTable columns={columns} rows={sessions} emptyTitle="Oturum bulunamadı" emptyText="Filtreyi değiştirmeyi ya da yeni oturum eklemeyi deneyin." />
            </>
          )}
        </ApiBoundary>
      </section>

      {modal === "new" && <SessionFormModal onClose={() => setModal(null)} onSaved={res.reload} />}
      {modal && modal !== "new" && <SessionFormModal session={modal} onClose={() => setModal(null)} onSaved={res.reload} />}
      {removing && (
        <ConfirmModal title="Oturum silinsin mi?" text={`${longDay(removing.date)} ${removing.time.replace(".", ":")} · ${removing.lesson} · ${removing.room}. Bu işlem geri alınamaz (DELETE /api/sessions/{id}).`}
          onConfirm={async () => { await api.deleteSession(removing.id); notify("Oturum silindi", "coral"); res.reload(); }}
          onClose={() => setRemoving(null)} />
      )}
    </>
  );
}
