/**
 * Standard rounded e-governance surface card.
 */
export default function Card({
  title,
  subtitle,
  interactive = false,
  className = '',
  children,
  ...props
}) {
  const classes = ['card', interactive ? 'card-interactive' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <section className={classes} {...props}>
      {title && <h2 className="card-title">{title}</h2>}
      {subtitle && <p className="card-muted">{subtitle}</p>}
      {children}
    </section>
  );
}
