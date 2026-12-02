import { ArrowRight, Sparkles } from 'lucide-react';
import { FEATURED_SCHEMES } from '../../data/homeData';
import SectionHeader from '../common/SectionHeader';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';

/**
 * Government welfare schemes showcase with benefit highlights and eligibility actions.
 */
export default function SchemesSection() {
  return (
    <section
      className="section-block section-block-tinted"
      aria-labelledby="schemes-heading"
    >
      <div className="container">
        <SectionHeader
          titleId="schemes-heading"
          eyebrow="Welfare & Subsidies"
          title="Featured Government Schemes"
          subtitle="Explore financial aid, scholarships, and subsidies—or let SmartGov AI match schemes to your profile."
          action={
            <Button to="/schemes" variant="primary" size="sm">
              <span>Browse All Schemes</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Button>
          }
        />

        <div className="grid-3">
          {FEATURED_SCHEMES.map((scheme) => (
            <Card key={scheme.id} interactive className="portal-card">
              <div className="stack-sm">
                <div className="card-meta-row">
                  <StatusBadge status="approved" label={scheme.benefit} />
                  <span className="badge badge-neutral">{scheme.audience}</span>
                </div>

                <h3 className="card-title" style={{ marginTop: '0.25rem' }}>
                  {scheme.title}
                </h3>
                <span
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: 'var(--color-secondary)',
                  }}
                >
                  {scheme.ministry}
                </span>
                <p className="card-muted">{scheme.summary}</p>
              </div>

              <div className="card-actions-row">
                <Button
                  to={`/schemes/${scheme.id}`}
                  variant="outline"
                  size="sm"
                >
                  View Scheme
                </Button>
                <Button
                  to="/schemes/recommend"
                  variant="secondary"
                  size="sm"
                >
                  <Sparkles size={14} aria-hidden="true" />
                  <span>Check Eligibility</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
