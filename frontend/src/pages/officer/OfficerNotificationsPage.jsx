import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/authConfig';
import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

export default function OfficerNotificationsPage() {
  const { user } = useAuth();
  const { allNotifications, markNotificationRead, markAllNotificationsRead } =
    usePortal();
  const officerDept = user?.department || 'Revenue Department';

  const alerts = allNotifications.filter(
    (n) => n.audience === 'officer' && n.department === officerDept
  );
  const unreadCount = alerts.filter((n) => !n.isRead).length;

  return (
    <div className="stack-lg">
      <PageHeader
        title="Officer Notifications"
        subtitle={`${unreadCount} unread alert${unreadCount === 1 ? '' : 's'} for ${officerDept}.`}
        breadcrumbs={[
          { label: 'Officer Portal', to: '/officer/dashboard' },
          { label: 'Notifications' },
        ]}
        actions={
          unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllNotificationsRead('officer')}
            >
              <CheckCheck size={16} aria-hidden="true" />
              <span>Mark All Read</span>
            </Button>
          )
        }
      />

      {alerts.length > 0 ? (
        <Card>
          <div className="stack-sm">
            {alerts.map((item) => (
              <div
                key={item.id}
                className="notice-item"
                style={{
                  backgroundColor: item.isRead
                    ? 'var(--color-bg-page)'
                    : 'var(--color-bg-tint)',
                }}
              >
                <div className="card-meta-row">
                  <strong>{item.title}</strong>
                  <div className="nav-actions">
                    {!item.isRead && <StatusBadge status="info" label="Unread" />}
                    <span className="card-muted" style={{ fontSize: '0.78rem' }}>
                      {item.createdAt}
                    </span>
                  </div>
                </div>
                <p className="card-muted" style={{ marginTop: '0.35rem', fontSize: '0.88rem' }}>
                  {item.message}
                </p>
                <div style={{ marginTop: '0.55rem' }}>
                  <Link
                    to={item.relatedTo}
                    className="btn btn-secondary btn-sm"
                    onClick={() => markNotificationRead(item.id)}
                  >
                    Open Record
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <EmptyState
          icon={Bell}
          title="No department alerts"
          description="New applications and citizen re-uploads will appear here."
        />
      )}
    </div>
  );
}
