import { useEffect, useRef, useState } from "react";
import useStudio from "../state/useStudio.js";
import Icon from "./Icon.jsx";

// Akıllı bildirimler: state/StudioProvider.jsx içinde veriden otomatik üretilir (geciken aidat, dolu oturum...).
export default function NotificationBell() {
  const { alerts } = useStudio();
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

  return (
    <div className="bell-wrap" ref={ref}>
      <button type="button" className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label="Bildirimler" aria-expanded={open}>
        <Icon name="bell" size={18} />
        {alerts.length > 0 && <span className="bell-badge">{alerts.length}</span>}
      </button>
      {open && (
        <div className="notif" role="dialog" aria-label="Bildirimler">
          <div className="notif-head"><strong>Bildirimler</strong><span className="pill">{alerts.length} yeni</span></div>
          {alerts.length === 0 && <p className="muted notif-empty">Her şey yolunda, bekleyen uyarı yok.</p>}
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
