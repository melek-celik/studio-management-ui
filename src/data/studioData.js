// Bütün örnek veriler burada. İleride backend gelince bu dosya API'den gelen veriyle değiştirilir.
export const studio = { name: "Mova Studio" };

export const rooms = [
  { id: "r1", name: "Reformer Salonu", capacity: 6, equipment: "Reformer, Cadillac" },
  { id: "r2", name: "Denge Salonu", capacity: 10, equipment: "Denge topu, Bosu, Mat" },
  { id: "r3", name: "Hareket Salonu", capacity: 12, equipment: "Mat, Pilates çemberi" },
];

export const trainers = [
  { id: "t1", name: "Ece", specialty: "Reformer", phone: "0532 410 22 18" },
  { id: "t2", name: "Deniz", specialty: "Denge & Core", phone: "0533 215 48 70" },
  { id: "t3", name: "Mert", specialty: "Hareket & Mobilite", phone: "0535 902 11 36" },
  { id: "t4", name: "İpek", specialty: "Prenatal & Mat", phone: "0538 774 05 29" },
];

export const lessonTypes = [
  { id: "reformer", name: "Reformer Pilates", duration: 50, level: "Tüm seviyeler", tone: "accent", description: "Yay dirençli reformer aleti ile kontrollü, güçlendirici çalışma." },
  { id: "mat", name: "Mat Pilates", duration: 45, level: "Başlangıç", tone: "mint", description: "Mat üzerinde core odaklı temel Pilates hareketleri." },
  { id: "denge", name: "Denge & Core", duration: 45, level: "Orta", tone: "sky", description: "Denge aletleriyle derin kas gücü ve duruş çalışması." },
  { id: "hareket", name: "Hareket & Mobilite", duration: 55, level: "Tüm seviyeler", tone: "amber", description: "Eklem hareketliliğini ve günlük hareket kalitesini artırır." },
  { id: "prenatal", name: "Prenatal Pilates", duration: 40, level: "Başlangıç", tone: "pink", description: "Hamilelik dönemine uygun, güvenli ve yumuşak egzersizler." },
  { id: "stretch", name: "Esneme & Nefes", duration: 40, level: "Başlangıç", tone: "coral", description: "Yavaş tempolu esneme ve nefes çalışmasıyla gevşeme." },
];

// Üyelik türleri: yalnızca ders hakkı tutar (fiyat bilgisi yok)
export const plans = [
  { id: "p8", name: "8 Derslik Üyelik", lessons: 8 },
  { id: "p12", name: "12 Derslik Üyelik", lessons: 12 },
  { id: "punl", name: "Sınırsız Üyelik", lessons: null },
];

const memberNames = [
  "Ada Yılmaz", "Can Demir", "Ela Kaya", "Mina Şahin",
  "Ali Çelik", "Ege Aydın", "Su Öztürk", "Arda Koç",
  "Nil Arslan", "Lara Doğan", "Mert Kılıç", "Ekin Aslan",
  "Kaan Polat", "Melis Güneş", "Eylül Tekin", "Gül Erdem",
];

export const members = memberNames.map((name, i) => {
  const plan = plans[i % 3];
  return {
    id: `m-${i + 1}`,
    name,
    phone: `05${30 + (i % 9)} ${100 + ((i * 37) % 900)} ${10 + ((i * 13) % 90)} ${10 + ((i * 29) % 90)}`,
    planId: plan.id,
    credits: plan.lessons ? (3 + i * 2) % plan.lessons : null,
    joined: `2026-${String(1 + (i % 11)).padStart(2, "0")}-${String(3 + ((i * 5) % 24)).padStart(2, "0")}`,
    status: i % 7 === 5 ? "Donduruldu" : "Aktif",
  };
});

// [gün (0=Pzt), saat, ders, salon, eğitmen]
const sessionTable = [
  [0, "09:00", "reformer", "r1", "t1"], [0, "12:30", "denge", "r2", "t2"], [0, "17:00", "reformer", "r1", "t1"], [0, "19:00", "mat", "r3", "t4"],
  [1, "10:00", "stretch", "r3", "t3"], [1, "18:00", "hareket", "r3", "t3"], [1, "19:30", "reformer", "r1", "t1"],
  [2, "09:00", "reformer", "r1", "t1"], [2, "11:00", "prenatal", "r2", "t4"], [2, "17:00", "denge", "r2", "t2"], [2, "18:30", "mat", "r3", "t3"],
  [3, "10:00", "reformer", "r1", "t1"], [3, "17:00", "reformer", "r1", "t1"], [3, "19:00", "stretch", "r3", "t4"],
  [4, "09:00", "denge", "r2", "t2"], [4, "12:00", "hareket", "r3", "t3"], [4, "18:00", "reformer", "r1", "t1"],
  [5, "10:00", "reformer", "r1", "t1"], [5, "11:30", "mat", "r3", "t4"], [5, "13:00", "denge", "r2", "t2"],
  [6, "10:30", "stretch", "r3", "t4"], [6, "12:00", "reformer", "r1", "t1"],
];

export const sessions = sessionTable.map(([day, time, lessonId, roomId, trainerId], i) => ({
  id: `s-${i + 1}`, day, time, lessonId, roomId, trainerId,
}));

