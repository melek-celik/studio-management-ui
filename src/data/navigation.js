// Sol menü buradan üretilir. Yeni sayfa eklemek için: buraya satır + App.jsx içindeki pages listesine ekleme.
export const navGroups = [
  {
    title: "Günlük işler",
    items: [
      { id: "home", label: "Genel Bakış", icon: "grid", tone: "accent" },
      { id: "schedule", label: "Ders Programı", icon: "calendar", tone: "sky" },
      { id: "members", label: "Üyeler", icon: "users", tone: "coral" },
      { id: "bookings", label: "Ders Kayıtları", icon: "check", tone: "mint" },
      { id: "waitlist", label: "Bekleme Listesi", icon: "hourglass", tone: "pink" },
      { id: "payments", label: "Aidatlar", icon: "wallet", tone: "amber" },
    ],
  },
  {
    title: "Stüdyo ayarları",
    items: [
      { id: "rooms", label: "Salonlar", icon: "door", tone: "accent" },
      { id: "trainers", label: "Eğitmenler", icon: "user", tone: "pink" },
      { id: "lessons", label: "Ders Türleri", icon: "book", tone: "sky" },
    ],
  },
  {
    title: "Operasyon",
    items: [
      { id: "equipment", label: "Ekipman", icon: "wrench", tone: "mint" },
      { id: "announcements", label: "Duyurular", icon: "megaphone", tone: "coral" },
      { id: "reports", label: "Raporlar", icon: "chart", tone: "pink" },
    ],
  },
];

export const navItems = navGroups.flatMap((g) => g.items);
