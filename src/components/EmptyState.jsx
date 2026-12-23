import Icon from "./Icon.jsx";

export default function EmptyState({ icon = "search", title, text }) {
  return (
    <div className="empty">
      <span className="empty-icon"><Icon name={icon} size={26} /></span>
      <strong>{title}</strong>
      {text && <p>{text}</p>}
    </div>
  );
}
