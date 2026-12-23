import { useState } from "react";
import Modal from "./Modal.jsx";
import { errorLines } from "../api.js";

// Silme onayı. onConfirm hata fırlatırsa (ör. API 409: kayıt kullanımda) pencere kapanmaz, hata gösterilir.
export default function ConfirmModal({ title, text, confirmLabel = "Sil", onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState([]);
  const run = async () => {
    setBusy(true); setError([]);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(errorLines(err));
      setBusy(false);
    }
  };
  return (
    <Modal title={title} subtitle={text} onClose={onClose}>
      <div className="form">
        {error.map((l) => <p className="form-error" key={l}>{l}</p>)}
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Vazgeç</button>
          <button type="button" className="btn btn-danger" onClick={run} disabled={busy} autoFocus>{busy ? "Siliniyor…" : confirmLabel}</button>
        </div>
      </div>
    </Modal>
  );
}
