import { useState } from "react";
import Modal, { Field } from "./Modal.jsx";
import ApiBoundary from "./ApiBoundary.jsx";
import { api, errorLines } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";
import { checkInt, checkLabel, checkMoney, checkText, checkPerson, clean, filterInput, firstError, raise } from "../utils/validate.js";

const todayIso = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" }); // yyyy-MM-dd

// Ortak kalıp: form gönderilince onSubmit (async) önce alanları doğrular, sonra API'yi çağırır.
// Hata olursa (doğrulama, 400, 404, 409, 503, ağ) pencere kapanmaz, hata metni formda gösterilir.
export function ApiFormModal({ title, subtitle, submitLabel, onSubmit, onClose, children }) {
  const [error, setError] = useState([]);
  const [busy, setBusy] = useState(false);
  const handle = async (e) => {
    e.preventDefault();
    setBusy(true); setError([]);
    try {
      await onSubmit(Object.fromEntries(new FormData(e.currentTarget)));
      onClose();
    } catch (err) {
      setError(errorLines(err));
      setBusy(false);
    }
  };
  return (
    <Modal title={title} subtitle={subtitle} onClose={onClose}>
      <form className="form" onSubmit={handle} noValidate>
        {children}
        {error.map((l) => <p className="form-error" key={l}>{l}</p>)}
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Vazgeç</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Kaydediliyor…" : submitLabel}</button>
        </div>
      </form>
    </Modal>
  );
}

// POST /api/members  ->  payload: { "name": "..." }
export function MemberCreateModal({ onClose, onSaved }) {
  const { notify } = useStudio();
  const submit = async (d) => {
    raise(checkPerson(d.name, "Üye adı"));
    const member = await api.createMember(d.name.trim());
    notify(`Yeni üye eklendi: ${member.name}`);
    onSaved?.(member);
  };
  return (
    <ApiFormModal title="Yeni üye" submitLabel="Üyeyi kaydet" onSubmit={submit} onClose={onClose}>
      <Field label="Ad soyad"><input name="name" onInput={filterInput("person")} maxLength={100} placeholder="Örn. Elif Demir" autoFocus autoComplete="off" /></Field>
    </ApiFormModal>
  );
}

// POST /api/rooms (yeni) veya PUT /api/rooms/{id} (düzenle)  ->  payload: { "name": "...", "capacity": 10 }
export function RoomFormModal({ room, onClose, onSaved }) {
  const { notify } = useStudio();
  const submit = async (d) => {
    raise(firstError(checkLabel(d.name, "Salon adı"), checkInt(d.capacity, "Kontenjan", 1, 500)));
    const saved = room ? await api.updateRoom(room.id, d.name.trim(), Number(d.capacity)) : await api.createRoom(d.name.trim(), Number(d.capacity));
    notify(room ? `Salon güncellendi: ${saved.name}` : `Yeni salon eklendi: ${saved.name}`);
    onSaved?.(saved);
  };
  return (
    <ApiFormModal title={room ? "Salonu düzenle" : "Yeni salon"} submitLabel="Kaydet" onSubmit={submit} onClose={onClose}>
      <Field label="Salon adı"><input name="name" defaultValue={room?.name} onInput={filterInput("label")} maxLength={100} placeholder="Örn. Cadillac Salonu" autoFocus autoComplete="off" /></Field>
      <Field label="Kontenjan (kişi)"><input name="capacity" defaultValue={room?.capacity ?? 10} inputMode="numeric" onInput={filterInput("int")} autoComplete="off" /></Field>
    </ApiFormModal>
  );
}

