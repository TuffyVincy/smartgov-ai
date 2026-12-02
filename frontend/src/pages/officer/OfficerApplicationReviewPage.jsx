import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/authConfig';
import {
  APPLICATION_STATUSES,
  usePortal,
} from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import StatusTimeline from '../../components/applications/StatusTimeline';

export default function OfficerApplicationReviewPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const {
    applications,
    reviewApplicationDocument,
    updateApplicationStatus,
  } = usePortal();

  const application = applications.find((item) => item.id === id);
  const officerDept = user?.department || 'Revenue Department';

  const [nextStatus, setNextStatus] = useState(
    application?.status || 'Under Review'
  );
  const [remarks, setRemarks] = useState('');
  const [docNotes, setDocNotes] = useState({});
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  if (!application) {
    return (
      <EmptyState
        title="Application Not Found"
        description={`No application record found for ${id}.`}
        action={
          <Button to="/officer/dashboard" variant="primary" size="sm">
            Back to Officer Queue
          </Button>
        }
      />
    );
  }

  const departmentMismatch = application.department !== officerDept;

  const handleDecisionSubmit = (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    if (departmentMismatch) {
      setFeedback({
        type: 'danger',
        text: `Permission denied: Only ${application.department} officers can modify this application.`,
      });
      return;
    }

    const requiresRemarks =
      nextStatus === 'Rejected' ||
      nextStatus === 'Additional Information Required';

    if (requiresRemarks && remarks.trim().length < 5) {
      setFeedback({
        type: 'danger',
        text: `Please enter clear officer remarks explaining why ${nextStatus} is selected.`,
      });
      return;
    }

    updateApplicationStatus(application.id, {
      status: nextStatus,
      remarks:
        remarks.trim() || `Status updated to ${nextStatus} by ${user?.fullName || 'Officer'}.`,
      actorName: `Officer ${user?.fullName || 'Department Desk'}`,
    });

    setFeedback({
      type: 'success',
      text: `Application ${application.id} updated to "${nextStatus}" and citizen notified.`,
    });
    setRemarks('');
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title={`Review Application: ${application.id}`}
        subtitle={`${application.serviceTitle} • Applicant: ${application.citizenName || 'Citizen'} • ${application.department}`}
        breadcrumbs={[
          { label: 'Officer Portal', to: '/officer/dashboard' },
          { label: application.id },
        ]}
        actions={<StatusBadge status={application.status} />}
      />

      {departmentMismatch && (
        <div className="alert-banner alert-danger" role="alert">
          <ShieldAlert size={18} aria-hidden="true" />
          <span>
            This application belongs to <strong>{application.department}</strong>.
            Your account is scoped to <strong>{officerDept}</strong> (read-only).
          </span>
        </div>
      )}

      {feedback.text && (
        <div
          className={`alert-banner alert-${feedback.type || 'info'}`}
          role={feedback.type === 'danger' ? 'alert' : 'status'}
        >
          {feedback.type === 'danger' ? (
            <AlertCircle size={18} aria-hidden="true" />
          ) : (
            <CheckCircle2 size={18} aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="detail-layout">
        <div className="stack-lg">
          {/* Submitted Data */}
          <Card title="Applicant Submitted Form Details">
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

          {/* Document Review */}
          <Card
            title="Document Verification"
            subtitle="Inspect each uploaded proof and mark Verified or Rejected."
          >
            <div className="stack-md" style={{ marginTop: '0.9rem' }}>
              {application.documents.map((doc) => (
                <div key={doc.id} className="notice-item stack-sm">
                  <div className="card-meta-row">
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontWeight: 600,
                      }}
                    >
                      <FileText size={16} aria-hidden="true" />
                      {doc.type}
                    </span>
                    <StatusBadge status={doc.status} />
                  </div>

                  <span className="card-muted" style={{ fontSize: '0.82rem' }}>
                    File: {doc.fileName} ({doc.size}) • Uploaded {doc.uploadedAt}
                  </span>

                  <div className="search-filter-row">
                    <input
                      type="text"
                      className="form-input"
                      style={{ flex: '1 1 220px', minHeight: '36px' }}
                      placeholder="Verification note (optional for verify, recommended for reject)"
                      value={docNotes[doc.id] ?? doc.note ?? ''}
                      onChange={(e) =>
                        setDocNotes((prev) => ({
                          ...prev,
                          [doc.id]: e.target.value,
                        }))
                      }
                      disabled={departmentMismatch}
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={departmentMismatch}
                      onClick={() =>
                        reviewApplicationDocument(
                          application.id,
                          doc.id,
                          'Verified',
                          docNotes[doc.id] || 'Verified by department officer.'
                        )
                      }
                    >
                      <CheckCircle2 size={14} aria-hidden="true" />
                      <span>Verify</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={departmentMismatch}
                      onClick={() =>
                        reviewApplicationDocument(
                          application.id,
                          doc.id,
                          'Rejected',
                          docNotes[doc.id] || 'Document unclear; please re-upload.'
                        )
                      }
                    >
                      <XCircle size={14} aria-hidden="true" />
                      <span>Reject Doc</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Status History Timeline">
            <StatusTimeline
              currentStatus={application.status}
              timeline={application.timeline}
            />
          </Card>
        </div>

        {/* Decision Form */}
        <aside className="detail-sidebar stack-md">
          <Card title="Officer Decision & Status Update">
            <form onSubmit={handleDecisionSubmit} className="stack-md" style={{ marginTop: '0.85rem' }}>
              <div className="form-field">
                <label htmlFor="off-status" className="form-label">
                  Update Status
                </label>
                <select
                  id="off-status"
                  className="form-select"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  disabled={departmentMismatch}
                >
                  {APPLICATION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="off-remarks" className="form-label">
                  Officer Remarks
                </label>
                <textarea
                  id="off-remarks"
                  className="form-textarea"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Provide verification notes, clarification instructions, or approval/rejection reason..."
                  disabled={departmentMismatch}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={departmentMismatch}
                  onClick={() => setNextStatus('Approved')}
                >
                  Approve
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={departmentMismatch}
                  onClick={() => setNextStatus('Additional Information Required')}
                >
                  Request Info
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={departmentMismatch}
                  onClick={() => setNextStatus('Rejected')}
                >
                  Reject
                </Button>
              </div>

              <Button
                type="submit"
                variant="primary"
                disabled={departmentMismatch}
              >
                Save Status & Notify Citizen
              </Button>
            </form>
          </Card>

          <Card title="Backend Security Note">
            <p className="card-muted" style={{ fontSize: '0.84rem' }}>
              In production, Express middleware must verify both the officer&apos;s
              JWT role and <code>application.department_id === req.user.departmentId</code>{' '}
              before permitting any status update.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
