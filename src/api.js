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
  createRoom: (name) => request("POST", "/api/rooms", { name }),
  deleteRoom: (id) => request("DELETE", `/api/rooms/${id}`),
  trainers: () => request("GET", "/api/trainers"),
  createTrainer: (name, hourlyFee) => request("POST", "/api/trainers", { name, hourlyFee }),
  deleteTrainer: (id) => request("DELETE", `/api/trainers/${id}`),
  lessonTypes: () => request("GET", "/api/lesson-types"),
  createLessonType: (name) => request("POST", "/api/lesson-types", { name }),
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
  memberLessons: (id) => request("GET", `/api/members/${id}/lessons`),
  updateMemberLessons: (id, lessonTypeIds) => request("PUT", `/api/members/${id}/lessons`, { lessonTypeIds }),
  monthlyFee: (id) => request("GET", `/api/members/${id}/monthly-fee`),
  updateMonthlyFee: (id, monthlyFee) => request("PUT", `/api/members/${id}/monthly-fee`, { monthlyFee }),
  due: (id, period) => request("GET", `/api/members/${id}/dues/${period}`),
  updateDue: (id, period, { amount, isPaid }) => request("PUT", `/api/members/${id}/dues/${period}`, { amount, isPaid }),
};
