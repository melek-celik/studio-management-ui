# Başlangıç reposunun orijinal README'si (studio-management-ui-v24)

> Bu dosya hocanın verdiği başlangıç reposundan aynen alınmıştır; projedeki değişikliklerin özeti kök README'dedir.

# MOVA Studio Yönetim Paneli (UI)

- Hazırlayan: MELEK ÇELİK
- Ders: BPR215 İnternet Programcılığı I ve Yazılım Mimarisi
- Kullanıcı: Stüdyo yöneticisi
- API (backend) reposu: https://github.com/melek-celik/studio-management-api

MOVA Studio, spor, dans ve sağlıklı yaşamı bir araya getiren modern bir stüdyodur.
Bu React paneli, stüdyo yöneticisinin salonları, eğitmenleri, üyeleri, oturumları ve
aidatları yönetmesini sağlar. Veriler ayrı bir **.NET Web API**'den (ikinci repo) gelir.

## Salonlar ve dersler

- Reformer Salonu: Reformer Pilates, Mat Pilates.
- Hareket Salonu: Zumba, Hip Hop, Dans Fitness.
- Denge Salonu: Yoga, Hatha Yoga, Meditasyon.

## Çalıştırma

Önce API'yi başlatın (API reposundaki README): `dotnet run --launch-profile http`
Bu adres `http://localhost:5050` olur. Sonra bu klasörde:

```sh
npm install
copy .env.example .env.local     # Mac/Linux: cp .env.example .env.local
npm run dev                      # http://localhost:5173
```

- `.env.local` içinde `VITE_API_URL=http://localhost:5050` bulunmalıdır (HTTPS değil, sonunda `/` yok).
- Arayüz mutlaka `http://localhost:5173` adresinden açılmalıdır. API'nin CORS izni bu adres içindir;
  `127.0.0.1` farklı bir origin sayılır ve istekler engellenir.
- API kapalıysa sayfalarda "Veriler alınamadı" kartı ve "Tekrar dene" düğmesi görünür.

## İsteğin yolculuğu (UI → API)

```text
Sayfa (ör. MembersPage) → src/api.js (api.createMember) → fetch → API
  → MembersController → MemberService → IStudioRepository → JSON yanıt
  → api.js yanıtı çözer (başarısızsa hata fırlatır) → sayfa yeniden çizilir
```

`src/api.js` tek giriş noktasıdır: adresi (`VITE_API_URL`), başlıkları (`Content-Type: application/json`),
payload'ı (POST/PUT gövdesi) ve hata biçimini (400, 404, 503) burada yönetilir.

## Ekran → servis eşlemesi

| Ekran / işlem | HTTP | Endpoint | Payload |
|---|---|---|---|
| Genel Bakış kartları | GET | `/api/dashboard/summary` | yok |
| Bugünün ders programı | GET | `/api/sessions/today` | yok |
| Salonlar (liste / ekle / sil) | GET / POST / DELETE | `/api/rooms`, `/api/rooms/{id}` | POST: `{ "name": "Salon 4" }` |
| Eğitmenler (liste / ekle / sil) | GET / POST / DELETE | `/api/trainers`, `/api/trainers/{id}` | POST: `{ "name": "Elif", "hourlyFee": 600 }` |
| Eğitmen ücreti (görüntüle / kaydet) | GET / PUT | `/api/trainers/{id}/fee` | `{ "hourlyFee": 650 }` |
| Ders türleri (liste / ekle / sil) | GET / POST / DELETE | `/api/lesson-types`, `/api/lesson-types/{id}` | POST: `{ "name": "Hatha Yoga" }` |
| Ders programı (filtreli liste) | GET | `/api/sessions?date=&roomId=` | yok |
| Yeni oturum / düzenle / sil | POST / PUT / DELETE | `/api/sessions`, `/api/sessions/{id}` | `{ "date", "time": "17.00", "lessonTypeId", "roomId", "trainerId" }` |
| Üye listesi | GET | `/api/members` | yok |
| Yeni üye | POST | `/api/members` | `{ "name": "Elif Demir" }` |
| Üye adını kaydet / üyeyi sil | PUT / DELETE | `/api/members/{id}` | PUT: `{ "name": "..." }` |
| Üyenin dersleri (checkbox) | GET / PUT | `/api/members/{id}/lessons` | `{ "lessonTypeIds": [1, 3] }` |
| Aylık aidat | GET / PUT | `/api/members/{id}/monthly-fee` | `{ "monthlyFee": 2200 }` |
| Dönem ödemesi ("Ödendi" kutusu) | GET / PUT | `/api/members/{id}/dues/{yyyy-MM}` | `{ "amount": 1800, "isPaid": true }` |

Silme işlemleri (DELETE) API'de 204 No Content döner; kayıt kullanımdaysa 409 Conflict döner ve mesaj onay penceresinde gösterilir.

Ders Kayıtları, Bekleme Listesi, Ekipman, Duyurular ve Raporlar sayfalarının API'de karşılığı yoktur;
yerel örnek veriyle çalışır.

## Form doğrulaması

Kurallar API ile aynıdır (`src/utils/validate.js` ↔ API `InputRules.cs`). İki katmanlıdır:
yazarken geçersiz karakter silinir (isim alanına rakam, sayı alanına harf yazılamaz), gönderirken kural
yeniden kontrol edilir ve hata formda gösterilir. API aynı kuralı bir kez daha uygular.

- Kişi adı (üye, eğitmen): yalnızca harf.
- Salon / ders türü / ekipman adı: harf ve rakam, en az bir harf.
- Ücret ve aidat: sayı, 0 - 1.000.000, en fazla iki ondalık basamak. Adet: tam sayı.

## İstekleri izleme

İstekler tarayıcıda **F12 → Network (Ağ) → Fetch/XHR** sekmesinde görülür: adres, metot, durum kodu
(200 OK, 201 Created, 204 No Content, 400 Bad Request, 404 Not Found, 409 Conflict), istek başlıkları (headers),
payload ve yanıt. GET isteklerinde payload yoktur; POST ve PUT'ta JSON gövde gönderilir.

## Klasörler

```text
src/api.js            API çağrıları (fetch), hata ve günlük kaydı
src/hooks/            useApiData (veri yükleme), useTheme, useHashRoute ...
src/components/       Yeniden kullanılan parçalar (ApiForms, ApiBoundary, ConfirmModal, DataTable, Modal ...)
src/pages/            Sayfalar (HomePage, MembersPage, SchedulePage, PaymentsPage ...)
src/Layouts/          Menü + üst çubuk + içerik çerçevesi
src/styles/           Renk ve yazı tipi değişkenleri (studio-theme.css)
```

## Teknik bilgiler

- Node.js: 24.0.0 | npm: 11.3.0
- react: 19.2.9 | react-dom: 19.2.9
- vite: 8.3.6 | @vitejs/plugin-react: 6.3.0
- Dil ve stil: JavaScript, JSX, CSS (duyarlı tasarım: 1100 / 900 / 700 / 520 px kırılımları)
- Branch'ler: main, developer

## Sunum sonrası değişiklikler

<!-- Sunumdan sonra eklediğiniz veya düzelttiğiniz kısımları buraya yazın. -->
