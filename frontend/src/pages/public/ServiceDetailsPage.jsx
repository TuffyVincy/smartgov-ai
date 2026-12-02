import { useParams } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  IndianRupee,
} from 'lucide-react';
import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const { services } = usePortal();
  const service = services.find((item) => item.id === id);

  if (!service) {
    return (
      <div className="container page-section">
        <EmptyState
          title="Service Not Found"
          description="The requested government service could not be found in the catalog."
          action={
            <Button to="/services" variant="primary" size="sm">
              Browse All Services
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="container page-section">
      <PageHeader
        title={service.title}
        subtitle={service.shortDescription}
        breadcrumbs={[
          { label: 'Home', to: '/home' },
          { label: 'Services', to: '/services' },
          { label: service.title },
        ]}
        actions={
          <Button to={`/citizen/apply/${service.id}`} variant="primary">
            <span>Apply Now</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        }
      />

      <div className="detail-layout">
        <div className="stack-lg">
          <Card title="Eligibility Information">
            <ul className="info-list">
              {service.eligibility.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </Card>

          <Card
            title="Required Documents"
            subtitle="Keep clear PDF or JPG scans (under 5 MB each) ready before starting."
          >
            <div className="stack-sm" style={{ marginTop: '0.85rem' }}>
              {service.requiredDocuments.map((doc) => (
                <div key={doc} className="checklist-item">
                  <CheckCircle2
                    size={18}
                    style={{ color: 'var(--color-green)', flexShrink: 0, marginTop: '2px' }}
                    aria-hidden="true"
                  />
                  <span>{doc}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Application Instructions">
            <ol className="info-list">
              {service.instructions.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </Card>
        </div>

        <aside className="detail-sidebar stack-md">
          <Card title="Service Overview">
            <div className="stack-sm" style={{ marginTop: '0.85rem' }}>
              <div className="card-meta-row">
                <span className="card-muted">Category</span>
                <StatusBadge status="info" label={service.category} />
              </div>
              <div className="card-meta-row">
                <span className="card-muted">Department</span>
                <strong>{service.department}</strong>
              </div>
              <div className="card-meta-row">
                <span className="card-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Clock size={14} aria-hidden="true" /> Turnaround SLA
                </span>
                <strong>{service.sla}</strong>
              </div>
              <div className="card-meta-row">
                <span className="card-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <IndianRupee size={14} aria-hidden="true" /> Prescribed Fee
                </span>
                <strong>{service.fee}</strong>
              </div>
              <div className="card-meta-row">
                <span className="card-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <FileText size={14} aria-hidden="true" /> Documents
                </span>
                <strong>{service.requiredDocuments.length} required</strong>
              </div>
            </div>

            <div className="stack-sm" style={{ marginTop: '1.25rem' }}>
              <Button to={`/citizen/apply/${service.id}`} variant="primary">
                <span>Apply Now</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
              <Button to="/citizen/appointments" variant="outline">
                <CalendarClock size={16} aria-hidden="true" />
                <span>Book Office Appointment</span>
              </Button>
              <Button to="/citizen/ai-assistant" variant="secondary">
                <Bot size={16} aria-hidden="true" />
                <span>Ask AI About This Service</span>
              </Button>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
