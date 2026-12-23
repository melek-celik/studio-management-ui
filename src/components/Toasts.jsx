import useStudio from "../state/useStudio.js";
import Icon from "./Icon.jsx";

export default function Toasts() {
  const { toasts, dismissToast } = useStudio();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast tone-${t.tone}`}>
          <span className="toast-dot"><Icon name="check" size={14} /></span>
          {t.message}
          <button type="button" onClick={() => dismissToast(t.id)} aria-label="Kapat"><Icon name="x" size={14} /></button>
        </div>
      ))}
    </div>
  );
}
