import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import Icon from "../components/Icon.jsx";
import Heatmap from "../components/Heatmap.jsx";
import { BarList, ColumnChart, Donut } from "../components/Charts.jsx";
import { api } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import { DAYS_SHORT, percent, toneByIndex } from "../utils/format.js";
import { toSlot } from "../utils/occupancy.js";

const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
const day = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
const TITLES = { weekly: "Haftalık", monthly: "Aylık" };

// Tahsilat toplamları API'de veritabanı sorgusuyla hesaplanır: GET /api/reports/collections?type=weekly|monthly&date=...
// Tahsilat = ödenmiş aidatlar (ödeme tarihi aralıkta). Bekleyen = aralık sonuna kadar ödenmemiş aidatlar; tahsilata eklenmez.
// Doluluk grafikleri GET /api/reports/occupancy, üye sayısı GET /api/members, aidat durumu GET /api/dues/{dönem} ile gelir.
export default function ReportsPage() {
  const [date, setDate] = useState(today());
  const res = useApiData(() => Promise.all([
    api.collections("weekly", date), api.collections("monthly", date),
    api.occupancy(), api.members(), api.dues(date.slice(0, 7)), api.lessonTypes(),
  ]), [date]);

  // Excel'in açabildiği CSV (UTF-8 BOM, noktalı virgül ayracı)
  const exportCsv = (reports) => {
    const lines = [["Rapor", "Başlangıç", "Bitiş", "Tahsilat (TRY)", "Ödenen adet", "Bekleyen (TRY)", "Bekleyen adet"],
      ...reports.map((r) => [TITLES[r.type], r.from, r.to, r.collected, r.paidCount, r.pending, r.pendingCount])];
    const blob = new Blob(["\uFEFF" + lines.map((l) => l.join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `tahsilat-raporu-${date}.csv` });
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <PageHeader tone="coral" eyebrow="Analiz" title="Raporlar" text="Doluluk, tahsilat ve aidat durumunu tek bakışta görün."
        actions={<label className="field field-inline"><span>Tarih</span><input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></label>} />
      <ApiBoundary res={res}>
        {([weekly, monthly, occupancy, members, dues, lessonTypes]) => {
          const slots = occupancy.map(toSlot);
          const totalBooked = slots.reduce((n, s) => n + s.booked, 0);
          const totalCap = slots.reduce((n, s) => n + s.capacity, 0);
          const recorded = dues.filter((d) => d.isRecorded);
          const paidCount = recorded.filter((d) => d.isPaid).length;
          const perDay = DAYS_SHORT.map((d, i) => ({ label: d, value: slots.filter((s) => s.day === i).length, tone: toneByIndex(i) }));
          const perLesson = lessonTypes.map((l, i) => ({ label: l.name, tone: toneByIndex(i), value: occupancy.filter((o) => o.lessonTypeId === l.id).reduce((n, o) => n + o.registered, 0) }));
          const rooms = [...new Set(occupancy.map((o) => o.room))];
          const perRoom = rooms.map((r, i) => {
            const list = occupancy.filter((o) => o.room === r);
            const p = percent(list.reduce((n, o) => n + o.registered, 0), list.reduce((n, o) => n + o.capacity, 0));
            return { label: r, value: p, display: `%${p}`, tone: toneByIndex(i) };
          });
          const collections = [weekly, monthly];
          return (
            <>
              <section className="stats">
                <StatCard label="Toplam oturum" value={slots.length} icon="calendar" tone="sky" />
                <StatCard label="Ortalama doluluk (%)" value={percent(totalBooked, totalCap)} icon="trend" tone="mint" />
                <StatCard label="Üye" value={members.length} icon="users" tone="coral" />
                <StatCard label="Ders kaydı" value={totalBooked} icon="check" tone="accent" />
              </section>

              <section className="card">
                <div className="card-head"><h2>Yoğunluk haritası</h2></div>
                <p className="muted heat-note">Hangi gün ve saatte salonlar ne kadar dolu? Yeşil ne kadar koyuysa o saat o kadar doludur.</p>
                <div className="heat-scroll"><Heatmap sessions={slots} /></div>
              </section>

              <div className="report-grid">
                <section className="card"><div className="card-head"><h2>Günlere göre oturum</h2></div><ColumnChart items={perDay} /></section>
                <section className="card"><div className="card-head"><h2>Aidat durumu ({date.slice(0, 7)})</h2></div>
                  <Donut items={[{ label: "Ödendi", value: paidCount, tone: "mint" }, { label: "Bekleyen", value: recorded.length - paidCount, tone: "amber" }]}
                    center={`%${percent(paidCount, recorded.length)}`} caption="ödendi" />
                </section>
                <section className="card"><div className="card-head"><h2>Ders türüne göre kayıt</h2></div><BarList items={perLesson} /></section>
                <section className="card"><div className="card-head"><h2>Salon doluluğu</h2></div><BarList items={perRoom} max={100} /></section>
              </div>
              <h2 className="section-title">Tahsilat</h2>
              <div className="report-grid">
                {collections.map((r) => (
                  <section className="card" key={r.type}>
                    <div className="card-head"><div><p className="kicker">{day(r.from)} – {day(r.to)}</p><h2>{TITLES[r.type]} tahsilat</h2></div></div>
                    <section className="stats stats-compact">
                      <StatCard label="Tahsil edilen (TRY)" value={r.collected} icon="wallet" tone="mint" semantic hint={`${r.paidCount} ödenmiş aidat`} />
                      <StatCard label="Bekleyen (TRY)" value={r.pending} icon="clock" tone="amber" semantic hint={`${r.pendingCount} bekleyen aidat`} />
                    </section>
                  </section>
                ))}
              </div>
              <div className="form-actions"><button type="button" className="btn btn-soft" onClick={() => exportCsv(collections)}><Icon name="arrow" size={16} />Excel için CSV indir</button></div>

            </>
          );
        }}
      </ApiBoundary>
    </>
  );
}
