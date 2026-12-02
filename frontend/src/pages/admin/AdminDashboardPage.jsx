import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatBarChart from '../../components/common/StatBarChart';

export default function AdminDashboardPage() {
  const { users, applications, services, schemes, activity } = usePortal();

  const officerCount = users.filter((u) => u.role === 'officer').length;
  const activeServicesCount = services.filter((s) => s.isActive !== false).length;

  const deptCounts = Object.entries(
    applications.reduce((acc, app) => {
      acc[app.department] = (acc[app.department] || 0) + 1;
      return acc;
    }, {})
  ).map(([label, value]) => ({ label, value }));

  return (
    <div className="stack-lg">
      <PageHeader
        title="Administrator Dashboard"
        subtitle="System-wide e-governance operations, user provisioning, catalog control, and analytics."
        actions={
          <div className="nav-actions">
            <Button to="/admin/analytics" variant="outline" size="sm">
              Analytics
            </Button>
            <Button to="/admin/reports" variant="primary" size="sm">
              Export Reports
            </Button>
          </div>
        }
      />

      <div className="grid-4">
        <Card title={String(users.length)} subtitle={`Total Accounts (${officerCount} Officers)`} />
        <Card title={String(applications.length)} subtitle="Total Applications" />
        <Card title={`${activeServicesCount} / ${schemes.length}`} subtitle="Active Services / Schemes" />
        <Card title="3.8 Days" subtitle="Avg. Processing SLA" />
      </div>

      <div className="grid-2">
        <Card title="Applications by Department">
          <div style={{ marginTop: '1rem' }}>
            <StatBarChart items={deptCounts} />
          </div>
        </Card>

        <Card title="Quick Management Shortcuts">
          <div className="grid-2" style={{ marginTop: '1rem', gap: '0.65rem' }}>
            <Button to="/admin/users" variant="outline" size="sm">Users & Officers</Button>
            <Button to="/admin/services" variant="outline" size="sm">Services Catalog</Button>
            <Button to="/admin/schemes" variant="outline" size="sm">Welfare Schemes</Button>
            <Button to="/admin/applications" variant="outline" size="sm">Monitor Applications</Button>
            <Button to="/admin/announcements" variant="outline" size="sm">Announcements</Button>
            <Button to="/admin/settings" variant="outline" size="sm">Portal Settings</Button>
          </div>
        </Card>
      </div>

      <Card title="Recent System Activity">
        <ul className="info-list" style={{ fontSize: '0.88rem' }}>
          {activity.slice(0, 5).map((item) => (
            <li key={item.id}>
              <strong>{item.title}</strong>{' '}
              <span className="card-muted">({item.timestamp})</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
