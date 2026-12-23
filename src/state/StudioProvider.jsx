import { useCallback, useMemo, useState } from 'react';
import StudioContext from './studioContext.js';
import * as seed from '../data/studioData.js';
import { DAYS_SHORT } from '../utils/format.js';

let counter = 100;
const uid = (prefix) => `${prefix}-${++counter}`;
const plans = seed.plans;   // üyelik türleri sabit (fiyat yok)
const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
const byDayTime = (a, b) => a.day - b.day || a.time.localeCompare(b.time);
const isoDay = (offset = 0) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);

export default function StudioProvider({ children }) {
  const [rooms, setRooms] = useState(seed.rooms);
  const [trainers, setTrainers] = useState(seed.trainers);
  const [members, setMembers] = useState(seed.members);
  const [lessonTypes, setLessonTypes] = useState(seed.lessonTypes);
  const [sessions, setSessions] = useState(seed.sessions);
  const [bookings, setBookings] = useState(seed.bookings);
  const [payments, setPayments] = useState(seed.payments);
  const [equipment, setEquipment] = useState(seed.equipment);
  const [announcements, setAnnouncements] = useState(seed.announcements);
  const [waitlist, setWaitlist] = useState(seed.waitlist);
  const [promoted, setPromoted] = useState(0);   // listeden derse alınan üye sayısı
  const [toasts, setToasts] = useState([]);
  const [profileId, setProfileId] = useState(null);   // açık üye profili

  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const notify = useCallback((message, tone = 'mint') => {
    const id = uid('toast');
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const value = useMemo(() => {
    const roomBy = byId(rooms);
    const trainerBy = byId(trainers);
    const lessonBy = byId(lessonTypes);
    const memberBy = byId(members);
    const planBy = byId(plans);

    // Her oturum için dolu koltuk sayısı (iptaller sayılmaz)
    const bookedCount = {};
    bookings.forEach((b) => {
      if (b.status !== 'İptal') bookedCount[b.sessionId] = (bookedCount[b.sessionId] || 0) + 1;
    });

    // Her oturum için sıra bekleyen sayısı
    const waitCount = {};
    waitlist.forEach((w) => { waitCount[w.sessionId] = (waitCount[w.sessionId] || 0) + 1; });

    // Ham oturum kaydını ekranda kullanılacak okunur hale getirir
    const describedSessions = sessions
      .map((s) => ({
        ...s,
        lesson: lessonBy[s.lessonId].name,
        lessonTone: lessonBy[s.lessonId].tone,
        room: roomBy[s.roomId].name,
        trainer: trainerBy[s.trainerId].name,
        capacity: roomBy[s.roomId].capacity,
        booked: bookedCount[s.id] || 0,
        waiting: waitCount[s.id] || 0,
      }))
      .sort(byDayTime);
    const sessionBy = byId(describedSessions);

    const describedBookings = bookings
      .map((b) => {
        const s = sessionBy[b.sessionId];
        return { ...b, memberName: memberBy[b.memberId].name, day: s.day, time: s.time, lesson: s.lesson, lessonTone: s.lessonTone, room: s.room };
      })
      .sort(byDayTime);

    const describedPayments = payments.map((p) => ({
      ...p, memberName: memberBy[p.memberId].name, planName: planBy[memberBy[p.memberId].planId].name,
    }));

    // Bekleme listesi: oturum bilgisi + sıra numarası eklenir (eklenme zamanına göre)
    const describedWaitlist = [...waitlist]
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((w, _i, all) => {
        const s = sessionBy[w.sessionId];
        const position = all.filter((x) => x.sessionId === w.sessionId && x.createdAt <= w.createdAt).length;
        return { ...w, position, memberName: memberBy[w.memberId].name, day: s.day, time: s.time, lesson: s.lesson, lessonTone: s.lessonTone, room: s.room };
      });

    const describedEquipment = equipment.map((e) => ({ ...e, room: roomBy[e.roomId].name }));

    // ---- Üye sadakat seviyesi: katıldığı / onaylı dersler sayılır ----
    const visits = {};
    bookings.forEach((b) => {
      if (b.status === 'Katıldı' || b.status === 'Onaylı') visits[b.memberId] = (visits[b.memberId] || 0) + 1;
    });
    const loyaltyOf = (id) => {
      const v = visits[id] || 0;
      if (v >= 7) return { name: 'Sadık', tone: 'pink', visits: v, next: null };
      if (v >= 4) return { name: 'Düzenli', tone: 'accent', visits: v, next: 7 };
      return { name: 'Yeni', tone: 'sky', visits: v, next: 4 };
    };

    // ---- Akıllı bildirimler: veriden otomatik üretilir ----
    const alerts = [];
    const late = describedPayments.filter((p) => p.status === 'Gecikti');
    if (late.length) alerts.push({ id: 'late', tone: 'coral', icon: 'wallet', href: '#payments', title: `${late.length} aidat gecikti`, text: `${late.slice(0, 2).map((p) => p.memberName).join(', ')}${late.length > 2 ? ' ve diğerleri' : ''}` });
    const broken = describedEquipment.filter((e) => e.status === 'Arızalı');
    if (broken.length) alerts.push({ id: 'broken', tone: 'coral', icon: 'alert', href: '#equipment', title: `${broken.length} ekipman arızalı`, text: broken.map((e) => `${e.name} (${e.room})`).join(', ') });
    const full = describedSessions.filter((s) => s.booked >= s.capacity);
    if (waitlist.length) alerts.push({ id: 'waitlist', tone: 'pink', icon: 'hourglass', href: '#waitlist', title: `${waitlist.length} üye bekleme listesinde`, text: 'Yer açılınca sıradaki üye otomatik derse alınır.' });
    if (full.length) alerts.push({ id: 'full', tone: 'amber', icon: 'calendar', href: '#waitlist', title: `${full.length} oturum tamamen dolu`, text: full.slice(0, 2).map((s) => `${DAYS_SHORT[s.day]} ${s.time} ${s.lesson}`).join(', ') });
    const lowCredit = members.filter((m) => m.status === 'Aktif' && m.credits !== null && m.credits <= 1);
    if (lowCredit.length) alerts.push({ id: 'credit', tone: 'amber', icon: 'users', href: '#members', title: `${lowCredit.length} üyenin ders hakkı bitmek üzere`, text: lowCredit.slice(0, 3).map((m) => m.name).join(', ') });
    const soon = describedEquipment.filter((e) => e.status === 'Çalışıyor' && e.nextService <= isoDay(30));
    if (soon.length) alerts.push({ id: 'service', tone: 'sky', icon: 'wrench', href: '#equipment', title: `${soon.length} ekipmanın bakımı yaklaşıyor`, text: soon.map((e) => e.name).join(', ') });
    const waiting = describedBookings.filter((b) => b.status === 'Beklemede').length;
    if (waiting) alerts.push({ id: 'waiting', tone: 'accent', icon: 'check', href: '#bookings', title: `${waiting} rezervasyon onay bekliyor`, text: 'Rezervasyonlar sayfasından durumu değiştirebilirsiniz.' });

    // ---- Ekleme / güncelleme işlemleri ----
    const addRoom = (d) => {
      setRooms((l) => [...l, { id: uid('r'), name: d.name.trim(), capacity: Number(d.capacity), equipment: d.equipment.trim() || '—' }]);
      notify(`Yeni salon eklendi: ${d.name}`);
    };
    const addTrainer = (d) => {
      setTrainers((l) => [...l, { id: uid('t'), name: d.name.trim(), specialty: d.specialty.trim(), phone: d.phone.trim() || '—' }]);
      notify(`Yeni eğitmen eklendi: ${d.name}`);
    };
    const addLessonType = (d) => {
      setLessonTypes((l) => [...l, { id: uid('l'), name: d.name.trim(), duration: Number(d.duration), level: d.level, tone: d.tone, description: d.description.trim() || 'Açıklama eklenmedi.' }]);
      notify(`Yeni ders türü eklendi: ${d.name}`);
    };
    const addMember = (d) => {
      const plan = planBy[d.planId];
      const id = uid('m');
      setMembers((l) => [...l, { id, name: d.name.trim(), phone: d.phone.trim() || '—', planId: plan.id, credits: plan.lessons, joined: isoDay(0), status: 'Aktif' }]);
      setPayments((l) => [...l, { id: uid('pay'), memberId: id, due: isoDay(7), status: 'Bekliyor', method: null }]);
      notify(`Yeni üye eklendi: ${d.name}`);
    };
    const addSession = (d) => {
      setSessions((l) => [...l, { id: uid('s'), day: Number(d.day), time: d.time, lessonId: d.lessonId, roomId: d.roomId, trainerId: d.trainerId }]);
      notify('Yeni oturum programa eklendi');
    };
    const addBooking = (d) => {
      const s = sessionBy[d.sessionId];
      if (bookings.some((b) => b.sessionId === d.sessionId && b.memberId === d.memberId && b.status !== 'İptal')) return 'Bu üye zaten bu derse kayıtlı.';
      if (s.booked >= s.capacity) return 'Bu oturumun kontenjanı dolu.';
      setBookings((l) => [...l, { id: uid('b'), sessionId: d.sessionId, memberId: d.memberId, status: 'Onaylı' }]);
      notify(`${memberBy[d.memberId].name} derse kaydedildi`);
      return null;
    };
    // İptal edilen rezervasyon bir yer açar: sıradaki aktif üye otomatik derse alınır.
    const setBookingStatus = (id, status) => {
      const b = bookings.find((x) => x.id === id);
      if (!b) return;
      const s = sessionBy[b.sessionId];
      if (b.status === 'İptal' && status !== 'İptal' && s.booked >= s.capacity) {
        notify('Bu oturumun kontenjanı dolu, rezervasyon geri alınamadı', 'amber');
        return;
      }
      setBookings((l) => l.map((x) => (x.id === id ? { ...x, status } : x)));
      if (status === 'İptal' && b.status !== 'İptal') {
        const next = describedWaitlist.find((w) => w.sessionId === b.sessionId && memberBy[w.memberId].status === 'Aktif');
        if (next) {
          setBookings((l) => [...l, { id: uid('b'), sessionId: b.sessionId, memberId: next.memberId, status: 'Onaylı' }]);
          setWaitlist((l) => l.filter((w) => w.id !== next.id));
          setPromoted((n) => n + 1);
          notify(`${next.memberName} bekleme listesinden ${s.lesson} dersine alındı`, 'accent');
        }
      }
    };
    const joinWaitlist = (d) => {
      const s = sessionBy[d.sessionId];
      if (s.booked < s.capacity) return 'Bu oturumda boş yer var, doğrudan rezervasyon oluşturabilirsiniz.';
      if (bookings.some((b) => b.sessionId === d.sessionId && b.memberId === d.memberId && b.status !== 'İptal')) return 'Bu üye zaten bu derse kayıtlı.';
      if (waitlist.some((w) => w.sessionId === d.sessionId && w.memberId === d.memberId)) return 'Bu üye zaten bekleme listesinde.';
      setWaitlist((l) => [...l, { id: uid('w'), sessionId: d.sessionId, memberId: d.memberId, createdAt: new Date().toISOString() }]);
      notify(`${memberBy[d.memberId].name} bekleme listesine eklendi`, 'accent');
      return null;
    };
    const leaveWaitlist = (id) => {
      setWaitlist((l) => l.filter((w) => w.id !== id));
      notify('Üye bekleme listesinden çıkarıldı', 'amber');
    };
    const promoteWaiting = (id) => {
      const w = waitlist.find((x) => x.id === id);
      const s = sessionBy[w.sessionId];
      if (s.booked >= s.capacity) { notify('Bu oturumda henüz boş yer yok', 'amber'); return; }
      setBookings((l) => [...l, { id: uid('b'), sessionId: w.sessionId, memberId: w.memberId, status: 'Onaylı' }]);
      setWaitlist((l) => l.filter((x) => x.id !== id));
      setPromoted((n) => n + 1);
      notify(`${memberBy[w.memberId].name} derse alındı`, 'accent');
    };
    const toggleMemberStatus = (id) => {
      setMembers((l) => l.map((m) => (m.id === id ? { ...m, status: m.status === 'Aktif' ? 'Donduruldu' : 'Aktif' } : m)));
    };
    const markPaid = (id) => {
      setPayments((l) => l.map((p) => (p.id === id ? { ...p, status: 'Ödendi', method: 'Havale' } : p)));
      notify('Aidat ödendi olarak işaretlendi');
    };
    const addEquipment = (d) => {
      setEquipment((l) => [...l, { id: uid('e'), name: d.name.trim(), roomId: d.roomId, qty: Number(d.qty), status: 'Çalışıyor', lastService: isoDay(0), nextService: isoDay(90) }]);
      notify(`Ekipman eklendi: ${d.name}`);
    };
    const removeEquipment = (id) => {
      setEquipment((l) => l.filter((e) => e.id !== id));
      notify('Ekipman silindi', 'coral');
    };
    const setEquipmentStatus = (id, status) => {
      setEquipment((l) => l.map((e) => (e.id === id ? { ...e, status, ...(status === 'Çalışıyor' ? { lastService: isoDay(0), nextService: isoDay(90) } : {}) } : e)));
      notify(status === 'Çalışıyor' ? 'Ekipman tekrar kullanıma alındı' : `Ekipman durumu: ${status}`, status === 'Çalışıyor' ? 'mint' : 'amber');
    };
    const addAnnouncement = (d) => {
      setAnnouncements((l) => [{ id: uid('a'), title: d.title.trim(), text: d.text.trim(), tag: d.tag, date: isoDay(0), pinned: false }, ...l]);
      notify('Duyuru yayınlandı');
    };
    const togglePin = (id) => setAnnouncements((l) => l.map((a) => (a.id === id ? { ...a, pinned: !a.pinned } : a)));
    const removeAnnouncement = (id) => {
      setAnnouncements((l) => l.filter((a) => a.id !== id));
      notify('Duyuru silindi', 'coral');
    };

    return {
      rooms, trainers, members, lessonTypes, plans, equipment: describedEquipment, announcements,
      sessions: describedSessions, bookings: describedBookings, payments: describedPayments,
      roomBy, trainerBy, memberBy, planBy, lessonBy,
      addRoom, addTrainer, addLessonType, addMember, addSession, addBooking,
      setBookingStatus, toggleMemberStatus, markPaid,
      waitlist: describedWaitlist, promoted, joinWaitlist, leaveWaitlist, promoteWaiting,
      addEquipment, removeEquipment, setEquipmentStatus, addAnnouncement, togglePin, removeAnnouncement,
      loyaltyOf, alerts, profileId, openProfile: setProfileId, closeProfile: () => setProfileId(null),
      toasts, notify, dismissToast,
    };
  }, [rooms, trainers, members, lessonTypes, sessions, bookings, payments, equipment, announcements, waitlist, promoted, toasts, profileId, notify, dismissToast]);

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}
