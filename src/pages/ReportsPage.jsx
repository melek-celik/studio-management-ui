import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import { BarList, ColumnChart, Donut } from "../components/Charts.jsx";
import Heatmap from "../components/Heatmap.jsx";
import useStudio from "../state/useStudio.js";
import { DAYS_SHORT, percent, toneByIndex } from "../utils/format.js";

export default function ReportsPage() {
  const { sessions, members, payments, rooms, lessonTypes, bookings, plans } = useStudio();

  const totalBooked = sessions.reduce((n, s) => n + s.booked, 0);
  const totalCap = sessions.reduce((n, s) => n + s.capacity, 0);
  const paidCount = payments.filter((p) => p.status === "Ödendi").length;
  const openCount = payments.length - paidCount;
  const active = members.filter((m) => m.status === "Aktif").length;

  const perDay = DAYS_SHORT.map((d, i) => ({ label: d, value: sessions.filter((s) => s.day === i).length, tone: toneByIndex(i) }));
  const perLesson = lessonTypes.map((l) => ({
    label: l.name, tone: l.tone,
    value: bookings.filter((b) => b.lesson === l.name && b.status !== "İptal").length,
  }));
  const perRoom = rooms.map((r, i) => {
    const list = sessions.filter((s) => s.roomId === r.id);
    const p = percent(list.reduce((n, s) => n + s.booked, 0), list.reduce((n, s) => n + s.capacity, 0));
    return { label: r.name, value: p, display: `%${p}`, tone: toneByIndex(i) };
  });
  const perPlan = plans.map((p, i) => ({ label: p.name, value: members.filter((m) => m.planId === p.id).length, tone: ["accent", "mint", "coral"][i] }));

  return (
    <>
      <PageHeader tone="coral" eyebrow="Analiz" title="Raporlar" text="Doluluk, gelir ve üyelik dağılımını tek bakışta görün." />

      <section className="stats">
        <StatCard label="Haftalık oturum" value={sessions.length} icon="calendar" tone="sky" />
        <StatCard label="Ortalama doluluk (%)" value={percent(totalBooked, totalCap)} icon="trend" tone="mint" />
        <StatCard label="Aktif üye" value={active} icon="users" tone="coral" />
        <StatCard label="Ders kaydı" value={bookings.length} icon="check" tone="accent" />
      </section>

      <section className="card">
        <div className="card-head"><div><p className="kicker">Yeni</p><h2>Yoğunluk haritası</h2></div></div>
        <p className="muted heat-note">Hangi gün ve saatte salonlar ne kadar dolu? Yeşil ne kadar koyuysa o saat o kadar doludur.</p>
        <Heatmap sessions={sessions} />
      </section>

      <div className="report-grid">
        <section className="card"><div className="card-head"><h2>Günlere göre oturum</h2></div><ColumnChart items={perDay} /></section>
        <section className="card"><div className="card-head"><h2>Üyelik durumu</h2></div>
          <Donut items={[{ label: "Aktif", value: active, tone: "mint" }, { label: "Donduruldu", value: members.length - active, tone: "sky" }]} center={members.length} caption="üye" />
        </section>
        <section className="card"><div className="card-head"><h2>Ders türüne göre kayıt</h2></div><BarList items={perLesson} /></section>
        <section className="card"><div className="card-head"><h2>Salon doluluğu</h2></div><BarList items={perRoom} max={100} /></section>
        <section className="card"><div className="card-head"><h2>Aidat durumu</h2></div>
          <Donut items={[{ label: "Ödendi", value: paidCount, tone: "mint" }, { label: "Bekleyen / geciken", value: openCount, tone: "amber" }]} center={`%${percent(paidCount, payments.length)}`} caption="ödendi" />
        </section>
        <section className="card"><div className="card-head"><h2>Üyelik türüne göre üye</h2></div><BarList items={perPlan} /></section>
      </div>
    </>
  );
}
