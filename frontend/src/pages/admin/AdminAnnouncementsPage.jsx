import { useState } from 'react';
import { CheckCircle2, Megaphone, Trash2 } from 'lucide-react';
import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';

export default function AdminAnnouncementsPage() {
  const { announcements, addAnnouncement, deleteAnnouncement } = usePortal();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Updates');
  const [summary, setSummary] = useState('');
  const [createdMsg, setCreatedMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    addAnnouncement({ title, category, summary });
    setCreatedMsg(`Announcement "${title}" published to the public portal.`);
    setTitle('');
    setSummary('');
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="Announcement Management"
        subtitle="Publish official deadlines, new schemes, and counter hour updates to the Home Page."
        breadcrumbs={[
          { label: 'Admin Portal', to: '/admin/dashboard' },
          { label: 'Announcements' },
        ]}
      />

      {createdMsg && (
        <div className="alert-banner alert-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{createdMsg}</span>
        </div>
      )}

      <Card title="Publish New Announcement">
        <form onSubmit={handleSubmit} className="stack-md" style={{ marginTop: '1rem' }}>
          <div className="grid-2">
            <div className="form-field">
              <label htmlFor="ann-title" className="form-label">Announcement Title *</label>
              <input
                id="ann-title"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Extended Scholarship Verification Deadline"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="ann-cat" className="form-label">Category *</label>
              <select
                id="ann-cat"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Updates">Updates</option>
                <option value="Deadlines">Deadlines</option>
                <option value="New Schemes">New Schemes</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="ann-summary" className="form-label">Announcement Message *</label>
            <textarea
              id="ann-summary"
              className="form-textarea"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Write clear public notice details..."
              required
            />
          </div>

          <div>
            <Button type="submit" variant="primary">
              <Megaphone size={16} aria-hidden="true" />
              <span>Publish Announcement</span>
            </Button>
          </div>
        </form>
      </Card>

      <Card title={`Active Public Announcements (${announcements.length})`}>
        <div className="stack-sm" style={{ marginTop: '0.85rem' }}>
          {announcements.map((item) => (
            <div key={item.id} className="notice-item">
              <div className="card-meta-row">
                <div className="nav-actions">
                  <StatusBadge status={item.tone} label={item.badge} />
                  <strong>{item.title}</strong>
                </div>
                <div className="nav-actions">
                  <span className="card-muted" style={{ fontSize: '0.8rem' }}>{item.date}</span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--color-danger)' }}
                    aria-label={`Delete ${item.title}`}
                    onClick={() => deleteAnnouncement(item.id)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p className="card-muted" style={{ marginTop: '0.35rem', fontSize: '0.88rem' }}>
                {item.summary}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