// POST /api/trainers (yeni: ad + ücret) veya PUT /api/trainers/{id} (ad) + PUT .../fee (ücret)
export function TrainerFormModal({ trainer, onClose, onSaved }) {
  const { notify } = useStudio();
  const submit = async (d) => {
    raise(firstError(checkPerson(d.name, "Eğitmen adı"), checkMoney(d.hourlyFee, "Saatlik ücret")));
    const fee = Number(d.hourlyFee.replace(",", "."));
    if (trainer) {
      if (d.name.trim() !== trainer.name) await api.updateTrainer(trainer.id, d.name.trim());
      if (fee !== trainer.hourlyFee) await api.updateTrainerFee(trainer.id, fee);
      notify(`${d.name.trim()} güncellendi`);
    } else {
      const created = await api.createTrainer(d.name.trim(), fee);
      notify(`Yeni eğitmen eklendi: ${created.name}`);
    }
    onSaved?.();
  };
  return (
    <ApiFormModal title={trainer ? "Eğitmeni düzenle" : "Yeni eğitmen"} submitLabel="Kaydet" onSubmit={submit} onClose={onClose}>
      <Field label="Ad soyad"><input name="name" defaultValue={trainer?.name} onInput={filterInput("person")} maxLength={100} placeholder="Örn. Zeynep" autoFocus autoComplete="off" /></Field>
      <Field label="Saatlik ücret (TRY)"><input name="hourlyFee" defaultValue={trainer ? String(trainer.hourlyFee) : ""} inputMode="decimal" onInput={filterInput("money")} placeholder="Örn. 600" autoComplete="off" /></Field>
    </ApiFormModal>
  );
}

// POST /api/lesson-types (yeni) veya PUT /api/lesson-types/{id} (düzenle)  ->  payload: { "name": "..." }
export function LessonTypeFormModal({ lessonType, onClose, onSaved }) {
  const { notify } = useStudio();
  const submit = async (d) => {
    raise(checkLabel(d.name, "Ders türü adı"));
    const saved = lessonType ? await api.updateLessonType(lessonType.id, d.name.trim()) : await api.createLessonType(d.name.trim());
    notify(lessonType ? `Ders türü güncellendi: ${saved.name}` : `Yeni ders türü eklendi: ${saved.name}`);
    onSaved?.(saved);
  };
  return (
    <ApiFormModal title={lessonType ? "Ders türünü düzenle" : "Yeni ders türü"} submitLabel="Kaydet" onSubmit={submit} onClose={onClose}>
      <Field label="Ders türü adı"><input name="name" defaultValue={lessonType?.name} onInput={filterInput("label")} maxLength={100} placeholder="Örn. Hatha Yoga" autoFocus autoComplete="off" /></Field>
    </ApiFormModal>
  );
}

// Üye detayı: ad, katıldığı ders türleri (checkbox) ve aylık aidat tek formda.
// "Değişiklikleri kaydet" yalnızca değişen kısımlar için PUT gönderir (en çok 3 istek).
export function MemberDetailModal({ member, onClose, onSaved, onDelete }) {
  const { notify } = useStudio();
  const res = useApiData(() => Promise.all([api.lessonTypes(), api.memberLessons(member.id), api.monthlyFee(member.id)]), [member.id]);
  return (
    <Modal title={member.name} subtitle={`Üye No: ${member.id}`} onClose={onClose}>
      <ApiBoundary res={res}>
        {([lessonTypes, current, fee]) => <MemberDetailForm {...{ member, lessonTypes, current, fee, notify, onClose, onSaved, onDelete }} />}
      </ApiBoundary>
    </Modal>
  );
}

