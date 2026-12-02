import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Globe, LogOut, Menu, X } from 'lucide-react';
import emblem from '../../assets/emblem.svg';
import { PUBLIC_NAV_LINKS } from '../../routes/navigationConfig';
import { SUPPORTED_LANGUAGES, useLanguage } from '../../context/languageConfig';
import { getRoleHomePath, useAuth } from '../../context/authConfig';
import Button from '../common/Button';

/**
 * Sticky public portal navigation bar with role-aware auth actions and language selector.
 */
export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { language, setLanguage } = useLanguage();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);
  const dashboardPath = user ? getRoleHomePath(user.role) : '/citizen/dashboard';

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/login');
  };

  return (
    <header className="navbar-wrapper">
      <div className="tricolor-bar" aria-hidden="true" />
      <div className="container navbar">
        <Link to="/home" className="brand" onClick={closeMenu}>
          <img src={emblem} alt="" className="brand-logo" />
          <span className="brand-text">
            <span className="brand-name">SmartGov AI</span>
            <span className="brand-tag">Unified Citizen Services Portal</span>
          </span>
        </Link>

        <nav aria-label="Primary navigation">
          <ul className="nav-links">
            {PUBLIC_NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/home'}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-actions nav-actions-desktop">
          <label className="lang-picker" aria-label="Select portal language">
            <Globe size={15} aria-hidden="true" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Portal language"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </label>

          {isAuthenticated ? (
            <>
              <Button to={dashboardPath} variant="secondary" size="sm">
                Dashboard
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut size={15} aria-hidden="true" />
                <span>Logout</span>
              </Button>
            </>
          ) : (
            <>
              <Button to="/login" variant="outline" size="sm">
                Login
              </Button>
              <Button to="/register" variant="primary" size="sm">
                Register
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="btn btn-outline btn-sm mobile-menu-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <ul className="mobile-nav-list">
          {PUBLIC_NAV_LINKS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
                style={{ display: 'block' }}
                onClick={closeMenu}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="stack-sm">
          <label className="lang-picker lang-picker-mobile">
            <Globe size={16} aria-hidden="true" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Portal language"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </label>

          {isAuthenticated ? (
            <>
              <Button to={dashboardPath} variant="primary" onClick={closeMenu}>
                Go to Dashboard
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button to="/login" variant="outline" onClick={closeMenu}>
                Login
              </Button>
              <Button to="/register" variant="primary" onClick={closeMenu}>
                Register
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
