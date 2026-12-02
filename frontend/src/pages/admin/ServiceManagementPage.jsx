import { useState } from 'react';
import { CheckCircle2, Plus } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../../data/servicesData';
import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';

export default function ServiceManagementPage() {
  const { services, addService, toggleServiceActive } = usePortal();
  const [form, setForm] = useState({
    title: '',
    category: 'Certificates',
    department: 'Revenue Department',
    sla: '5 Working Days',
    fee: '₹30',
    shortDescription: '',
    requiredDocuments: 'Identity Proof, Address Proof',
  });
  const [createdMsg, setCreatedMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.shortDescription.trim()) return;
    const added = addService(form);
    setCreatedMsg(`Service "${added.title}" published to the portal catalog.`);
    setForm((p) => ({ ...p, title: '', shortDescription: '' }));
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="Service Management"
        subtitle="Add public services, configure SLA/fees, and enable or disable catalog visibility."
        breadcrumbs={[
          { label: 'Admin Portal', to: '/admin/dashboard' },
          { label: 'Service Management' },
        ]}
      />

      {createdMsg && (
        <div className="alert-banner alert-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{createdMsg}</span>
        </div>
      )}

      <Card title="Add New Government Service">
        <form onSubmit={handleSubmit} className="stack-md" style={{ marginTop: '1rem' }}>
          <div className="grid-3">
            <div className="form-field">
              <label htmlFor="srv-title" className="form-label">Service Title *</label>
              <input
                id="srv-title"
                className="form-input"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Legal Heir Certificate"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="srv-cat" className="form-label">Category *</label>
              <select
                id="srv-cat"
                className="form-select"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              >
                {SERVICE_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="srv-dept" className="form-label">Department *</label>
              <input
                id="srv-dept"
                className="form-input"
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="srv-sla" className="form-label">Turnaround SLA</label>
              <input
                id="srv-sla"
                className="form-input"
                value={form.sla}
                onChange={(e) => setForm((p) => ({ ...p, sla: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="srv-fee" className="form-label">Prescribed Fee</label>
              <input
                id="srv-fee"
                className="form-input"
                value={form.fee}
                onChange={(e) => setForm((p) => ({ ...p, fee: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="srv-docs" className="form-label">Required Docs (comma-separated)</label>
              <input
                id="srv-docs"
                className="form-input"
                value={form.requiredDocuments}
                onChange={(e) => setForm((p) => ({ ...p, requiredDocuments: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="srv-desc" className="form-label">Service Description *</label>
            <input
              id="srv-desc"
              className="form-input"
              value={form.shortDescription}
              onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))}
              placeholder="Concise summary shown on public service cards"
              required
            />
          </div>

          <div>
            <Button type="submit" variant="primary">
              <Plus size={16} aria-hidden="true" />
              <span>Publish Service</span>
            </Button>
          </div>
        </form>
      </Card>

      <Card title={`Configured Services (${services.length})`}>
        <div className="table-wrap" style={{ marginTop: '0.85rem' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Category</th>
                <th>Department</th>
                <th>SLA</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.title}</strong></td>
                  <td>{s.category}</td>
                  <td>{s.department}</td>
                  <td>{s.sla}</td>
                  <td>{s.fee}</td>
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
                      onClick={() => toggleServiceActive(s.id)}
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