function MemberDetailForm({ member, lessonTypes, current, fee, notify, onClose, onSaved, onDelete }) {
  const initialIds = current.lessons.map((l) => l.id);
  const [name, setName] = useState(member.name);
  const [ids, setIds] = useState(initialIds);
  const [monthlyFee, setMonthlyFee] = useState(String(fee.monthlyFee));
  const [error, setError] = useState([]);
  const [busy, setBusy] = useState(false);

  const toggle = (id) => setIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const sameIds = ids.length === initialIds.length && ids.every((x) => initialIds.includes(x));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setError([]);
    let calls = 0;
    try {
      const nameChanged = name.trim() !== member.name;
      // Ad yalnızca değiştirildiyse doğrulanır (örnek verideki "Örnek Üye 02" gibi adlar rakam içerebilir).
      raise(firstError(nameChanged ? checkPerson(name, "Üye adı") : "", checkMoney(monthlyFee, "Aylık aidat")));
      if (nameChanged) { await api.updateMember(member.id, name.trim()); calls++; }
      if (!sameIds) { await api.updateMemberLessons(member.id, ids); calls++; }
      const feeValue = Number(monthlyFee.replace(",", "."));
      if (feeValue !== fee.monthlyFee) { await api.updateMonthlyFee(member.id, feeValue); calls++; }
      notify(calls ? `Değişiklikler kaydedildi (${calls} istek)` : "Değişiklik yok", calls ? "mint" : "amber");
      if (calls) onSaved?.();
      onClose();
    } catch (err) {
      setError(errorLines(err));
      setBusy(false);
      if (calls) onSaved?.();
    }
  };

  return (
    <form className="form" onSubmit={save} noValidate>
      <Field label="Ad soyad"><input value={name} onChange={(e) => setName(clean.person(e.target.value))} maxLength={100} autoComplete="off" /></Field>
      <fieldset className="check-group">
        <legend>Katıldığı ders türleri</legend>
        {lessonTypes.map((l) => (
          <label key={l.id} className="check">
            <input type="checkbox" checked={ids.includes(l.id)} onChange={() => toggle(l.id)} />
            <span>{l.name}</span>
          </label>
        ))}
        {lessonTypes.length === 0 && <span className="muted">Henüz ders türü yok.</span>}
      </fieldset>
      <Field label="Aylık aidat (TRY)">
        <input inputMode="decimal" value={monthlyFee} onChange={(e) => setMonthlyFee(clean.money(e.target.value))} autoComplete="off" />
      </Field>
      {error.map((l) => <p className="form-error" key={l}>{l}</p>)}
      <div className="form-actions form-actions-split">
        {onDelete && <button type="button" className="btn btn-danger" onClick={() => onDelete(member)}>Üyeyi sil</button>}
        <span className="grow" />
        <button type="button" className="btn btn-ghost" onClick={onClose}>Vazgeç</button>
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Kaydediliyor…" : "Değişiklikleri kaydet"}</button>
      </div>
    </form>
  );
}

// POST /api/sessions (yeni) veya PUT /api/sessions/{id} (düzenle)
// payload: { date: "2026-12-21", time: "17.00", lessonTypeId, roomId, trainerId }
export function SessionFormModal({ session, onClose, onSaved }) {
  const { notify } = useStudio();
  const res = useApiData(() => Promise.all([api.rooms(), api.trainers(), api.lessonTypes()]), []);
  const editing = Boolean(session);

  const submit = async (d) => {
    if (!d.date) raise("Tarih seçin.");
    if (!d.time) raise("Saat seçin.");
    if (!d.lessonTypeId || !d.roomId || !d.trainerId) raise("Ders türü, salon ve eğitmen seçin.");
    const payload = {
      date: d.date,
      time: d.time.replace(":", "."),          // <input type="time"> "17:00" verir, API "17.00" ister
      lessonTypeId: Number(d.lessonTypeId),
      roomId: Number(d.roomId),
      trainerId: Number(d.trainerId),
    };
    if (editing) await api.updateSession(session.id, payload);
    else await api.createSession(payload);
    notify(editing ? "Oturum güncellendi" : "Yeni oturum programa eklendi");
    onSaved?.();
  };

  return (
    <ApiBoundary res={res}>
      {([rooms, trainers, lessonTypes]) => (
        <ApiFormModal title={editing ? "Oturumu düzenle" : "Yeni oturum"}
          submitLabel={editing ? "Değişiklikleri kaydet" : "Oturumu kaydet"} onSubmit={submit} onClose={onClose}>
          <div className="form-row">
            <Field label="Tarih"><input type="date" name="date" defaultValue={session?.date ?? todayIso()} /></Field>
            <Field label="Saat"><input type="time" name="time" defaultValue={session?.time.replace(".", ":") || "17:00"} /></Field>
          </div>
          <Field label="Ders türü">
            <select name="lessonTypeId" defaultValue={session?.lessonTypeId}>{lessonTypes.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
          </Field>
          <div className="form-row">
            <Field label="Salon"><select name="roomId" defaultValue={session?.roomId}>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>
            <Field label="Eğitmen"><select name="trainerId" defaultValue={session?.trainerId}>{trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
          </div>
        </ApiFormModal>
      )}
    </ApiBoundary>
  );
}

const hhmm = (t) => t.replace(".", ":");
const dayText = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });

