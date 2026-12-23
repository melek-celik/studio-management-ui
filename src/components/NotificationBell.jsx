import { useEffect, useRef, useState } from "react";
import { api } from "../api.js";
import useApiData from "../hooks/useApiData.js";
import Icon from "./Icon.jsx";

const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
const plus = (days) => new Date(Date.now() + days * 86400000).toLocaleDateString("sv-SE");

// Akıllı bildirimler: bekleyen aidat, dolu oturum, bekleme listesi ve ekipman durumu API'den okunup üretilir.
export default function NotificationBell() {
  const res = useApiData(() => Promise.all([api.collections("monthly", today()), api.occupancy(), api.equipment()]));
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    window.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); window.removeEventListener("keydown", esc); };
  }, [open]);

  const alerts = [];
  if (res.data) {
    const [month, occupancy, equipment] = res.data;
    if (month.pendingCount) alerts.push({ id: "dues", tone: "amber", icon: "wallet", href: "#payments", title: `${month.pendingCount} aidat bekliyor`, text: `Toplam ${month.pending.toLocaleString("tr-TR")} TRY ödenmemiş` });
    const waiting = occupancy.reduce((n, o) => n + o.waitlisted, 0);
    if (waiting) alerts.push({ id: "wait", tone: "pink", icon: "hourglass", href: "#waitlist", title: `${waiting} üye bekleme listesinde`, text: "Yer açılınca sıradaki üye otomatik kayda alınır." });
    const full = occupancy.filter((o) => o.registered >= o.capacity);
    if (full.length) alerts.push({ id: "full", tone: "amber", icon: "calendar", href: "#schedule", title: `${full.length} oturum tamamen dolu`, text: full.slice(0, 2).map((o) => `${o.time.replace(".", ":")} ${o.lesson}`).join(", ") });
    const broken = equipment.filter((e) => e.status === "Arızalı");
    if (broken.length) alerts.push({ id: "broken", tone: "coral", icon: "alert", href: "#equipment", title: `${broken.length} ekipman arızalı`, text: broken.map((e) => `${e.name} (${e.room})`).join(", ") });
    const soon = equipment.filter((e) => e.status === "Çalışıyor" && e.nextService <= plus(30));
    if (soon.length) alerts.push({ id: "service", tone: "sky", icon: "wrench", href: "#equipment", title: `${soon.length} ekipmanın bakımı yaklaşıyor`, text: soon.map((e) => e.name).join(", ") });
  }

  return (
    <div className="bell-wrap" ref={ref}>
      <button type="button" className="icon-btn" onClick={() => { if (!open) res.reload(); setOpen((o) => !o); }} aria-label="Bildirimler" aria-expanded={open}>
        <Icon name="bell" size={18} />
        {alerts.length > 0 && <span className="bell-badge">{alerts.length}</span>}
      </button>
      {open && (
        <div className="notif" role="dialog" aria-label="Bildirimler">
          <div className="notif-head"><strong>Bildirimler</strong><span className="pill">{alerts.length} yeni</span></div>
          {!res.data && <p className="muted notif-empty">{res.error ? "Bildirimler alınamadı." : "Yükleniyor…"}</p>}
          {res.data && alerts.length === 0 && <p className="muted notif-empty">Her şey yolunda, bekleyen uyarı yok.</p>}
          <ul>
            {alerts.map((a) => (
              <li key={a.id}>
                <a href={a.href} className={`tone-${a.tone}`} onClick={() => setOpen(false)}>
                  <span className="news-icon"><Icon name={a.icon} size={16} /></span>
                  <span><strong>{a.title}</strong><small>{a.text}</small></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
