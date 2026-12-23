import { useState } from "react";
import Modal, { Field } from "./Modal.jsx";
import useStudio from "../state/useStudio.js";
import { checkInt, checkLabel, checkText, filterInput, firstError } from "../utils/validate.js";
import { DAYS_SHORT } from "../utils/format.js";

// Ortak kalıp: form gönderilince onSubmit hata metni döndürürse gösterilir, yoksa pencere kapanır.
function FormModal({ title, subtitle, submitLabel, onSubmit, onClose, children }) {
  const [error, setError] = useState("");
  const handle = (e) => {
    e.preventDefault();
    const err = onSubmit(Object.fromEntries(new FormData(e.currentTarget)));
    if (err) setError(err);
    else onClose();
  };
  return (
    <Modal title={title} subtitle={subtitle} onClose={onClose}>
      <form className="form" onSubmit={handle} noValidate>
        {children}
        {error && <p className="form-error">{error}</p>}
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Vazgeç</button>
          <button type="submit" className="btn btn-primary">{submitLabel}</button>
        </div>
      </form>
    </Modal>
  );
}

export function BookingModal({ onClose }) {
  const { sessions, members, bookings, waitlist, addBooking, joinWaitlist } = useStudio();
  const [sessionId, setSessionId] = useState(sessions[0]?.id ?? "");
  const session = sessions.find((s) => s.id === sessionId);
  const isFull = session ? session.booked >= session.capacity : false;
  // zaten kayıtlı veya sırada olan üyeler listeden çıkarılır
  const eligible = members.filter((m) => m.status === "Aktif"
    && !bookings.some((b) => b.sessionId === sessionId && b.memberId === m.id && b.status !== "İptal")
    && !waitlist.some((w) => w.sessionId === sessionId && w.memberId === m.id));
  return (
    <FormModal title="Yeni ders kaydı" subtitle="Bir üyeyi seçtiğiniz oturuma kaydedin." submitLabel={isFull ? "Bekleme listesine ekle" : "Kaydı oluştur"} onClose={onClose}
      onSubmit={(d) => (isFull ? joinWaitlist(d) : addBooking(d))}>
      <Field label="Oturum">
        <select name="sessionId" value={sessionId} onChange={(e) => setSessionId(e.target.value)}>
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>{DAYS_SHORT[s.day]} {s.time} · {s.lesson} · {s.room} ({s.booked}/{s.capacity}{s.booked >= s.capacity ? " · DOLU" : ""})</option>
          ))}
        </select>
      </Field>
      {isFull && <p className="form-note">Bu oturum dolu. Üye bekleme listesine eklenir, yer açılınca otomatik olarak derse alınır.</p>}
      <Field label="Üye">
        <select name="memberId" key={sessionId}>{eligible.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
      </Field>
    </FormModal>
  );
}

export function WaitlistModal({ onClose }) {
  const { sessions, members, bookings, waitlist, joinWaitlist } = useStudio();
  const fullSessions = sessions.filter((s) => s.booked >= s.capacity);
  const [sessionId, setSessionId] = useState(fullSessions[0]?.id ?? "");
  const eligible = members.filter((m) => m.status === "Aktif"
    && !bookings.some((b) => b.sessionId === sessionId && b.memberId === m.id && b.status !== "İptal")
    && !waitlist.some((w) => w.sessionId === sessionId && w.memberId === m.id));
  return (
    <FormModal title="Bekleme listesine ekle" subtitle="Yalnızca dolu oturumlar listelenir." submitLabel="Listeye ekle" onClose={onClose}
      onSubmit={(d) => (fullSessions.length === 0 ? "Şu an dolu oturum yok." : joinWaitlist(d))}>
      <Field label="Dolu oturum">
        <select name="sessionId" value={sessionId} onChange={(e) => setSessionId(e.target.value)}>
          {fullSessions.map((s) => <option key={s.id} value={s.id}>{DAYS_SHORT[s.day]} {s.time} · {s.lesson} · {s.room}</option>)}
        </select>
      </Field>
      <Field label="Üye">
        <select name="memberId" key={sessionId}>{eligible.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
      </Field>
    </FormModal>
  );
}

export function EquipmentModal({ onClose }) {
  const { addEquipment, rooms } = useStudio();
  // Ad: harf/rakam; adet: yalnızca tam sayı (1-9999). Hata metni forma yazılır.
  const submit = (d) => firstError(checkLabel(d.name, "Ekipman adı"), checkInt(d.qty, "Adet", 1, 9999)) || addEquipment(d);
  return (
    <FormModal title="Yeni ekipman" subtitle="Envantere yeni bir alet ekleyin." submitLabel="Ekipmanı ekle" onClose={onClose} onSubmit={submit}>
      <Field label="Ekipman adı"><input name="name" onInput={filterInput("label")} maxLength={100} placeholder="Örn. Pilates topu" autoComplete="off" /></Field>
      <div className="form-row">
        <Field label="Salon"><select name="roomId">{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>
        <Field label="Adet"><input name="qty" inputMode="numeric" onInput={filterInput("int")} defaultValue="1" autoComplete="off" /></Field>
      </div>
    </FormModal>
  );
}

export function AnnouncementModal({ onClose }) {
  const { addAnnouncement } = useStudio();
  const submit = (d) => firstError(checkText(d.title, "Başlık", 80), checkText(d.text, "Metin", 240)) || addAnnouncement(d);
  return (
    <FormModal title="Yeni duyuru" subtitle="Duyuru panoda en üstte görünür." submitLabel="Yayınla" onClose={onClose} onSubmit={submit}>
      <Field label="Başlık"><input name="title" maxLength={80} placeholder="Örn. Hafta sonu programı" /></Field>
      <Field label="Tür"><select name="tag"><option>Bilgi</option><option>Kampanya</option><option>Tatil</option></select></Field>
      <Field label="Metin"><input name="text" maxLength={240} placeholder="Üyelere iletilecek kısa mesaj" /></Field>
    </FormModal>
  );
}