// POST /api/registrations  ->  { memberId, sessionId, waitlistOnly }
// Normal kayıt: yer varsa "Kayıtlı", doluysa API otomatik "Bekleme listesi" yapar.
// waitlist=true (Bekleme Listesi sayfası): yalnızca doluysa listeye alınır; boş yer varsa API 409 döner ve neden gösterilir.
export function RegistrationFormModal({ waitlist = false, onClose, onSaved }) {
  const { notify } = useStudio();
  const res = useApiData(() => Promise.all([api.members(), api.occupancy()]), []);
  const submit = async (d) => {
    if (!d.memberId || !d.sessionId) raise("Üye ve oturum seçin.");
    const saved = await api.register(Number(d.memberId), Number(d.sessionId), waitlist);
    notify(saved.status === "Waitlisted" ? `${saved.member}: oturum dolu, bekleme listesine eklendi` : `${saved.member} derse kaydedildi`, saved.status === "Waitlisted" ? "amber" : "mint");
    onSaved?.();
  };
  return (
    <ApiBoundary res={res}>
      {([members, sessions]) => (
        <ApiFormModal title={waitlist ? "Bekleme listesine ekle" : "Yeni ders kaydı"} submitLabel={waitlist ? "Listeye ekle" : "Kaydet"} onSubmit={submit} onClose={onClose}>
          {waitlist && <p className="muted">Yalnızca kontenjanı dolu oturumlar için kullanılır. Yer varsa üyeyi Ders Kayıtları sayfasından kaydedin.</p>}
          <Field label="Üye"><select name="memberId" defaultValue="">{[<option key="" value="">Üye seçin…</option>, ...members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)]}</select></Field>
          <Field label="Oturum"><select name="sessionId" defaultValue="">{[<option key="" value="">Oturum seçin…</option>, ...sessions.map((s) => <option key={s.sessionId} value={s.sessionId}>{dayText(s.date)} {hhmm(s.time)} · {s.lesson} · {s.room} ({s.registered}/{s.capacity}{s.registered >= s.capacity ? " dolu" : ""})</option>)]}</select></Field>
        </ApiFormModal>
      )}
    </ApiBoundary>
  );
}

// PUT /api/members/{id}/dues/{period}  ->  payload: { amount, isPaid, dueDate }
export function DueFormModal({ row, period, onClose, onSaved }) {
  const { notify } = useStudio();
  const submit = async (d) => {
    raise(checkMoney(d.amount, "Tutar"));
    if (!d.dueDate) raise("Son ödeme tarihini seçin.");
    await api.updateDue(row.memberId, period, { amount: Number(d.amount.replace(",", ".")), isPaid: row.isPaid, dueDate: d.dueDate });
    notify(`${row.member}: aidat kaydedildi`);
    onSaved?.();
  };
  return (
    <ApiFormModal title={`${row.member} · ${period}`} submitLabel="Kaydet" onSubmit={submit} onClose={onClose}>
      <Field label="Tutar (TRY)"><input name="amount" defaultValue={String(row.amount)} inputMode="decimal" onInput={filterInput("money")} autoComplete="off" /></Field>
      <Field label="Son ödeme tarihi"><input type="date" name="dueDate" defaultValue={row.dueDate ?? `${period}-01`} /></Field>
    </ApiFormModal>
  );
}

