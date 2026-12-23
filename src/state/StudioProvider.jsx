import { useCallback, useMemo, useState } from 'react';
import StudioContext from './studioContext.js';

let counter = 0;

// Ortak durum yalnızca bildirimlerdir (toast). Üye, oturum, aidat gibi veriler API'den okunur.
export default function StudioProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const notify = useCallback((message, tone = 'mint') => {
    const id = `toast-${++counter}`;
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  const value = useMemo(() => ({ toasts, notify, dismissToast }), [toasts, notify, dismissToast]);
  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}
