/**
 * Reusable section heading with eyebrow, title, subtitle, and optional CTA action.
 */
export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
  titleId,
}) {
  return (
    <div className="section-header">
      <div>
        {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
        <h2 id={titleId} className="section-title">
          {title}
        </h2>
        {subtitle && <p className="section-subtitle">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
