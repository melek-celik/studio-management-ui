# Studio Management UI

**Konu:** MOVA Studio yönetim paneli. Stüdyo yöneticisi üyeleri, salonları, eğitmenleri, ders türlerini, ders programını, ders kayıtlarını (bekleme listesiyle), aidatları, ekipmanı ve duyuruları yönetir; haftalık/aylık tahsilat ve doluluk raporlarını görür. Arayüz **React + Vite** ile yazılmıştır ve veriyi **yalnızca kendi çalıştırdığınız API'den** alır. Supabase'e arayüzden doğrudan bağlanılmaz.

İlişkili repo: **Studio Management API** (.NET). Hocanın başlangıç README'si: [`docs/BASLANGIC-README.md`](docs/BASLANGIC-README.md).

## Başlangıç reposu ve katkılarım

**Başlangıç: `studio-management-ui-v24` (hazır gelen kısımlar)**
- `DashboardLayout`, `Sidebar`, açık/koyu tema, `DataTable`, `Modal`, `ConfirmModal`, `ApiBoundary` (yükleniyor/hata/boş durumları), `useApiData`, `api.js` servis dosyası
- Genel Bakış, Üyeler (liste, ekle, düzenle, sil), Ders Programı (liste, ekle, düzenle, sil), Salonlar / Eğitmenler / Ders Türleri (liste, ekle, sil; eğitmen ücreti)
- Form doğrulama yardımcıları (`utils/validate.js`)
- Ders Kayıtları, Bekleme Listesi, Raporlar, Ekipman, Duyurular ekranları, haftalık takvim, Ctrl+K araması, bildirim zili ve grafikler hazır geliyordu ama **sahte (statik) veriyle** çalışıyordu

**Benim eklediklerim ve değiştirdiklerim**
- **Ders Kayıtları** ve **Bekleme Listesi** gerçek API'ye bağlandı: yeni kayıt, kayıt kaldırma (yalnızca kayıt silinir), kontenjan dolunca otomatik bekleme, bekleme listesine ekleme (oturumda yer varsa uyarı), durum sekmeleri.
- **Aidatlar:** tek istekle dönem listesi, aidat ekleme/düzenleme (tutar + son ödeme tarihi), ödendi/bekliyor, **silme**.
- **Raporlar:** haftalık/aylık tahsilat ile bekleyen tutar ayrı (API'de hesaplanır), **CSV (Excel) dışa aktarma**, yoğunluk haritası ve grafikler gerçek veriye bağlandı.
- **Düzenleme formları:** salon (kontenjanla), eğitmen, ders türü.
- **Üye detay sayfası** (`#members/5`): adres parametresi `useHashRoute` ile okunur, `App.jsx` sayfaya `memberId` olarak gönderir.
- **Ek geliştirmelerim:** Hazır gelen Ekipman ve Duyurular ekranları veritabanına bağlı CRUD'a çevrildi; haftalık takvim, Ctrl+K araması ve bildirimler API verisiyle çalışır hale getirildi.
- Sahte veri dosyası kaldırıldı. `StudioProvider` yalnızca bildirimleri (toast) tutar. Pencereler `createPortal` ile en üst katmanda açılır.

## Klasör yapısı
```
src/
  Layouts/DashboardLayout.jsx   ortak yerleşim (Sidebar + Toolbar + sayfa)
  pages/                        her ekran ayrı sayfa (MembersPage, BookingsPage, ReportsPage ...)
  components/                   tekrar kullanılan bileşenler (Sidebar, DataTable, ConfirmModal, ApiForms ...)
  api.js                        tüm API çağrıları tek servis dosyasında
  hooks/                        useApiData (yükleniyor/hata), useHashRoute (sayfa + parametre)
  utils/validate.js             form doğrulama (API'deki InputRules ile aynı kurallar)
```
- **Sayfa geçişi ve parametre:** adres `#sayfa` veya `#sayfa/parametre` biçimindedir. `#members/5` üye detayını açar; `5` değeri `useHashRoute.js` içinde okunur ve `App.jsx` tarafından `MemberDetailPage`'e gönderilir.
- **Silme akışı:** Sil -> `ConfirmModal` ("emin misin?") -> `api.deleteXxx` -> başarılıysa liste API'den yeniden okunur; hata olursa pencerede nedeni yazılır.

## Çalıştırma
1. API'yi başlatın (API reposundaki README): `dotnet run --launch-profile http` (http://localhost:5050).
2. Bu klasörde `.env.local` oluşturun: `VITE_API_URL=http://localhost:5050` (örnek: `.env.example`).
3. `npm install` ve `npm run dev`; tarayıcıda http://localhost:5173 açın.

Supabase ayarı yalnızca API tarafındadır (API README'sine bakın).

## Doğrulama ve test
- Boş veya geçersiz alanlar gönderilmeden formda engellenir ve nedeni gösterilir; API de aynı kuralları uygular ve 400/409 mesajı arayüzde gösterilir.
- Elle test: işlemi arayüzden yapın, F12 -> Network'te isteği görün, Swagger'da aynı işlemi deneyin, Supabase'de kaydı kontrol edin.
