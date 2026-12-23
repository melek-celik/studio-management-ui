import { useEffect, useState } from 'react';

// Açık / koyu görünüm. Seçim tarayıcıda hatırlanır, <html data-theme="light|dark"> olarak yazılır.
export default function useTheme() {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('mode') === 'light' ? 'light' : 'dark'; } catch { return 'dark'; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('mode', theme); } catch { /* sorun değil */ }
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}
