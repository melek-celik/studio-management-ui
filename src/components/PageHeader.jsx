export default function PageHeader({ eyebrow, title, text, actions, tone = "accent" }) {
  return (
    <section className={`page-header tone-${tone}`}>
      <div>
        {eyebrow && <p className="kicker">{eyebrow}</p>}
        <h2>{title}</h2>
        {text && <p className="lead">{text}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </section>
  );
}
