import { Clock, Sparkles } from 'lucide-react';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';

/**
 * Reusable card for displaying a government service summary or Smart Search result.
 */
export default function ServiceCard({ service }) {
  return (
    <Card interactive className="portal-card">
      <div className="stack-sm">
        <div className="card-meta-row">
          <StatusBadge status="info" label={service.category} />
          {service.relevanceScore !== undefined && service.matchReason ? (
            <StatusBadge
              status="approved"
              label={`${service.relevanceScore}% Match`}
            />
          ) : (
            <span
              className="card-muted"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                fontSize: '0.8rem',
              }}
            >
              <Clock size={13} aria-hidden="true" />
              {service.sla}
            </span>
          )}
        </div>

        <h2 className="card-title" style={{ marginTop: '0.25rem' }}>
          {service.title}
        </h2>
        <span
          style={{
            fontSize: '0.82rem',
            fontWeight: 600,
            color: 'var(--color-secondary)',
          }}
        >
          {service.department}
        </span>
        <p className="card-muted">
          {service.shortDescription || service.eligibility}
        </p>

        {service.matchReason && (
          <span
            style={{
              fontSize: '0.78rem',
              color: 'var(--color-green)',
              fontWeight: 500,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
            }}
          >
            <Sparkles size={13} aria-hidden="true" />
            {service.matchReason}
          </span>
        )}
      </div>

      <div className="card-actions-row">
        <Button to={`/services/${service.id}`} variant="secondary" size="sm">
          View Details
        </Button>
        <Button to={`/citizen/apply/${service.id}`} variant="primary" size="sm">
          Apply Now
        </Button>
        <span
          className="card-muted"
          style={{ marginLeft: 'auto', fontSize: '0.8rem', fontWeight: 600 }}
        >
          {service.fee}
        </span>
      </div>
    </Card>
  );
}
