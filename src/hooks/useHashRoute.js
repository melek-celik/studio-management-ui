import { useEffect, useState } from 'react';

// Eski bağlantılar (#overview, #program) yeni sayfalara yönlenir.
const alias = { overview: 'home', program: 'schedule', '': 'home' };
const read = () => {
  const raw = window.location.hash.replace('#', '').split('?')[0];
  return alias[raw] ?? raw;
};

export default function useHashRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => {
      setRoute(read());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
