import { useEffect, useState } from 'react';

// Eski bağlantılar (#overview, #program) yeni sayfalara yönlenir.
const alias = { overview: 'home', program: 'schedule', '': 'home' };

// Adres biçimi: #sayfa veya #sayfa/parametre. Örnek: #members/5 -> { name: 'members', param: '5' }.
// Üye kimliği (5) bu fonksiyondan çıkar; App.jsx onu MemberDetailPage'e memberId olarak gönderir.
const read = () => {
  const raw = window.location.hash.replace('#', '').split('?')[0];
  const [name, param] = raw.split('/');
  return { name: alias[name] ?? name, param: param ?? null };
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
