import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Bot,
  CalendarClock,
  FileText,
  FolderOpen,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/authConfig';
import { usePortal } from '../../context/portalConfig';
import { SERVICES_DATA } from '../../data/servicesData';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';

const QUICK_SERVICE_IDS = [
  'income-certificate',
  'birth-certificate',
  'scholarship-services',
  'driving-licence-info',
];

export default function CitizenDashboardPage() {
  const { user } = useAuth();
  const { applications, appointments, notifications, activity, allDocuments } =
    usePortal();

  const unreadNotifications = notifications.filter((n) => !n.isRead);
  const upcomingAppointments = appointments.filter((a) => a.status === 'Booked');
  const activeApps = applications.filter(
    (a) => a.status !== 'Approved' && a.status !== 'Rejected'
  );
  const quickServices = SERVICES_DATA.filter((s) =>
    QUICK_SERVICE_IDS.includes(s.id)
  );

  return (
    <div className="stack-lg">
      <PageHeader
        title={`Welcome, ${user?.fullName || 'Citizen'}`}
        subtitle="Manage your service applications, documents, appointments, and AI scheme guidance."
        actions={
          <div className="nav-actions">
            <Button to="/services" variant="primary" size="sm">
              Apply for Service
            </Button>
            <Button to="/citizen/ai-assistant" variant="secondary" size="sm">
              <Bot size={15} aria-hidden="true" />
              <span>AI Assistant</span>
            </Button>
          </div>
        }
      />

      {/* KPI Overview */}
      <div className="grid-4">
        <Card title={String(activeApps.length)} subtitle="Active Applications" />
        <Card title={String(upcomingAppointments.length)} subtitle="Upcoming Appointments" />
        <Card title={String(allDocuments.length)} subtitle="Uploaded Documents" />
        <Card title={String(unreadNotifications.length)} subtitle="Unread Notifications" />
      </div>

      {/* Quick Service Links */}
      <Card
        title="Quick Service Links"
        subtitle="Start common citizen applications directly."
      >
        <div className="grid-4" style={{ marginTop: '1rem' }}>
          {quickServices.map((srv) => (
            <div
              key={srv.id}
              className="notice-item stack-sm"
              style={{ justifyContent: 'space-between' }}
            >
              <div>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>
                  {srv.title}
                </strong>
                <span className="card-muted" style={{ fontSize: '0.78rem' }}>
                  {srv.sla} • {srv.fee}
                </span>
              </div>
              <Button to={`/citizen/apply/${srv.id}`} variant="outline" size="sm">
                Apply
              </Button>
            </div>
          ))}
        </div>
      </Card>

      {/* Applications & Notifications */}
      <div className="grid-2">
        <Card>
          <div className="card-meta-row" style={{ marginBottom: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <FileText size={18} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
              <h2 className="card-title" style={{ margin: 0 }}>My Applications</h2>
            </div>
            <Link to="/citizen/applications" style={{ fontSize: '0.84rem', color: 'var(--color-secondary)', fontWeight: 600 }}>
              View all
            </Link>
          </div>

          <div className="stack-sm">
            {applications.slice(0, 3).map((app) => (
              <div key={app.id} className="notice-item">
                <div className="card-meta-row">
                  <strong style={{ fontSize: '0.9rem' }}>
                    {app.id} • {app.serviceTitle}
                  </strong>
                  <StatusBadge status={app.status} />
                </div>
                <div className="card-meta-row" style={{ marginTop: '0.45rem' }}>
                  <span className="card-muted" style={{ fontSize: '0.8rem' }}>
                    Updated {app.updatedDate}
                  </span>
                  <Link
                    to={`/citizen/applications/${app.id}`}
                    style={{ fontSize: '0.82rem', color: 'var(--color-secondary)', fontWeight: 600 }}
                  >
                    Track Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="card-meta-row" style={{ marginBottom: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Bell size={18} style={{ color: 'var(--color-saffron)' }} aria-hidden="true" />
              <h2 className="card-title" style={{ margin: 0 }}>Notifications</h2>
            </div>
            <Link to="/citizen/notifications" style={{ fontSize: '0.84rem', color: 'var(--color-secondary)', fontWeight: 600 }}>
              Manage alerts
            </Link>
          </div>

          <div className="stack-sm">
            {notifications.slice(0, 3).map((notif) => (
              <Link
                key={notif.id}
                to={notif.relatedTo}
                className="notice-item"
                style={{
                  backgroundColor: notif.isRead ? 'var(--color-bg-page)' : 'var(--color-bg-tint)',
                }}
              >
                <div className="card-meta-row">
                  <strong style={{ fontSize: '0.88rem' }}>{notif.title}</strong>
                  {!notif.isRead && <StatusBadge status="info" label="Unread" />}
                </div>
                <p className="card-muted" style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
                  {notif.message}
                </p>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Appointments, Recent Activity, Profile & Document/AI Access */}
      <div className="grid-3">
        <Card>
          <div className="card-meta-row" style={{ marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <CalendarClock size={18} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
              <h2 className="card-title" style={{ margin: 0 }}>Upcoming Appointments</h2>
            </div>
          </div>
          <div className="stack-sm">
            {upcomingAppointments.slice(0, 2).map((apt) => (
              <div key={apt.id} className="notice-item">
                <strong style={{ fontSize: '0.88rem', display: 'block' }}>
                  {apt.department}
                </strong>
                <span className="card-muted" style={{ fontSize: '0.8rem' }}>
                  {apt.date} • {apt.timeSlot}
                </span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '0.85rem' }}>
            <Button to="/citizen/appointments" variant="outline" size="sm">
              Book / Manage Slots
            </Button>
          </div>
        </Card>

        <Card title="Recent Activity" subtitle="Latest account and application events.">
          <ul className="info-list" style={{ fontSize: '0.86rem' }}>
            {activity.slice(0, 4).map((item) => (
              <li key={item.id}>
                <strong>{item.title}</strong>
                <div className="card-muted" style={{ fontSize: '0.76rem' }}>
                  {item.timestamp}
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="stack-md">
          <div>
            <h2 className="card-title">Profile, Docs & AI Guide</h2>
            <p className="card-muted">
              Keep your eligibility profile updated and reuse verified proofs.
            </p>
          </div>
          <div className="stack-sm">
            <Button to="/citizen/profile" variant="outline" size="sm">
              <UserCheck size={15} aria-hidden="true" />
              <span>My Profile</span>
            </Button>
            <Button to="/citizen/documents" variant="outline" size="sm">
              <FolderOpen size={15} aria-hidden="true" />
              <span>Document Vault ({allDocuments.length})</span>
            </Button>
            <Button to="/citizen/ai-assistant" variant="primary" size="sm">
              <Bot size={15} aria-hidden="true" />
              <span>Ask SmartGov AI</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
