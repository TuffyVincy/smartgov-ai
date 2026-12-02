import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Bell, Menu } from 'lucide-react';
import Sidebar from '../components/navigation/Sidebar';
import { PORTAL_LABELS } from '../routes/navigationConfig';
import { useAuth } from '../context/authConfig';
import { usePortal } from '../context/portalConfig';
import StatusBadge from '../components/common/StatusBadge';

/**
 * Shell C: Reusable workspace layout for Citizen, Officer, and Admin portals.
 */
export default function DashboardLayout({ role = 'citizen' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const { notifications } = usePortal();
  const portalLabel = PORTAL_LABELS[role] || 'Workspace';
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="workspace-shell">
      <a href="#workspace-main" className="skip-link">
        Skip to workspace content
      </a>

      <Sidebar
        role={role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="workspace-main-col">
        <header className="workspace-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm mobile-menu-btn"
              aria-label="Open workspace menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={18} />
            </button>
            <strong style={{ color: 'var(--color-primary)', fontSize: '0.98rem' }}>
              {portalLabel}
            </strong>
          </div>

          <div className="nav-actions">
            <StatusBadge
              status="active"
              label={user?.fullName ? `${user.fullName} (${role})` : role}
            />
            {role === 'citizen' && (
              <Link
                to="/citizen/notifications"
                className="btn btn-outline btn-sm"
                aria-label={`View notifications (${unreadCount} unread)`}
              >
                <Bell size={16} aria-hidden="true" />
                {unreadCount > 0 && <span>{unreadCount}</span>}
              </Link>
            )}
          </div>
        </header>

        <main id="workspace-main" className="workspace-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
