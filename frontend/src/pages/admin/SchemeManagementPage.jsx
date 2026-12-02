import { useState } from 'react';
import { CheckCircle2, Plus } from 'lucide-react';
import { SCHEME_CATEGORIES } from '../../data/schemesData';
import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';

export default function SchemeManagementPage() {
  const { schemes, addScheme, toggleSchemeActive } = usePortal();
  const [form, setForm] = useState({
    title: '',
    category: 'Education',
    ministry: 'Higher Education Department',
    benefit: '₹25,000 / year',
    audience: 'Students',
    summary: '',
    eligibilitySummary: 'Annual household income below ₹3,00,000.',
  });
  const [createdMsg, setCreatedMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.summary.trim()) return;
    const added = addScheme(form);
    setCreatedMsg(`Scheme "${added.title}" published.`);
    setForm((p) => ({ ...p, title: '', summary: '' }));
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="Scheme Management"
        subtitle="Publish welfare schemes, benefit amounts, and eligibility criteria."
        breadcrumbs={[
          { label: 'Admin Portal', to: '/admin/dashboard' },
          { label: 'Scheme Management' },
        ]}
      />

      {createdMsg && (
        <div className="alert-banner alert-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{createdMsg}</span>
        </div>
      )}

      <Card title="Add New Government Scheme">
        <form onSubmit={handleSubmit} className="stack-md" style={{ marginTop: '1rem' }}>
          <div className="grid-3">
            <div className="form-field">
              <label htmlFor="sch-title" className="form-label">Scheme Title *</label>
              <input
                id="sch-title"
                className="form-input"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Rural Entrepreneurship Grant"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="sch-cat" className="form-label">Category *</label>
              <select
                id="sch-cat"
                className="form-select"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              >
                {SCHEME_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="sch-ministry" className="form-label">Department / Ministry *</label>
              <input
                id="sch-ministry"
                className="form-input"
                value={form.ministry}
                onChange={(e) => setForm((p) => ({ ...p, ministry: e.target.value }))}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="sch-benefit" className="form-label">Benefit Highlight *</label>
              <input
                id="sch-benefit"
                className="form-input"
                value={form.benefit}
                onChange={(e) => setForm((p) => ({ ...p, benefit: e.target.value }))}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="sch-audience" className="form-label">Target Audience</label>
              <input
                id="sch-audience"
                className="form-input"
                value={form.audience}
                onChange={(e) => setForm((p) => ({ ...p, audience: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="sch-elig" className="form-label">Primary Eligibility Rule</label>
              <input
                id="sch-elig"
                className="form-input"
                value={form.eligibilitySummary}
                onChange={(e) => setForm((p) => ({ ...p, eligibilitySummary: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="sch-summary" className="form-label">Scheme Summary *</label>
            <input
              id="sch-summary"
              className="form-input"
              value={form.summary}
              onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
              placeholder="Overview shown on scheme cards"
              required
            />
          </div>

          <div>
            <Button type="submit" variant="primary">
              <Plus size={16} aria-hidden="true" />
              <span>Publish Scheme</span>
            </Button>
          </div>
        </form>
      </Card>

      <Card title={`Configured Schemes (${schemes.length})`}>
        <div className="table-wrap" style={{ marginTop: '0.85rem' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Scheme</th>
                <th>Category</th>
                <th>Department</th>
                <th>Benefit</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {schemes.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.title}</strong></td>
                  <td>{s.category}</td>
                  <td>{s.ministry}</td>
                  <td><StatusBadge status="approved" label={s.benefit} /></td>
                  <td>
                    <StatusBadge
                      status={s.isActive !== false ? 'active' : 'cancelled'}
                      label={s.isActive !== false ? 'Active' : 'Disabled'}
                    />
                  </td>
                  <td>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleSchemeActive(s.id)}
                    >
                      {s.isActive !== false ? 'Disable' : 'Enable'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