const statuses = ["Onaylı", "Onaylı", "Katıldı", "Beklemede", "Onaylı", "İptal"];

export const bookings = sessions.flatMap((s, i) => {
  const room = rooms.find((r) => r.id === s.roomId);
  const pool = members.filter((m) => m.status === "Aktif");
  const n = Math.min(room.capacity - (i % 3 === 0 ? 0 : 1), pool.length, 2 + ((i * 5) % room.capacity));
  return Array.from({ length: n }, (_, j) => ({
    id: `b-${i + 1}-${j + 1}`,
    sessionId: s.id,
    memberId: pool[(i * 3 + j) % pool.length].id,
    status: statuses[(i + j) % statuses.length],
  }));
});

// Demo için iki reformer oturumunu tamamen doldur (6 kişilik salon)
const fillSession = (sid) => {
  const s = sessions.find((x) => x.id === sid);
  const room = rooms.find((r) => r.id === s.roomId);
  const taken = new Set(bookings.filter((b) => b.sessionId === sid).map((b) => b.memberId));
  let n = bookings.filter((b) => b.sessionId === sid && b.status !== "İptal").length;
  for (const m of members) {
    if (n >= room.capacity) break;
    if (m.status === "Aktif" && !taken.has(m.id)) {
      bookings.push({ id: `b-${sid}-x${m.id}`, sessionId: sid, memberId: m.id, status: "Onaylı" });
      taken.add(m.id);
      n++;
    }
  }
};
["s-3", "s-12"].forEach(fillSession);

// Bekleme listesi: dolu oturuma sıra bekleyen üyeler (sıra = eklenme zamanı)
const waitingFor = (sid, count) => {
  const taken = new Set(bookings.filter((b) => b.sessionId === sid).map((b) => b.memberId));
  return members.filter((m) => m.status === "Aktif" && !taken.has(m.id)).slice(0, count).map((m, i) => ({
    id: `w-${sid}-${i + 1}`, sessionId: sid, memberId: m.id, createdAt: `2026-12-1${i + 4}T0${9 + i}:00:00`,
  }));
};
export const waitlist = [...waitingFor("s-3", 3), ...waitingFor("s-12", 1)];

const methods = ["Kredi kartı", "Havale", "Nakit"];
export const payments = members.map((m, i) => {
  const status = i % 6 === 2 ? "Gecikti" : i % 4 === 1 ? "Bekliyor" : "Ödendi";
  const due = status === "Bekliyor" ? `2026-12-${15 + (i % 10)}` : `2026-12-0${1 + (i % 4)}`;
  return {
    id: `pay-${m.id}`, memberId: m.id, due, status,
    method: status === "Ödendi" ? methods[i % 3] : null,
  };
});

export const equipment = [
  { id: "e1", name: "Reformer", roomId: "r1", qty: 6, status: "Çalışıyor", lastService: "2026-11-12", nextService: "2027-02-12" },
  { id: "e2", name: "Cadillac", roomId: "r1", qty: 1, status: "Bakımda", lastService: "2026-12-14", nextService: "2027-03-14" },
  { id: "e3", name: "Denge topu", roomId: "r2", qty: 12, status: "Çalışıyor", lastService: "2026-10-05", nextService: "2027-01-05" },
  { id: "e4", name: "Bosu", roomId: "r2", qty: 8, status: "Çalışıyor", lastService: "2026-10-05", nextService: "2027-01-05" },
  { id: "e5", name: "Ladder barrel", roomId: "r2", qty: 1, status: "Arızalı", lastService: "2026-08-20", nextService: "2026-12-20" },
  { id: "e6", name: "Pilates çemberi", roomId: "r3", qty: 14, status: "Çalışıyor", lastService: "2026-09-18", nextService: "2027-03-18" },
  { id: "e7", name: "Pilates matı", roomId: "r3", qty: 30, status: "Çalışıyor", lastService: "2026-11-30", nextService: "2027-05-30" },
  { id: "e8", name: "Foam roller", roomId: "r3", qty: 10, status: "Çalışıyor", lastService: "2026-09-18", nextService: "2027-03-18" },
];

export const announcements = [
  { id: "a1", title: "Yılbaşı çalışma saatleri", text: "31 Aralık'ta son ders 17:00'de başlar, 1 Ocak'ta stüdyo kapalıdır.", tag: "Tatil", date: "2026-12-14", pinned: true },
  { id: "a2", title: "Ocak kampanyası", text: "12 derslik pakette Ocak boyunca %15 indirim. Yeni üyelere ilk ders deneme olarak hediye.", tag: "Kampanya", date: "2026-12-12", pinned: false },
  { id: "a3", title: "Cadillac bakımda", text: "Cadillac aleti 3 gün bakımda. Reformer dersleri bu durumdan etkilenmez.", tag: "Bilgi", date: "2026-12-10", pinned: false },
  { id: "a4", title: "Prenatal Pilates başladı", text: "Çarşamba 11:00 Denge Salonu'nda yeni dönem kayıtları açıldı.", tag: "Bilgi", date: "2026-12-05", pinned: false },
];
