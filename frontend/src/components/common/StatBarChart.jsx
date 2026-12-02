/**
 * Accessible horizontal bar chart rendered purely with HTML/CSS for Analytics.
 */
export default function StatBarChart({ items = [], barColor = 'var(--color-primary)' }) {
  const maxValue = Math.max(1, ...items.map((item) => item.value));

  return (
    <div className="stack-sm">
      {items.map((item) => {
        const percent = Math.round((item.value / maxValue) * 100);
        return (
          <div key={item.label} className="stack-sm" style={{ gap: '0.25rem' }}>
            <div className="card-meta-row" style={{ fontSize: '0.86rem' }}>
              <span>{item.label}</span>
              <strong style={{ fontVariantNumeric: 'tabular-nums' }}>
                {item.value}
              </strong>
            </div>
            <div
              style={{
                height: '10px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--color-bg-muted)',
                overflow: 'hidden',
              }}
              aria-hidden="true"
            >
              <div
                style={{
                  width: `${percent}%`,
                  height: '100%',
                  backgroundColor: item.color || barColor,
                  borderRadius: 'var(--radius-pill)',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
