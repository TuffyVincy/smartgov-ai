import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, X } from 'lucide-react';
import emblem from '../../assets/emblem.svg';
import {
  PORTAL_LABELS,
  PORTAL_SIDEBAR_LINKS,
} from '../../routes/navigationConfig';
import { useAuth } from '../../context/authConfig';

/**
 * Role-aware sidebar navigation for Citizen, Officer, and Admin workspaces.
 */
export default function Sidebar({ role = 'citizen', isOpen, onClose }) {
  const links = PORTAL_SIDEBAR_LINKS[role] || PORTAL_SIDEBAR_LINKS.citizen;
  const portalTitle = PORTAL_LABELS[role] || 'Workspace';
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/login');
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`sidebar ${isOpen ? 'open' : ''}`}
        aria-label={`${portalTitle} navigation`}
      >
        <div className="sidebar-header">
          <Link to="/home" className="brand" onClick={onClose}>
            <img src={emblem} alt="" className="brand-logo" />
            <span className="brand-text">
              <span className="brand-name">SmartGov AI</span>
              <span className="brand-tag">{portalTitle}</span>
            </span>
          </Link>
          <button
            type="button"
            className="btn btn-ghost btn-sm mobile-menu-btn"
            aria-label="Close sidebar"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
                onClick={onClose}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer stack-sm">
          {user && (
            <div style={{ padding: '0.25rem 0.65rem' }}>
              <strong style={{ display: 'block', fontSize: '0.88rem' }}>
                {user.fullName}
              </strong>
              <span className="card-muted" style={{ fontSize: '0.76rem' }}>
                {user.email}
              </span>
            </div>
          )}

          <Link to="/home" className="sidebar-link" onClick={onClose}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Public Portal</span>
          </Link>

          <button
            type="button"
            className="sidebar-link"
            style={{
              width: '100%',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: 'var(--color-danger)',
            }}
            onClick={handleLogout}
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
