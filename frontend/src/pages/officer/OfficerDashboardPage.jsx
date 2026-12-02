import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CalendarClock } from 'lucide-react';
import { useAuth } from '../../context/authConfig';
import { APPLICATION_STATUSES, usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

export default function OfficerDashboardPage() {
  const { user } = useAuth();
  const { applications, appointments, allNotifications } = usePortal();
  const officerDept = user?.department || 'Revenue Department';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const deptApplications = useMemo(
    () => applications.filter((app) => app.department === officerDept),
    [applications, officerDept]
  );

  const filteredQueue = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deptApplications.filter((app) => {
      const matchesStatus =
        statusFilter === 'All' || app.status === statusFilter;
      const matchesQuery =
        !q ||
        app.id.toLowerCase().includes(q) ||
        app.serviceTitle.toLowerCase().includes(q) ||
        (app.citizenName || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [deptApplications, search, statusFilter]);

  const deptAppointments = appointments.filter(
    (a) => a.department === officerDept && a.status === 'Booked'
  );
  const deptAlerts = allNotifications.filter(
    (n) => n.audience === 'officer' && n.department === officerDept
  );

  const pendingCount = deptApplications.filter(
    (a) => a.status !== 'Approved' && a.status !== 'Rejected'
  ).length;
  const infoReqCount = deptApplications.filter(
    (a) => a.status === 'Additional Information Required'
  ).length;

  return (
    <div className="stack-lg">
      <PageHeader
        title="Government Officer Dashboard"
        subtitle={`Department Queue: ${officerDept} • Assigned officer reviews & appointment counter`}
        actions={
          <div className="nav-actions">
            <Button to="/officer/appointments" variant="outline" size="sm">
              <CalendarClock size={15} aria-hidden="true" />
              <span>Appointments ({deptAppointments.length})</span>
            </Button>
            <Button to="/officer/notifications" variant="secondary" size="sm">
              <Bell size={15} aria-hidden="true" />
              <span>Alerts ({deptAlerts.filter((a) => !a.isRead).length})</span>
            </Button>
          </div>
        }
      />

      <div className="grid-4">
        <Card title={String(deptApplications.length)} subtitle="Assigned Applications" />
        <Card title={String(pendingCount)} subtitle="Pending / In Progress" />
        <Card title={String(infoReqCount)} subtitle="Awaiting Citizen Info" />
        <Card title={String(deptAppointments.length)} subtitle="Upcoming Appointments" />
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search assigned applications by ID, citizen name, or service..."
        categories={['All', ...APPLICATION_STATUSES]}
        activeCategory={statusFilter}
        onCategoryChange={setStatusFilter}
        resultCount={filteredQueue.length}
        onReset={() => {
          setSearch('');
          setStatusFilter('All');
        }}
      />

      {filteredQueue.length > 0 ? (
        <Card title="Assigned Department Applications">
          <div className="table-wrap" style={{ marginTop: '0.85rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ref ID</th>
                  <th>Citizen</th>
                  <th>Service</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredQueue.map((app) => (
                  <tr key={app.id}>
                    <td><strong>{app.id}</strong></td>
                    <td>{app.citizenName || 'Citizen'}</td>
                    <td>{app.serviceTitle}</td>
                    <td>{app.submittedDate}</td>
                    <td><StatusBadge status={app.status} /></td>
                    <td>
                      <Button
                        to={`/officer/applications/${app.id}`}
                        variant="primary"
                        size="sm"
                      >
                        Review
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState
          title="No assigned applications found"
          description={`No applications in ${officerDept} match your current filters.`}
        />
      )}

      <div className="grid-2">
        <Card title="Upcoming Department Appointments">
          <div className="stack-sm" style={{ marginTop: '0.85rem' }}>
            {deptAppointments.slice(0, 3).map((apt) => (
              <div key={apt.id} className="notice-item">
                <div className="card-meta-row">
                  <strong>{apt.id} • {apt.citizenName}</strong>
                  <StatusBadge status={apt.status} />
                </div>
                <span className="card-muted" style={{ fontSize: '0.82rem' }}>
                  {apt.date} • {apt.timeSlot}
                </span>
              </div>
            ))}
            <Link
              to="/officer/appointments"
              style={{ fontSize: '0.84rem', color: 'var(--color-secondary)', fontWeight: 600 }}
            >
              Manage all department appointments →
            </Link>
          </div>
        </Card>

        <Card title="Department Notifications">
          <div className="stack-sm" style={{ marginTop: '0.85rem' }}>
            {deptAlerts.slice(0, 3).map((alert) => (
              <Link key={alert.id} to={alert.relatedTo} className="notice-item">
                <strong style={{ display: 'block', fontSize: '0.88rem' }}>
                  {alert.title}
                </strong>
                <span className="card-muted" style={{ fontSize: '0.82rem' }}>
                  {alert.message}
                </span>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
