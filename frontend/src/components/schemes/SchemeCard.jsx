import { ArrowRight } from 'lucide-react';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';

/**
 * Reusable card for displaying a government welfare scheme summary.
 */
export default function SchemeCard({ scheme }) {
  return (
    <Card interactive className="portal-card">
      <div className="stack-sm">
        <div className="card-meta-row">
          <StatusBadge status="approved" label={scheme.benefit} />
          <span className="badge badge-neutral">{scheme.category}</span>
        </div>

        <h2 className="card-title" style={{ marginTop: '0.25rem' }}>
          {scheme.title}
        </h2>
        <span
          style={{
            fontSize: '0.82rem',
            fontWeight: 600,
            color: 'var(--color-secondary)',
          }}
        >
          {scheme.ministry} • {scheme.audience}
        </span>
        <p className="card-muted">{scheme.summary}</p>
      </div>

      <div className="card-actions-row">
        <Button to={`/schemes/${scheme.id}`} variant="primary" size="sm">
          <span>View Scheme Details</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
