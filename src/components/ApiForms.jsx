import { useState } from "react";
import Modal, { Field } from "./Modal.jsx";
import ApiBoundary from "./ApiBoundary.jsx";
import { api, errorLines } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import useStudio from "../state/useStudio.js";
import { checkLabel, checkMoney, checkPerson, clean, filterInput, firstError, raise } from "../utils/validate.js";

const todayIso = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" }); // yyyy-MM-dd

// Ortak kalıp: form gönderilince onSubmit (async) önce alanları doğrular, sonra API'yi çağırır.
// Hata olursa (doğrulama, 400, 404, 409, 503, ağ) pencere kapanmaz, hata metni formda gösterilir.
function ApiFormModal({ title, subtitle, submitLabel, onSubmit, onClose, children }) {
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
    <ApiFormModal title="Yeni üye" subtitle="Üye kaydedilince POST /api/members isteği gönderilir." submitLabel="Üyeyi kaydet" onSubmit={submit} onClose={onClose}>
      <Field label="Ad soyad"><input name="name" onInput={filterInput("person")} maxLength={100} placeholder="Örn. Elif Demir" autoFocus autoComplete="off" /></Field>
    </ApiFormModal>
  );
}

// POST /api/rooms  ->  payload: { "name": "..." }
export function RoomCreateModal({ onClose, onSaved }) {
  const { notify } = useStudio();
  const submit = async (d) => {
    raise(checkLabel(d.name, "Salon adı"));
    const room = await api.createRoom(d.name.trim());
    notify(`Yeni salon eklendi: ${room.name}`);
    onSaved?.(room);
  };
  return (
    <ApiFormModal title="Yeni salon" subtitle="POST /api/rooms" submitLabel="Salonu ekle" onSubmit={submit} onClose={onClose}>
      <Field label="Salon adı"><input name="name" onInput={filterInput("label")} maxLength={100} placeholder="Örn. Cadillac Salonu" autoFocus autoComplete="off" /></Field>
    </ApiFormModal>
  );
}

// POST /api/trainers  ->  payload: { "name": "...", "hourlyFee": 600 }
export function TrainerCreateModal({ onClose, onSaved }) {
  const { notify } = useStudio();
  const submit = async (d) => {
    raise(firstError(checkPerson(d.name, "Eğitmen adı"), checkMoney(d.hourlyFee, "Saatlik ücret")));
    const trainer = await api.createTrainer(d.name.trim(), Number(d.hourlyFee.replace(",", ".")));
    notify(`Yeni eğitmen eklendi: ${trainer.name}`);
    onSaved?.(trainer);
  };
  return (
    <ApiFormModal title="Yeni eğitmen" subtitle="POST /api/trainers" submitLabel="Eğitmeni ekle" onSubmit={submit} onClose={onClose}>
      <Field label="Ad soyad"><input name="name" onInput={filterInput("person")} maxLength={100} placeholder="Örn. Zeynep" autoFocus autoComplete="off" /></Field>
      <Field label="Saatlik ücret (TRY)"><input name="hourlyFee" inputMode="decimal" onInput={filterInput("money")} placeholder="Örn. 600" autoComplete="off" /></Field>
    </ApiFormModal>
  );
}

// POST /api/lesson-types  ->  payload: { "name": "..." }
export function LessonTypeCreateModal({ onClose, onSaved }) {
  const { notify } = useStudio();
  const submit = async (d) => {
    raise(checkLabel(d.name, "Ders türü adı"));
    const lessonType = await api.createLessonType(d.name.trim());
    notify(`Yeni ders türü eklendi: ${lessonType.name}`);
    onSaved?.(lessonType);
  };
  return (
    <ApiFormModal title="Yeni ders türü" subtitle="POST /api/lesson-types" submitLabel="Ders türünü ekle" onSubmit={submit} onClose={onClose}>
      <Field label="Ders türü adı"><input name="name" onInput={filterInput("label")} maxLength={100} placeholder="Örn. Hatha Yoga" autoFocus autoComplete="off" /></Field>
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
        <ApiFormModal title={editing ? "Oturumu düzenle" : "Yeni oturum"} subtitle={editing ? `PUT /api/sessions/${session.id}` : "POST /api/sessions"}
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

// PUT /api/trainers/{id}/fee  ->  payload: { "hourlyFee": 650 }
export function TrainerFeeModal({ trainer, fee, onClose, onSaved }) {
  const { notify } = useStudio();
  const submit = async (d) => {
    raise(checkMoney(d.hourlyFee, "Saatlik ücret"));
    await api.updateTrainerFee(trainer.id, Number(d.hourlyFee.replace(",", ".")));
    notify(`${trainer.name} için saatlik ücret güncellendi`);
    onSaved?.();
  };
  return (
    <ApiFormModal title={trainer.name} subtitle={`PUT /api/trainers/${trainer.id}/fee`} submitLabel="Değişiklikleri kaydet" onSubmit={submit} onClose={onClose}>
      <Field label="Saatlik ücret (TRY)"><input name="hourlyFee" inputMode="decimal" onInput={filterInput("money")} defaultValue={String(fee)} autoComplete="off" /></Field>
    </ApiFormModal>
  );
}
