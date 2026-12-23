export const DAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
export const DAYS_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
export const TONES = ["accent", "coral", "mint", "amber", "sky", "pink"];
export const TONE_LABELS = { accent: "Zümrüt", coral: "Mercan", mint: "Nane", amber: "Şeftali", sky: "Mavi", pink: "Pudra gülü" };
export const TONE_HEX = { accent: "#3d7c63", coral: "#bf5149", mint: "#5aa583", amber: "#cf9a76", sky: "#6a95bd", pink: "#c47489" };

export const toneByIndex = (i) => TONES[i % TONES.length];

export const statusTone = {
  Aktif: "mint", Donduruldu: "sky",
  Ödendi: "mint", Bekliyor: "amber", Gecikti: "coral",
  Onaylı: "accent", Katıldı: "mint", Beklemede: "amber", İptal: "coral",
};

export const tagTone = { Bilgi: "sky", Kampanya: "mint", Tatil: "coral" };
export const equipmentTone = { Çalışıyor: "mint", Bakımda: "amber", Arızalı: "coral" };

export const todayIndex = () => (new Date().getDay() + 6) % 7;

export const longDate = (d = new Date()) =>
  d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" });

export const shortDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });

export const initials = (name) =>
  name.split(" ").map((p) => p[0]).slice(0, 2).join("").toLocaleUpperCase("tr-TR");

export const percent = (value, max) => (max > 0 ? Math.round((value / max) * 100) : 0);
