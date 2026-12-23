// API'nin doluluk satırını (GET /api/reports/occupancy) ısı haritası ve haftalık pano için kullanılan biçime çevirir.
export const dayIndex = (iso) => (new Date(`${iso}T00:00:00`).getDay() + 6) % 7; // 0 = Pazartesi
export const mondayOf = (iso) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() - dayIndex(iso));
  return d.toLocaleDateString("sv-SE");
};
export const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("sv-SE");
};
const TONES = ["accent", "pink", "violet", "sky", "mint", "amber"];
export const toSlot = (o) => ({
  id: o.sessionId, date: o.date, day: dayIndex(o.date), time: o.time.replace(".", ":"),
  lesson: o.lesson, lessonTone: TONES[o.lessonTypeId % TONES.length], room: o.room,
  booked: o.registered, capacity: o.capacity, waiting: o.waitlisted,
});
