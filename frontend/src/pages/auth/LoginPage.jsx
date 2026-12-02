import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from 'lucide-react';
import { getRoleHomePath, useAuth } from '../../context/authConfig';
import Button from '../../components/common/Button';

export default function LoginPage() {
  const [roleTab, setRoleTab] = useState('citizen');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login, loginWithRoleDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !/\S+@\S+\.\S+/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const signedIn = await login({ email, password });
      const destination =
        fromPath && fromPath.startsWith(`/${signedIn.role}`)
          ? fromPath
          : getRoleHomePath(signedIn.role);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoRole) => {
    setError('');
    setSubmitting(true);
    try {
      const signedIn = await loginWithRoleDemo(demoRole);
      navigate(getRoleHomePath(signedIn.role), { replace: true });
    } catch (err) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="stack-md">
      <div>
        <h2 className="page-title" style={{ fontSize: '1.6rem' }}>
          Sign In
        </h2>
        <p className="page-subtitle">
          Choose your portal role and enter your credentials to continue.
        </p>
      </div>

      <div
        className="role-segmented"
        role="tablist"
        aria-label="Select portal role"
      >
        {[
          { key: 'citizen', label: 'Citizen' },
          { key: 'officer', label: 'Officer' },
          { key: 'admin', label: 'Admin' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={roleTab === tab.key}
            className={`role-seg-btn ${roleTab === tab.key ? 'active' : ''}`}
            onClick={() => setRoleTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="alert-banner alert-danger" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack-md" noValidate>
        <div className="form-field">
          <label htmlFor="login-email" className="form-label">
            Email Address
          </label>
          <div className="glass-input-wrap">
            <Mail
              size={17}
              style={{ color: 'var(--color-text-muted)', flexShrink: 0 }}
              aria-hidden="true"
            />
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={`${roleTab}@smartgov.demo`}
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="form-field">
          <div className="card-meta-row">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <Link
              to="/forgot-password"
              style={{
                fontSize: '0.82rem',
                color: 'var(--color-secondary)',
                fontWeight: 600,
              }}
            >
              Forgot password?
            </Link>
          </div>
          <div className="glass-input-wrap">
            <Lock
              size={17}
              style={{ color: 'var(--color-text-muted)', flexShrink: 0 }}
              aria-hidden="true"
            />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ minHeight: '32px', padding: '0 0.4rem' }}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <Button type="submit" variant="primary" disabled={submitting}>
          <span>
            {submitting
              ? 'Signing In...'
              : `Sign In as ${roleTab.charAt(0).toUpperCase() + roleTab.slice(1)}`}
          </span>
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </form>

      {!import.meta.env.PROD && (
        <div
          style={{
            padding: '0.85rem 1rem',
            borderRadius: '14px',
            background: 'rgba(255, 255, 255, 0.65)',
            border: '1px solid rgba(255, 255, 255, 0.9)',
          }}
          className="stack-sm"
        >
          <span className="card-muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
            Quick Demo Access (Backend JWT Session)
          </span>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <Button
              variant="secondary"
              size="sm"
              disabled={submitting}
              onClick={() => handleDemoLogin('citizen')}
            >
              Demo Citizen
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={submitting}
              onClick={() => handleDemoLogin('officer')}
            >
              Demo Officer
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={submitting}
              onClick={() => handleDemoLogin('admin')}
            >
              Demo Admin
            </Button>
          </div>
        </div>
      )}

      <p className="card-muted" style={{ textAlign: 'center', fontSize: '0.9rem' }}>
        New citizen?{' '}
        <Link
          to="/register"
          style={{ color: 'var(--color-secondary)', fontWeight: 600 }}
        >
          Create a Citizen Account
        </Link>
      </p>
    </div>
  );
}
