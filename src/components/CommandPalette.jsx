import { useEffect, useRef, useState } from "react";
import { navItems } from "../data/navigation.js";
import useStudio from "../state/useStudio.js";
import Icon from "./Icon.jsx";

// Ctrl+K ile açılan hızlı arama: sayfalar, üyeler, eğitmenler ve ders türleri tek yerden bulunur.
export default function CommandPalette({ onClose }) {
  const { members, trainers, lessonTypes, openProfile } = useStudio();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const q = query.trim().toLocaleLowerCase("tr-TR");
  const match = (text) => text.toLocaleLowerCase("tr-TR").includes(q);
  const go = (hash) => () => { window.location.hash = hash; };

  const items = [
    ...navItems.filter((i) => !q || match(i.label)).map((i) => ({ key: `p-${i.id}`, group: "Sayfalar", label: i.label, hint: "Sayfaya git", icon: i.icon, tone: i.tone, run: go(i.id) })),
    ...(q ? members.filter((m) => match(m.name)).slice(0, 5).map((m) => ({ key: m.id, group: "Üyeler", label: m.name, hint: "Profili aç", icon: "user", tone: "coral", run: () => openProfile(m.id) })) : []),
    ...(q ? trainers.filter((t) => match(t.name) || match(t.specialty)).slice(0, 3).map((t) => ({ key: t.id, group: "Eğitmenler", label: t.name, hint: t.specialty, icon: "user", tone: "pink", run: go("trainers") })) : []),
    ...(q ? lessonTypes.filter((l) => match(l.name)).slice(0, 3).map((l) => ({ key: l.id, group: "Ders türleri", label: l.name, hint: `${l.duration} dk`, icon: "book", tone: l.tone, run: go("lessons") })) : []),
  ].slice(0, 9);

  const choose = (item) => { item.run(); onClose(); };
  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(i + 1, items.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && items[index]) choose(items[index]);
    else if (e.key === "Escape") onClose();
  };

  return (
    <div className="overlay palette-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Hızlı arama">
        <label className="palette-input">
          <Icon name="search" size={20} />
          <input ref={inputRef} value={query} onChange={(e) => { setQuery(e.target.value); setIndex(0); }} onKeyDown={onKey}
            placeholder="Sayfa, üye, eğitmen veya ders ara…" />
          <kbd>Esc</kbd>
        </label>
        <ul className="palette-list">
          {items.map((it, i) => (
            <li key={it.key}>
              {(i === 0 || items[i - 1].group !== it.group) && <p className="palette-group">{it.group}</p>}
              <button type="button" className={`pal-item tone-${it.tone} ${i === index ? "active" : ""}`}
                onMouseEnter={() => setIndex(i)} onClick={() => choose(it)}>
                <span className="news-icon"><Icon name={it.icon} size={16} /></span>
                <span className="pal-label">{it.label}</span>
                <small>{it.hint}</small>
              </button>
            </li>
          ))}
          {items.length === 0 && <li className="muted palette-empty">Sonuç bulunamadı.</li>}
        </ul>
        <div className="palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> gez</span><span><kbd>Enter</kbd> aç</span></div>
      </div>
    </div>
  );
}
