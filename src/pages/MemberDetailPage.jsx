import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import DataTable from "../components/DataTable.jsx";
import Badge from "../components/Badge.jsx";
import ApiBoundary from "../components/ApiBoundary.jsx";
import { api } from "../api.js";
import useApiData from "../hooks/useApiData.js";

const day = (iso) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" }) : "—");
const money = (n) => n.toLocaleString("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
const STATUS = { Registered: ["Kayıtlı", "mint"], Waitlisted: ["Bekleme listesinde", "amber"] };

// Üye detayı. memberId, adres çubuğundaki #members/{id} değerinden gelir (App.jsx -> useHashRoute).
// Üç istek atılır: üye, tüm ders kayıtları (bu üyeye göre süzülür) ve üyenin aidatları.
export default function MemberDetailPage({ memberId }) {
  const res = useApiData(() => Promise.all([api.member(memberId), api.registrations(), api.memberDues(memberId), api.monthlyFee(memberId)]), [memberId]);

  return (
    <ApiBoundary res={res}>
      {([member, allRegistrations, dues, fee]) => {
        const registrations = allRegistrations.filter((r) => r.memberId === memberId);
        const pending = dues.filter((d) => !d.isPaid);
        const regColumns = [
          { key: "lesson", header: "Ders", render: (r) => <strong>{r.lesson}</strong> },
          { key: "when", header: "Tarih / saat", render: (r) => `${day(r.date)} ${r.time.replace(".", ":")}` },
          { key: "room", header: "Salon" },
          { key: "status", header: "Durum", render: (r) => <Badge tone={STATUS[r.status][1]}>{STATUS[r.status][0]}</Badge> },
        ];
        const dueColumns = [
          { key: "period", header: "Dönem", render: (d) => <strong>{d.period}</strong> },
          { key: "amount", header: "Tutar", render: (d) => money(d.amount) },
          { key: "due", header: "Son ödeme", render: (d) => day(d.dueDate) },
          { key: "state", header: "Durum", render: (d) => (d.isPaid ? <Badge tone="mint">Ödendi · {day(d.paidAt)}</Badge> : <Badge tone="amber">Bekliyor</Badge>) },
        ];
        return (
          <>
            <PageHeader tone="coral" eyebrow="Üye detayı" title={member.name} text={`Üye No ${member.id}`}
              actions={<a className="btn btn-soft" href="#members">← Üyelere dön</a>} />
            <section className="stats stats-compact">
              <StatCard label="Ders kaydı" value={registrations.length} icon="check" tone="mint" />
              <StatCard label="Aylık aidat (TRY)" value={fee.monthlyFee} icon="wallet" tone="accent" />
              <StatCard label="Bekleyen aidat" value={pending.length} icon="clock" tone="amber" semantic />
            </section>
            <div className="report-grid">
              <section className="card"><div className="card-head"><h2>Ders kayıtları</h2></div>
                <DataTable columns={regColumns} rows={registrations.map((r) => ({ ...r, id: r.sessionId }))} emptyTitle="Ders kaydı yok" emptyText="Ders Kayıtları sayfasından ekleyebilirsiniz." /></section>
              <section className="card"><div className="card-head"><h2>Aidat geçmişi</h2></div>
                <DataTable columns={dueColumns} rows={dues.map((d) => ({ ...d, id: d.period }))} emptyTitle="Aidat kaydı yok" /></section>
            </div>
          </>
        );
      }}
    </ApiBoundary>
  );
}
