import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

const NOTIF_FILTERS = ['All', 'Unread', 'Application', 'Appointment', 'Announcement'];

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    usePortal();
  const [filter, setFilter] = useState('All');

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const visibleNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'Unread') return !n.isRead;
      if (filter === 'All') return true;
      return n.type === filter;
    });
  }, [notifications, filter]);

  return (
    <div className="stack-lg">
      <PageHeader
        title="Notifications"
        subtitle={`${unreadCount} unread alert${unreadCount === 1 ? '' : 's'} across applications, appointments, and announcements.`}
        breadcrumbs={[
          { label: 'Citizen Portal', to: '/citizen/dashboard' },
          { label: 'Notifications' },
        ]}
        actions={
          unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllNotificationsRead('citizen')}
            >
              <CheckCheck size={16} aria-hidden="true" />
              <span>Mark All as Read</span>
            </Button>
          )
        }
      />

      <div className="pill-bar" role="tablist" aria-label="Filter notifications">
        {NOTIF_FILTERS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={filter === tab}
            className={`filter-pill ${filter === tab ? 'active' : ''}`}
            onClick={() => setFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {visibleNotifications.length > 0 ? (
        <Card>
          <div className="stack-sm">
            {visibleNotifications.map((item) => (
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
                  <strong style={{ fontSize: '0.94rem' }}>{item.title}</strong>
                  <div className="nav-actions">
                    <span className="badge badge-neutral">{item.type}</span>
                    {!item.isRead && <StatusBadge status="info" label="Unread" />}
                    <span className="card-muted" style={{ fontSize: '0.78rem' }}>
                      {item.createdAt}
                    </span>
                  </div>
                </div>
                <p className="card-muted" style={{ marginTop: '0.35rem', fontSize: '0.88rem' }}>
                  {item.message}
                </p>
                <div className="nav-actions" style={{ marginTop: '0.55rem' }}>
                  <Link
                    to={item.relatedTo}
                    className="btn btn-secondary btn-sm"
                    onClick={() => markNotificationRead(item.id)}
                  >
                    Open Related Item
                  </Link>
                  {!item.isRead && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => markNotificationRead(item.id)}
                    >
                      Mark Read
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <EmptyState
          icon={Bell}
          title="No notifications in this view"
          description="Status updates, appointment confirmations, and portal announcements appear here."
        />
      )}
    </div>
  );
}
