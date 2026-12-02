import { useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

export default function AdminSettingsPage() {
  const { settings, updateSettings } = usePortal();
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings({
      portalName: form.portalName,
      maxUploadMb: Number(form.maxUploadMb) || 5,
      slotCapacity: Number(form.slotCapacity) || 3,
      maintenanceMode: Boolean(form.maintenanceMode),
      emailNotifications: Boolean(form.emailNotifications),
    });
    setSaved(true);
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="Portal Settings"
        subtitle="Configure global upload limits, appointment slot capacity, and notification rules."
        breadcrumbs={[
          { label: 'Admin Portal', to: '/admin/dashboard' },
          { label: 'Settings' },
        ]}
      />

      {saved && (
        <div className="alert-banner alert-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Portal settings updated successfully.</span>
        </div>
      )}

      <Card title="System Configuration">
        <form onSubmit={handleSubmit} className="stack-md" style={{ marginTop: '1rem' }}>
          <div className="grid-3">
            <div className="form-field">
              <label htmlFor="set-name" className="form-label">Portal Display Name</label>
              <input
                id="set-name"
                className="form-input"
                value={form.portalName}
                onChange={(e) => {
                  setSaved(false);
                  setForm((p) => ({ ...p, portalName: e.target.value }));
                }}
              />
            </div>

            <div className="form-field">
              <label htmlFor="set-upload" className="form-label">Max Upload File Size (MB)</label>
              <input
                id="set-upload"
                type="number"
                min="1"
                max="20"
                className="form-input"
                value={form.maxUploadMb}
                onChange={(e) => {
                  setSaved(false);
                  setForm((p) => ({ ...p, maxUploadMb: e.target.value }));
                }}
              />
            </div>

            <div className="form-field">
              <label htmlFor="set-cap" className="form-label">Appointment Slot Capacity</label>
              <input
                id="set-cap"
                type="number"
                min="1"
                max="20"
                className="form-input"
                value={form.slotCapacity}
                onChange={(e) => {
                  setSaved(false);
                  setForm((p) => ({ ...p, slotCapacity: e.target.value }));
                }}
              />
            </div>
          </div>

          <div className="stack-sm">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                checked={form.emailNotifications}
                onChange={(e) => {
                  setSaved(false);
                  setForm((p) => ({ ...p, emailNotifications: e.target.checked }));
                }}
              />
              <span>Enable email notification triggers alongside in-app alerts</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                checked={form.maintenanceMode}
                onChange={(e) => {
                  setSaved(false);
                  setForm((p) => ({ ...p, maintenanceMode: e.target.checked }));
                }}
              />
              <span>Maintenance Mode (pause new citizen submissions during upgrades)</span>
            </label>
          </div>

          <div>
            <Button type="submit" variant="primary">
              <Save size={16} aria-hidden="true" />
              <span>Save Settings</span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
