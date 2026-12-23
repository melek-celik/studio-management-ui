import { navGroups } from "../data/navigation.js";
import { studio } from "../data/studioData.js";
import useStudio from "../state/useStudio.js";
import Icon from "./Icon.jsx";
import Logo from "./Logo.jsx";

// Ortak menü: tüm sayfalarda aynı kalır. Yeni sayfa için data/navigation.js düzenlenir.
export default function Sidebar({ route }) {
  const { waitlist } = useStudio();
  return (
    <nav className="sidebar" aria-label="Panel">
      <a className="brand" href="#home">
        <span className="brand-mark"><Logo size={32} /></span>
        <span className="brand-text">
          <strong>{studio.name}</strong>
          <small>Pilates & Hareket</small>
        </span>
      </a>

      {navGroups.map((group) => (
        <div className="nav-group" key={group.title}>
          <p className="nav-title">{group.title}</p>
          {group.items.map((item) => (
            <a key={item.id} href={`#${item.id}`} className={`nav-link tone-${item.tone}`}
              aria-current={route === item.id ? "page" : undefined}>
              <span className="nav-icon"><Icon name={item.icon} size={18} /></span>
              {item.label}
              {item.id === "waitlist" && waitlist.length > 0 && <span className="nav-count">{waitlist.length}</span>}
            </a>
          ))}
        </div>
      ))}

      <div className="sidebar-foot">
        <span className="avatar tone-accent">YÖ</span>
        <span>
          <strong>Yönetici</strong>
          <small>{studio.name}</small>
        </span>
      </div>
    </nav>
  );
}
