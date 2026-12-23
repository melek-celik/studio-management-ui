import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import DataTable from "../components/DataTable.jsx";
import Avatar from "../components/Avatar.jsx";
import Badge from "../components/Badge.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import { DueFormModal } from "../components/ApiForms.jsx";
import { api, errorLines } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";
import { toneByIndex } from "../utils/format.js";

const thisMonth = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" }).slice(0, 7); // yyyy-MM
const money = (n) => n.toLocaleString("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
const day = (iso) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) : "—");

// Liste tek istekle gelir: GET /api/dues/{period}. Ödendi kutusu PUT, "Sil" DELETE /api/members/{id}/dues/{period} çağırır.
export default function PaymentsPage() {
  const { notify } = useStudio();
  const [period, setPeriod] = useState(thisMonth());
  const [busy, setBusy] = useState(null);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const res = useApiData(() => api.dues(period), [period]);

  const setPaid = async (row, isPaid) => {
    setBusy(row.memberId);
    try {
      await api.updateDue(row.memberId, period, { amount: row.amount, isPaid });
      notify(isPaid ? `${row.member}: ödendi olarak işaretlendi` : `${row.member}: ödeme geri alındı`, isPaid ? "mint" : "amber");
      res.reload();
    } catch (err) {
      notify(errorLines(err)[0], "coral");
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <PageHeader tone="amber" eyebrow="Günlük işler" title="Aidatlar" text="Dönemi seçin; aidat ekleyin, ödendi/bekliyor durumunu değiştirin, hatalı kaydı silin."
        actions={<label className="field field-inline"><span>Dönem</span><input type="month" value={period} onChange={(e) => e.target.value && setPeriod(e.target.value)} /></label>} />
      <ApiBoundary res={res}>
        {(list) => {
          const rows = list.map((r) => ({ ...r, id: r.memberId }));
          const recorded = rows.filter((r) => r.isRecorded);
          const paid = recorded.filter((r) => r.isPaid);
          const pending = recorded.filter((r) => !r.isPaid);
          const columns = [
            { key: "name", header: "Üye", render: (r) => <span className="person"><Avatar name={r.member} tone={toneByIndex(r.memberId)} /><a className="name-btn" href={`#members/${r.memberId}`}>{r.member}</a></span> },
            { key: "amount", header: "Tutar", render: (r) => money(r.amount) },
            { key: "due", header: "Son ödeme", render: (r) => day(r.dueDate) },
            { key: "state", header: "Durum", render: (r) => !r.isRecorded ? <Badge tone="sky">Kayıt yok</Badge> : r.isPaid ? <Badge tone="mint">Ödendi · {day(r.paidAt)}</Badge> : <Badge tone="amber">Bekliyor</Badge> },
            { key: "paid", header: "Ödendi", render: (r) => (
              <label className="check check-solo">
                <input type="checkbox" checked={r.isPaid} disabled={busy === r.memberId} onChange={(e) => setPaid(r, e.target.checked)} aria-label={`${r.member} ödendi`} />
              </label>
            ) },
            { key: "act", header: "", render: (r) => (
              <span className="row-actions">
                <button type="button" className="btn btn-soft btn-sm" onClick={() => setEditing(r)}>{r.isRecorded ? "Düzenle" : "Aidat ekle"}</button>
                {r.isRecorded && <button type="button" className="btn btn-danger btn-sm" onClick={() => setRemoving(r)}>Sil</button>}
              </span>
            ) },
          ];
          return (
            <>
              <section className="stats stats-compact">
                <StatCard label="Ödenen aidat" value={paid.length} icon="check" tone="mint" semantic hint="Kayıt" />
                <StatCard label="Bekleyen aidat" value={pending.length} icon="clock" tone="amber" semantic hint="Kayıt" />
                <StatCard label="Tahsil edilen (TRY)" value={paid.reduce((n, r) => n + r.amount, 0)} icon="wallet" tone="accent" />
                <StatCard label="Bekleyen tutar (TRY)" value={pending.reduce((n, r) => n + r.amount, 0)} icon="clock" tone="coral" />
              </section>
              <section className="card"><DataTable columns={columns} rows={rows} emptyTitle="Üye bulunamadı" /></section>
            </>
          );
        }}
      </ApiBoundary>
      {editing && <DueFormModal row={editing} period={period} onClose={() => setEditing(null)} onSaved={res.reload} />}
      {removing && (
        <ConfirmModal title="Aidat kaydı silinsin mi?" text={`${removing.member} · ${period}. Yalnızca bu aidat kaydı silinir.`}
          onConfirm={async () => { await api.deleteDue(removing.memberId, period); notify("Aidat kaydı silindi", "coral"); res.reload(); }}
          onClose={() => setRemoving(null)} />
      )}
    </>
  );
}
