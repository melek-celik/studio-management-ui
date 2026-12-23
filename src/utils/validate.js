// ---------------------------------------------------------------------------
// Form doğrulama: kurallar API'dekiyle (InputRules.cs) aynıdır.
//  - Kişi adı (üye, eğitmen): yalnızca harf. Rakam ve özel karakter yok.
//  - Salon / ders türü / ekipman adı: yalnızca harf (rakam yok).
//  - Para: sayı, 0 - 1.000.000, en fazla iki ondalık basamak.
// İki katmanlı koruma: (1) kullanıcı yazarken geçersiz karakter silinir (filterInput),
// (2) gönderirken kural kontrol edilir (check...). API de aynı kuralı bir kez daha uygular.
// ---------------------------------------------------------------------------
const PERSON = /^\p{L}+(?:[ '’.-]+\p{L}+)*$/u;
const LABEL = /^\p{L}+(?:[ '’.&/-]+\p{L}+)*$/u;

// Yazarken geçersiz karakterleri ayıklar.
export const clean = {
  person: (v) => v.replace(/[^\p{L} '’.-]/gu, "").replace(/ {2,}/g, " "),
  label: (v) => v.replace(/[^\p{L} '’.&/-]/gu, "").replace(/ {2,}/g, " "),
  money: (v) => {
    let t = v.replace(",", ".").replace(/[^\d.]/g, "");
    const dot = t.indexOf(".");
    if (dot !== -1) t = t.slice(0, dot + 1) + t.slice(dot + 1).replace(/\./g, "").slice(0, 2);
    return t.slice(0, 10);
  },
  int: (v) => v.replace(/\D/g, "").slice(0, 4),
};

// Kontrol edilmeyen (uncontrolled) input'lar için: <input onInput={filterInput("person")} />
export const filterInput = (kind) => (e) => {
  const el = e.currentTarget;
  const next = clean[kind](el.value);
  if (next === el.value) return;
  const caret = Math.max(0, (el.selectionStart ?? next.length) - (el.value.length - next.length));
  el.value = next;
  el.setSelectionRange?.(caret, caret);
};

// Her kontrol, hata varsa metin döndürür; yoksa boş metin.
export const checkPerson = (value, field = "Ad") => {
  const t = (value ?? "").trim();
  if (t.length < 2 || t.length > 100) return `${field} boş olamaz; 2-100 karakter olmalıdır.`;
  if (!PERSON.test(t)) return `${field} yalnızca harf içermelidir; rakam ve özel karakter kullanılamaz.`;
  return "";
};
export const checkLabel = (value, field = "Ad") => {
  const t = (value ?? "").trim();
  if (t.length < 2 || t.length > 100) return `${field} boş olamaz; 2-100 karakter olmalıdır.`;
  if (!LABEL.test(t)) return `${field} yalnızca harf içermelidir; rakam ve özel karakter kullanılamaz.`;
  return "";
};
export const checkMoney = (value, field = "Tutar") => {
  const t = String(value ?? "").trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return `${field} sayı olmalıdır (en fazla iki ondalık basamak).`;
  if (Number(t) > 1000000) return `${field} en fazla 1.000.000 olabilir.`;
  return "";
};
export const checkInt = (value, field, min, max) => {
  const t = String(value ?? "").trim();
  if (!/^\d+$/.test(t)) return `${field} tam sayı olmalıdır.`;
  if (Number(t) < min || Number(t) > max) return `${field} ${min} ile ${max} arasında olmalıdır.`;
  return "";
};
export const checkText = (value, field, max) => {
  const t = (value ?? "").trim();
  if (t.length < 2) return `${field} boş olamaz.`;
  if (t.length > max) return `${field} en fazla ${max} karakter olabilir.`;
  if (!/\p{L}/u.test(t)) return `${field} yalnızca rakamlardan oluşamaz; en az bir harf içermelidir.`;
  return "";
};

// İlk hatayı döndürür. Hata varsa Error fırlatmak için: raise(firstError(...))
export const firstError = (...messages) => messages.find(Boolean) || "";
export const raise = (message) => { if (message) throw new Error(message); };
