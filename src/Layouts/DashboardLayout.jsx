import SideBar from "../components/Sidebar.jsx";
import Toolbar from "../components/Toolbar.jsx";
import AppFooter from "../components/AppFooter.jsx";
import Toasts from "../components/Toasts.jsx";
import MemberDrawer from "../components/MemberDrawer.jsx";
import useSpotlight from "../hooks/useSpotlight.js";

// Layout dış çerçeveyi bilir: menü + üst çubuk + içerik + alt bilgi.
// Hangi sayfanın gösterileceğini bilmez, onu children olarak alır.
export default function DashboardLayout({ children, route }) {
  useSpotlight();
  return (
    <div className="dashboard panel-layout">
      <SideBar route={route} />
      <div className="panel-body">
        <Toolbar route={route} />
        <main>{children}</main>
        <AppFooter />
      </div>
      <MemberDrawer />
      <Toasts />
    </div>
  );
}
