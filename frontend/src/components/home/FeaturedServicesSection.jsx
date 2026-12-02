import { ArrowRight, Clock } from 'lucide-react';
import { FEATURED_SERVICES } from '../../data/homeData';
import SectionHeader from '../common/SectionHeader';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';

/**
 * Featured government services grid with SLA badges and direct application links.
 */
export default function FeaturedServicesSection() {
  return (
    <section className="section-block" aria-labelledby="featured-services-heading">
      <div className="container">
        <SectionHeader
          titleId="featured-services-heading"
          eyebrow="Citizen Services"
          title="Most Requested Public Services"
          subtitle="Apply online in minutes with clear document checklists and guaranteed department turnaround times."
          action={
            <Button to="/services" variant="outline" size="sm">
              <span>View All Services</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Button>
          }
        />

        <div className="grid-3">
          {FEATURED_SERVICES.map((service) => (
            <Card key={service.id} interactive className="portal-card">
              <div className="stack-sm">
                <div className="card-meta-row">
                  <StatusBadge status="info" label={service.department} />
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
                </div>

                <h3 className="card-title" style={{ marginTop: '0.25rem' }}>
                  {service.title}
                </h3>
                <p className="card-muted">{service.description}</p>
              </div>

              <div className="card-actions-row">
                <Button
                  to={`/services/${service.id}`}
                  variant="secondary"
                  size="sm"
                >
                  Details
                </Button>
                <Button
                  to={`/citizen/apply/${service.id}`}
                  variant="primary"
                  size="sm"
                >
                  Apply Now
                </Button>
                <span
                  className="card-muted"
                  style={{ marginLeft: 'auto', fontSize: '0.82rem', fontWeight: 600 }}
                >
                  {service.fee}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
