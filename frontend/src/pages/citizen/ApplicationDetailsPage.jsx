import { useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, FileText, Upload } from 'lucide-react';
import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import StatusTimeline from '../../components/applications/StatusTimeline';

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const { applications, reuploadApplicationDocument } = usePortal();

  const application = applications.find((item) => item.id === id);

  if (!application) {
    return (
      <EmptyState
        title="Application Not Found"
        description={`No application record was found for ID "${id}".`}
        action={
          <Button to="/citizen/applications" variant="primary" size="sm">
            Back to My Applications
          </Button>
        }
      />
    );
  }

  const handleReupload = (docId, file) => {
    if (!file) return;
    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    reuploadApplicationDocument(application.id, docId, {
      fileName: file.name,
      size: sizeLabel,
    });
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title={`${application.id} — ${application.serviceTitle}`}
        subtitle={`${application.department} • Submitted on ${application.submittedDate}`}
        breadcrumbs={[
          { label: 'Citizen Portal', to: '/citizen/dashboard' },
          { label: 'My Applications', to: '/citizen/applications' },
          { label: application.id },
        ]}
        actions={<StatusBadge status={application.status} />}
      />

      {location.state?.justSubmitted && (
        <div className="alert-banner alert-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>
            Application submitted successfully! Save your Reference ID{' '}
            <strong>{application.id}</strong> for tracking.
          </span>
        </div>
      )}

      {application.status === 'Additional Information Required' && (
        <div className="alert-banner alert-warning" role="alert">
          <span>
            <strong>Officer Remark:</strong> {application.officerRemarks}
          </span>
        </div>
      )}

      <div className="detail-layout">
        <div className="stack-lg">
          <Card title="Application Tracking Timeline">
            <StatusTimeline
              currentStatus={application.status}
              timeline={application.timeline}
            />
          </Card>

          <Card title="Submitted Application Data">
            <div className="grid-2" style={{ marginTop: '0.85rem' }}>
              {Object.entries(application.formData || {}).map(([key, value]) => (
                <div key={key} className="notice-item">
                  <span
                    className="card-muted"
                    style={{
                      display: 'block',
                      fontSize: '0.78rem',
                      textTransform: 'capitalize',
                    }}
                  >
                    {key.replace(/([A-Z])/g, ' $1')}
                  </span>
                  <strong>{String(value)}</strong>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <aside className="detail-sidebar stack-md">
          <Card title="Officer Remarks & Latest Status">
            <div className="stack-sm" style={{ marginTop: '0.75rem' }}>
              <div>
                <StatusBadge status={application.status} />
              </div>
              <p className="card-muted" style={{ fontSize: '0.9rem' }}>
                {application.officerRemarks}
              </p>
            </div>
          </Card>

          <Card title="Uploaded Documents">
            <div className="stack-sm" style={{ marginTop: '0.85rem' }}>
              {application.documents.map((doc) => (
                <div key={doc.id} className="notice-item stack-sm">
                  <div className="card-meta-row">
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        fontWeight: 600,
                        fontSize: '0.86rem',
                      }}
                    >
                      <FileText size={15} aria-hidden="true" />
                      {doc.type}
                    </span>
                    <StatusBadge status={doc.status} />
                  </div>
                  <span className="card-muted" style={{ fontSize: '0.8rem' }}>
                    {doc.fileName} ({doc.size})
                  </span>
                  {doc.status === 'Rejected' && (
                    <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer', width: 'fit-content' }}>
                      <Upload size={14} aria-hidden="true" />
                      <span>Re-upload Document</span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        style={{ display: 'none' }}
                        onChange={(e) =>
                          handleReupload(doc.id, e.target.files?.[0])
                        }
                      />
                    </label>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
