import { useEffect, useState } from 'react';

// Sayıyı 0'dan hedefe doğru akıtır. Hareket azaltma tercihi açıksa anında gösterir.
export default function useCountUp(target, duration = 700) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (typeof target !== 'number') return undefined;
    const d = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : duration;
    let raf;
    let start;
    const tick = (t) => {
      start ??= t;
      const p = d === 0 ? 1 : Math.min((t - start) / d, 1);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return typeof target === 'number' ? n : target;
}
