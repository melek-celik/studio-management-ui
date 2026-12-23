// ---------------------------------------------------------------------------
// api.js: arayüzün API ile konuştuğu TEK yer.
// Bir istek şöyle başlar: sayfa (ör. MembersPage) -> api.members() -> request() -> fetch -> API.
// Sistem hangi adrese gideceğini buradan bilir: API_URL (.env dosyasındaki VITE_API_URL).
// İstekleri tarayıcıda F12 > Network (Ağ) sekmesinde görürsünüz: adres, metot, durum kodu, headers, payload, yanıt.
// ---------------------------------------------------------------------------
// .env içindeki VITE_API_URL okunur; yoksa yerel API adresi kullanılır. Sondaki "/" atılır.
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5050").replace(/\/$/, "");

// API'nin hata yanıtı (400, 404, 503) ProblemDetails biçimindedir: title, detail ve bazen errors alanı.
export class ApiError extends Error {
  constructor(message, { status = 0, title = "", detail = "", errors = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.title = title;
    this.detail = detail;
    this.errors = errors;
  }
}

// Hata nesnesini ekranda gösterilecek okunur satırlara çevirir.
export function errorLines(error) {
  if (!(error instanceof ApiError)) return [error?.message || "Beklenmeyen bir hata oluştu."];
  if (error.status === 0) return [`API'ye ulaşılamadı (${API_URL}). API çalışıyor mu? Terminalde: dotnet run --launch-profile http`];
  const fromErrors = error.errors ? Object.values(error.errors).flat() : [];
  return fromErrors.length ? fromErrors : [error.detail || error.title || `İstek başarısız (HTTP ${error.status}).`];
}

async function request(method, path, body) {
  const url = `${API_URL}${path}`;
  const headers = {};
  const init = { method, headers };
  // Payload: sadece POST/PUT isteklerinde gövde (body) gönderilir. GET ve DELETE isteğinde payload yoktur.
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, init);
  } catch {
    // fetch yalnızca ağ hatasında/CORS engelinde fırlatır; HTTP hataları (400, 404) buraya düşmez.
    throw new ApiError("API'ye ulaşılamadı.", { status: 0 });
  }

  const isJson = (response.headers.get("content-type") || "").includes("json");
  const data = isJson ? await response.json().catch(() => null) : null;
  if (!response.ok) {
    throw new ApiError(data?.title || `HTTP ${response.status}`, {
      status: response.status, title: data?.title, detail: data?.detail, errors: data?.errors,
    });
  }
  return data;
}

const query = (params) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== "" && v !== null));
  return q.toString() ? `?${q}` : "";
};

// Sayfalar fetch'i doğrudan bilmez; sadece bu fonksiyonları çağırır.
export const api = {
  // Özet kartları ve bugünün programı
  summary: () => request("GET", "/api/dashboard/summary"),
  todaySessions: () => request("GET", "/api/sessions/today"),

  // Seçim listeleri (salon, eğitmen, ders türü)
  rooms: () => request("GET", "/api/rooms"),
  createRoom: (name, capacity) => request("POST", "/api/rooms", { name, capacity }),
  updateRoom: (id, name, capacity) => request("PUT", `/api/rooms/${id}`, { name, capacity }),
  deleteRoom: (id) => request("DELETE", `/api/rooms/${id}`),
  trainers: () => request("GET", "/api/trainers"),
  createTrainer: (name, hourlyFee) => request("POST", "/api/trainers", { name, hourlyFee }),
  updateTrainer: (id, name) => request("PUT", `/api/trainers/${id}`, { name }),
  deleteTrainer: (id) => request("DELETE", `/api/trainers/${id}`),
  lessonTypes: () => request("GET", "/api/lesson-types"),
  createLessonType: (name) => request("POST", "/api/lesson-types", { name }),
  updateLessonType: (id, name) => request("PUT", `/api/lesson-types/${id}`, { name }),
  deleteLessonType: (id) => request("DELETE", `/api/lesson-types/${id}`),
  trainerFee: (id) => request("GET", `/api/trainers/${id}/fee`),
  updateTrainerFee: (id, hourlyFee) => request("PUT", `/api/trainers/${id}/fee`, { hourlyFee }),

  // Oturumlar (ders programı)
  sessions: ({ date, roomId } = {}) => request("GET", `/api/sessions${query({ date, roomId })}`),
  createSession: (data) => request("POST", "/api/sessions", data),
  updateSession: (id, data) => request("PUT", `/api/sessions/${id}`, data),
  deleteSession: (id) => request("DELETE", `/api/sessions/${id}`),

  // Üyeler
  members: () => request("GET", "/api/members"),
  createMember: (name) => request("POST", "/api/members", { name }),
  updateMember: (id, name) => request("PUT", `/api/members/${id}`, { name }),
  deleteMember: (id) => request("DELETE", `/api/members/${id}`),
  member: (id) => request("GET", `/api/members/${id}`),
  memberDues: (id) => request("GET", `/api/members/${id}/dues`),
  memberLessons: (id) => request("GET", `/api/members/${id}/lessons`),
  updateMemberLessons: (id, lessonTypeIds) => request("PUT", `/api/members/${id}/lessons`, { lessonTypeIds }),
  monthlyFee: (id) => request("GET", `/api/members/${id}/monthly-fee`),
  updateMonthlyFee: (id, monthlyFee) => request("PUT", `/api/members/${id}/monthly-fee`, { monthlyFee }),
  due: (id, period) => request("GET", `/api/members/${id}/dues/${period}`),
  updateDue: (id, period, { amount, isPaid, dueDate }) => request("PUT", `/api/members/${id}/dues/${period}`, { amount, isPaid, dueDate }),
  deleteDue: (id, period) => request("DELETE", `/api/members/${id}/dues/${period}`),
  dues: (period) => request("GET", `/api/dues/${period}`),

  // Ders kayıtları (üye - oturum). Kontenjan doluysa durum "Waitlisted" olur.
  registrations: () => request("GET", "/api/registrations"),
  register: (memberId, sessionId, waitlistOnly = false) => request("POST", "/api/registrations", { memberId, sessionId, waitlistOnly }),
  unregister: (sessionId, memberId) => request("DELETE", `/api/sessions/${sessionId}/members/${memberId}`),

  // Ekipman ve duyurular (kendi katkım)
  equipment: () => request("GET", "/api/equipment"),
  createEquipment: (data) => request("POST", "/api/equipment", data),
  updateEquipment: (id, data) => request("PUT", `/api/equipment/${id}`, data),
  deleteEquipment: (id) => request("DELETE", `/api/equipment/${id}`),
  announcements: () => request("GET", "/api/announcements"),
  createAnnouncement: (data) => request("POST", "/api/announcements", data),
  updateAnnouncement: (id, data) => request("PUT", `/api/announcements/${id}`, data),
  deleteAnnouncement: (id) => request("DELETE", `/api/announcements/${id}`),

  // Doluluk raporu: oturum başına kontenjan / kayıtlı / bekleyen
  occupancy: () => request("GET", "/api/reports/occupancy"),

  // Raporlar: toplamlar API'de hesaplanır. type: weekly | monthly
  collections: (type, date) => request("GET", `/api/reports/collections${query({ type, date })}`),
};