// POST /api/equipment (yeni) veya PUT /api/equipment/{id}  ->  { name, roomId, qty, status, lastService, nextService }
export function EquipmentFormModal({ item, onClose, onSaved }) {
  const { notify } = useStudio();
  const res = useApiData(() => api.rooms(), []);
  const submit = async (d) => {
    raise(firstError(checkLabel(d.name, "Ekipman adı"), checkInt(d.qty, "Adet", 1, 9999)));
    if (!d.roomId) raise("Salon seçin.");
    if (!d.lastService || !d.nextService) raise("Son bakım ve sonraki bakım tarihlerini seçin.");
    if (d.nextService <= d.lastService) raise("Sonraki bakım tarihi son bakım tarihinden sonra olmalıdır.");
    const payload = { name: d.name.trim(), roomId: Number(d.roomId), qty: Number(d.qty), status: d.status, lastService: d.lastService || null, nextService: d.nextService || null };
    if (item) await api.updateEquipment(item.id, payload); else await api.createEquipment(payload);
    notify(item ? "Ekipman güncellendi" : `Ekipman eklendi: ${payload.name}`);
    onSaved?.();
  };
  return (
    <ApiBoundary res={res}>
      {(rooms) => (
        <ApiFormModal title={item ? "Ekipmanı düzenle" : "Yeni ekipman"} submitLabel="Kaydet" onSubmit={submit} onClose={onClose}>
          <Field label="Ekipman adı"><input name="name" defaultValue={item?.name} onInput={filterInput("label")} maxLength={100} placeholder="Örn. Reformer" autoFocus autoComplete="off" /></Field>
          <div className="form-row">
            <Field label="Salon"><select name="roomId" defaultValue={item?.roomId ?? ""}>{[<option key="" value="">Salon seçin…</option>, ...rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)]}</select></Field>
            <Field label="Adet"><input name="qty" defaultValue={item?.qty ?? 1} inputMode="numeric" onInput={filterInput("int")} autoComplete="off" /></Field>
          </div>
          <Field label="Durum"><select name="status" defaultValue={item?.status ?? "Çalışıyor"}><option>Çalışıyor</option><option>Bakımda</option><option>Arızalı</option></select></Field>
          <div className="form-row">
            <Field label="Son bakım"><input type="date" name="lastService" defaultValue={item?.lastService ?? todayIso()} /></Field>
            <Field label="Sonraki bakım"><input type="date" name="nextService" defaultValue={item?.nextService} /></Field>
          </div>
        </ApiFormModal>
      )}
    </ApiBoundary>
  );
}

// POST /api/announcements (yeni) veya PUT /api/announcements/{id}  ->  { title, text, tag, pinned }
export function AnnouncementFormModal({ item, onClose, onSaved }) {
  const { notify } = useStudio();
  const submit = async (d) => {
    raise(firstError(checkText(d.title, "Başlık", 80), checkText(d.text, "Metin", 240)));
    const payload = { title: d.title.trim(), text: d.text.trim(), tag: d.tag, pinned: d.pinned === "on" };
    if (item) await api.updateAnnouncement(item.id, payload); else await api.createAnnouncement(payload);
    notify(item ? "Duyuru güncellendi" : "Duyuru yayınlandı");
    onSaved?.();
  };
  return (
    <ApiFormModal title={item ? "Duyuruyu düzenle" : "Yeni duyuru"} submitLabel="Kaydet" onSubmit={submit} onClose={onClose}>
      <Field label="Başlık"><input name="title" defaultValue={item?.title} maxLength={80} autoFocus autoComplete="off" /></Field>
      <Field label="Metin"><textarea name="text" defaultValue={item?.text} maxLength={240} rows={4} /></Field>
      <div className="form-row">
        <Field label="Etiket"><select name="tag" defaultValue={item?.tag ?? "Bilgi"}><option>Bilgi</option><option>Kampanya</option><option>Tatil</option></select></Field>
        <label className="check"><input type="checkbox" name="pinned" defaultChecked={item?.pinned} /><span>Sabitle</span></label>
      </div>
    </ApiFormModal>
  );
}
