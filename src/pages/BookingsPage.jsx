import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Avatar from "../components/Avatar.jsx";
import Icon from "../components/Icon.jsx";
import { BookingModal } from "../components/Forms.jsx";
import useStudio from "../state/useStudio.js";
import { DAYS_SHORT, statusTone, toneByIndex } from "../utils/format.js";

const STATUSES = ["Onaylı", "Katıldı", "Beklemede", "İptal"];

export default function BookingsPage() {
  const { bookings, setBookingStatus, members } = useStudio();
  const [status, setStatus] = useState("Tümü");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(12);
  const [modal, setModal] = useState(false);

  const rows = bookings.filter(
    (b) => (status === "Tümü" || b.status === status) && b.memberName.toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR")),
  );

  const columns = [
    { key: "m", header: "Üye", render: (b) => (
      <span className="person"><Avatar name={b.memberName} tone={toneByIndex(members.findIndex((m) => m.id === b.memberId))} /><strong>{b.memberName}</strong></span>
    ) },
    { key: "l", header: "Ders", render: (b) => <span className={`lesson-tag tone-${b.lessonTone}`}><i className="dot" />{b.lesson}</span> },
    { key: "t", header: "Gün / saat", render: (b) => `${DAYS_SHORT[b.day]} ${b.time}` },
    { key: "r", header: "Salon", render: (b) => b.room },
    { key: "s", header: "Durum", render: (b) => (
      <select className={`status-select tone-${statusTone[b.status]}`} value={b.status} onChange={(e) => setBookingStatus(b.id, e.target.value)} aria-label="Durum">
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
    ) },
  ];

  return (
    <>
      <PageHeader tone="mint" eyebrow="Günlük işler" title="Ders Kayıtları" text="Hangi üyenin hangi derse kayıtlı olduğunu görün, durumu anında değiştirin."
        actions={<button type="button" className="btn btn-primary" onClick={() => setModal(true)}><Icon name="plus" size={18} />Yeni kayıt</button>} />

      <section className="card">
        <div className="filters">
          <label className="search"><Icon name="search" size={18} /><input value={query} onChange={(e) => { setQuery(e.target.value); setLimit(12); }} placeholder="Üye ara…" /></label>
          <div className="tabs tabs-inline">
            {["Tümü", ...STATUSES].map((s) => (
              <button key={s} type="button" className={status === s ? "tab active" : "tab"} onClick={() => { setStatus(s); setLimit(12); }}>
                {s}<span>{s === "Tümü" ? bookings.length : bookings.filter((b) => b.status === s).length}</span>
              </button>
            ))}
          </div>
        </div>
        <DataTable columns={columns} rows={rows.slice(0, limit)} emptyTitle="Kayıt bulunamadı" />
        {rows.length > limit && (
          <div className="more"><button type="button" className="btn btn-ghost" onClick={() => setLimit(limit + 12)}>Daha fazla göster ({rows.length - limit})</button></div>
        )}
      </section>

      {modal && <BookingModal onClose={() => setModal(false)} />}
    </>
  );
}
