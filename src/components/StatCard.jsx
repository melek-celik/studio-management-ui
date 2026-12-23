import useCountUp from "../hooks/useCountUp.js";
import Icon from "./Icon.jsx";

// label ve value props olarak gelir. icon, tone ve hint isteğe bağlı süslerdir.
// semantic=true ise kart kendi tonunu korur (örn. ödendi=yeşil, gecikti=kırmızı); aksi halde vurgu rengini kullanır.
export default function StatCard({ label, value, icon = "grid", tone = "accent", hint, semantic = false }) {
  const shown = useCountUp(value);
  return (
    <article className={`tone-${tone}${semantic ? " semantic" : ""}`}>
      <span className="stat-icon"><Icon name={icon} size={22} /></span>
      <p>{label}</p>
      <strong>{shown}</strong>
      {hint && <small>{hint}</small>}
    </article>
  );
}
