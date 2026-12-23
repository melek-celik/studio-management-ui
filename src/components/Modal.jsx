import { useEffect } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon.jsx";

export function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export default function Modal({ title, subtitle, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Portal: pencere <body> altında çizilir; böylece uzun sayfalarda da ekranın ortasında açılır
  // (üst öğelerdeki animasyon/blur efektleri "fixed" konumu bozmaz).
  return createPortal(
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Kapat"><Icon name="x" size={18} /></button>
        <h2>{title}</h2>
        {subtitle && <p className="lead">{subtitle}</p>}
        {children}
      </div>
    </div>,
    document.body,
  );
}
