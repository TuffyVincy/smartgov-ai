import { useParams } from 'react-router-dom';
import { Award, Bot, CheckCircle2, ExternalLink } from 'lucide-react';
import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import SchemeCard from '../../components/schemes/SchemeCard';

export default function SchemeDetailsPage() {
  const { id } = useParams();
  const { schemes } = usePortal();
  const scheme = schemes.find((item) => item.id === id);

  if (!scheme) {
    return (
      <div className="container page-section">
        <EmptyState
          title="Scheme Not Found"
          description="The requested welfare scheme could not be found."
          action={
            <Button to="/schemes" variant="primary" size="sm">
              Browse All Schemes
            </Button>
          }
        />
      </div>
    );
  }

  const relatedSchemes = schemes.filter((item) =>
    scheme.relatedIds?.includes(item.id)
  );

  return (
    <div className="container page-section stack-lg">
      <PageHeader
        title={scheme.title}
        subtitle={scheme.summary}
        breadcrumbs={[
          { label: 'Home', to: '/home' },
          { label: 'Schemes', to: '/schemes' },
          { label: scheme.title },
        ]}
        actions={
          <Button to="/citizen/apply/scholarship-services" variant="primary">
            Proceed to Apply
          </Button>
        }
      />

      <div className="detail-layout">
        <div className="stack-lg">
          <Card title="Scheme Benefits">
            <div className="stack-sm" style={{ marginTop: '0.75rem' }}>
              {scheme.benefitsList.map((benefit) => (
                <div key={benefit} className="checklist-item">
                  <Award
                    size={18}
                    style={{ color: 'var(--color-green)', flexShrink: 0, marginTop: '2px' }}
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Eligibility Criteria">
            <ul className="info-list">
              {scheme.eligibilityCriteria.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </Card>

          <Card title="Required Documents">
            <div className="stack-sm" style={{ marginTop: '0.75rem' }}>
              {scheme.requiredDocuments.map((doc) => (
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

          <Card title="How to Apply">
            <ol className="info-list">
              {scheme.applicationInstructions.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </Card>
        </div>

        <aside className="detail-sidebar stack-md">
          <Card title="Quick Scheme Facts">
            <div className="stack-sm" style={{ marginTop: '0.85rem' }}>
              <div className="card-meta-row">
                <span className="card-muted">Benefit</span>
                <StatusBadge status="approved" label={scheme.benefit} />
              </div>
              <div className="card-meta-row">
                <span className="card-muted">Category</span>
                <strong>{scheme.category}</strong>
              </div>
              <div className="card-meta-row">
                <span className="card-muted">Department</span>
                <strong>{scheme.ministry}</strong>
              </div>
              <div className="card-meta-row">
                <span className="card-muted">Target Group</span>
                <strong>{scheme.audience}</strong>
              </div>
            </div>

            <div className="stack-sm" style={{ marginTop: '1.25rem' }}>
              {scheme.officialUrl && (
                <a
                  href={scheme.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  <span>Official Government Portal</span>
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              )}
              <Button to="/schemes/recommend" variant="outline">
                Check My Profile Match
              </Button>
              <Button to="/ai-assistant" variant="secondary">
                <Bot size={16} aria-hidden="true" />
                <span>Ask AI About Scheme</span>
              </Button>
            </div>
          </Card>
        </aside>
      </div>

      {relatedSchemes.length > 0 && (
        <section aria-labelledby="related-schemes-heading" className="stack-md">
          <h2 id="related-schemes-heading" className="section-title">
            Related Welfare Schemes
          </h2>
          <div className="grid-2">
            {relatedSchemes.map((item) => (
              <SchemeCard key={item.id} scheme={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
