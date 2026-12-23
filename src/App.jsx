import './App.css';
import DashboardLayout from './Layouts/DashboardLayout.jsx';
import StudioProvider from './state/StudioProvider.jsx';
import useHashRoute from './hooks/useHashRoute.js';
import HomePage from './pages/HomePage.jsx';
import SchedulePage from './pages/SchedulePage.jsx';
import MembersPage from './pages/MembersPage.jsx';
import BookingsPage from './pages/BookingsPage.jsx';
import PaymentsPage from './pages/PaymentsPage.jsx';
import WaitlistPage from './pages/WaitlistPage.jsx';
import RoomsPage from './pages/RoomsPage.jsx';
import TrainersPage from './pages/TrainersPage.jsx';
import LessonTypesPage from './pages/LessonTypesPage.jsx';
import EquipmentPage from './pages/EquipmentPage.jsx';
import AnnouncementsPage from './pages/AnnouncementsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import MemberDetailPage from './pages/MemberDetailPage.jsx';

// URL'deki #adres hangi sayfanın gösterileceğini belirler.
const pages = {
  home: HomePage,
  schedule: SchedulePage,
  members: MembersPage,
  bookings: BookingsPage,
  payments: PaymentsPage,
  waitlist: WaitlistPage,
  rooms: RoomsPage,
  trainers: TrainersPage,
  lessons: LessonTypesPage,
  equipment: EquipmentPage,
  announcements: AnnouncementsPage,
  reports: ReportsPage,
};

export default function App() {
  const { name, param } = useHashRoute();
  const current = name in pages ? name : 'home';
  const Page = pages[current];
  // #members/5 adresi üye detay sayfasını açar; memberId URL'deki "5" değerinden gelir (useHashRoute).
  const content = current === 'members' && param ? <MemberDetailPage memberId={Number(param)} /> : <Page />;

  return (
    <StudioProvider>
      <DashboardLayout route={current}>
        <div className="page" key={current}>{content}</div>
      </DashboardLayout>
    </StudioProvider>
  );
}
