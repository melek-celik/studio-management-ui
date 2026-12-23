import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import DataTable from "../components/DataTable.jsx";
import Avatar from "../components/Avatar.jsx";
import Badge from "../components/Badge.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import { api, errorLines } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";
import { toneByIndex } from "../utils/format.js";

const thisMonth = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" }).slice(0, 7); // yyyy-MM
const money = (n) => n.toLocaleString("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });

// Her üye için GET /api/members/{id}/dues/{period}. "Ödendi" kutusu PUT ile durumu kaydeder.
export default function PaymentsPage() {
  const { notify } = useStudio();
  const [period, setPeriod] = useState(thisMonth());
  const [busyId, setBusyId] = useState(null);
  const [patch, setPatch] = useState({}); // PUT yanıtıyla güncellenen satırlar (listeyi yeniden yüklemeden)
  const res = useApiData(async () => {
    const members = await api.members();
    const dues = await Promise.all(members.map((m) => api.due(m.id, period)));
    return members.map((m, i) => ({ ...dues[i], id: m.id, name: m.name }));
  }, [period]);

  const changePeriod = (value) => { setPatch({}); setPeriod(value); };

  const setPaid = async (row, isPaid) => {
    setBusyId(row.id);
    try {
      const updated = await api.updateDue(row.id, period, { amount: row.amount, isPaid });
      setPatch((p) => ({ ...p, [row.id]: updated }));
      notify(isPaid ? `${row.name}: ödendi olarak işaretlendi` : `${row.name}: ödeme geri alındı`, isPaid ? "mint" : "amber");
    } catch (err) {
      notify(errorLines(err)[0], "coral");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <PageHeader tone="amber" eyebrow="Günlük işler" title="Aidatlar" text="Seçtiğiniz dönem için üyelerin aidat durumunu görün ve ödemeleri işaretleyin."
        actions={<label className="field field-inline"><span>Dönem</span><input type="month" value={period} onChange={(e) => e.target.value && changePeriod(e.target.value)} /></label>} />
      <ApiBoundary res={res}>
        {(loaded) => {
          const rows = loaded.map((r) => ({ ...r, ...patch[r.id] }));
          const paid = rows.filter((r) => r.isPaid);
          const columns = [
            { key: "name", header: "Üye", render: (r) => <span className="person"><Avatar name={r.name} tone={toneByIndex(rows.indexOf(r))} /><strong>{r.name}</strong></span> },
            { key: "amount", header: "Tutar", render: (r) => money(r.amount) },
            { key: "rec", header: "Kayıt", render: (r) => (r.isRecorded ? <Badge tone="sky">Kayıtlı</Badge> : <Badge tone="amber">Öneri</Badge>) },
            { key: "state", header: "Durum", render: (r) => (r.isPaid ? <Badge tone="mint">Ödendi</Badge> : <Badge tone="amber">Bekliyor</Badge>) },
            { key: "paid", header: "Ödendi", render: (r) => (
              <label className="check check-solo">
                <input type="checkbox" checked={r.isPaid} disabled={busyId === r.id} onChange={(e) => setPaid(r, e.target.checked)} aria-label={`${r.name} ödendi`} />
              </label>
            ) },
          ];
          return (
            <>
              <section className="stats stats-compact">
                <StatCard label="Ödenen" value={paid.length} icon="check" tone="mint" semantic hint="Üye" />
                <StatCard label="Bekleyen" value={rows.length - paid.length} icon="clock" tone="amber" semantic hint="Üye" />
                <StatCard label="Tahsil edilen (TRY)" value={paid.reduce((n, r) => n + r.amount, 0)} icon="wallet" tone="accent" />
              </section>
              <section className="card"><DataTable columns={columns} rows={rows} emptyTitle="Üye bulunamadı" /></section>
            </>
          );
        }}
      </ApiBoundary>
    </>
  );
}
