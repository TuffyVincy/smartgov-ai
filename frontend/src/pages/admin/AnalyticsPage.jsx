import { APPLICATION_STATUSES, usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatBarChart from '../../components/common/StatBarChart';

const STATUS_COLORS = {
  Submitted: 'var(--color-secondary)',
  'Under Verification': 'var(--color-secondary)',
  'Under Review': 'var(--color-primary)',
  'Additional Information Required': 'var(--color-saffron)',
  Approved: 'var(--color-green)',
  Rejected: 'var(--color-danger)',
};

export default function AnalyticsPage() {
  const { applications, appointments, vaultDocuments } = usePortal();

  const statusItems = APPLICATION_STATUSES.map((status) => ({
    label: status,
    value: applications.filter((a) => a.status === status).length,
    color: STATUS_COLORS[status],
  }));

  const deptItems = Object.entries(
    applications.reduce((acc, app) => {
      acc[app.department] = (acc[app.department] || 0) + 1;
      return acc;
    }, {})
  ).map(([label, value]) => ({ label, value }));

  const approvedCount = applications.filter((a) => a.status === 'Approved').length;
  const approvalRate = applications.length
    ? Math.round((approvedCount / applications.length) * 100)
    : 0;

  return (
    <div className="stack-lg">
      <PageHeader
        title="Portal Analytics"
        subtitle="Live operational metrics computed from submitted applications, appointments, and documents."
        breadcrumbs={[
          { label: 'Admin Portal', to: '/admin/dashboard' },
          { label: 'Analytics' },
        ]}
        actions={
          <Button to="/admin/reports" variant="primary" size="sm">
            Download CSV Reports
          </Button>
        }
      />

      <div className="grid-4">
        <Card title={String(applications.length)} subtitle="Total Submissions" />
        <Card title={`${approvalRate}%`} subtitle="Approval Rate" />
        <Card title={String(appointments.length)} subtitle="Total Appointments" />
        <Card title={String(vaultDocuments.length)} subtitle="Vault Documents" />
      </div>

      <div className="grid-2">
        <Card
          title="Applications by Status"
          subtitle="Distribution across all 6 workflow stages."
        >
          <div style={{ marginTop: '1rem' }}>
            <StatBarChart items={statusItems} />
          </div>
        </Card>

        <Card
          title="Workload by Department"
          subtitle="Submission volume assigned to each government department."
        >
          <div style={{ marginTop: '1rem' }}>
            <StatBarChart items={deptItems} barColor="var(--color-secondary)" />
          </div>
        </Card>
      </div>
    </div>
  );
}
