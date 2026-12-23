import { useEffect } from 'react';

// İmleç bir kartın üzerinde gezerken konumunu CSS değişkeni olarak karta yazar.
// CSS tarafı bu değişkenle kartın içinde yumuşak bir ışık noktası çizer.
export default function useSpotlight() {
  useEffect(() => {
    const move = (e) => {
      const card = e.target.closest?.('.card, .stats article, .info-card, .news-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);
}
