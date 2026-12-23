import { useEffect, useState } from "react";
import { studio } from "../data/studioData.js";
import { navItems } from "../data/navigation.js";
import { longDate } from "../utils/format.js";
import useTheme from "../hooks/useTheme.js";
import Icon from "./Icon.jsx";
import NotificationBell from "./NotificationBell.jsx";

import CommandPalette from "./CommandPalette.jsx";

// Üst çubuk: başlık + hızlı arama (Ctrl+K) + bildirim zili + tarih + açık/koyu görünüm.
export default function Toolbar({ route }) {
  const [theme, toggleTheme] = useTheme();
  const [palette, setPalette] = useState(false);
  const label = navItems.find((i) => i.id === route)?.label;

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="toolbar">
      <div>
        <p className="crumb">{studio.name} <span>/</span> {label}</p>
        <h1>Yönetim Paneli</h1>
      </div>
      <div className="toolbar-right">
        <button type="button" className="search-btn" onClick={() => setPalette(true)}>
          <Icon name="search" size={16} /><span>Ara…</span>
        </button>
        <NotificationBell />
        <span className="date-chip"><Icon name="calendar" size={16} />{longDate()}</span>
        <button type="button" className="icon-btn" onClick={toggleTheme}
          aria-label={theme === "dark" ? "Açık görünüme geç" : "Koyu görünüme geç"}>
          <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
        </button>
      </div>
      {palette && <CommandPalette onClose={() => setPalette(false)} />}
    </header>
  );
}
