import { Link, Outlet } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import emblem from '../assets/emblem.svg';

/**
 * Shell B: Modern frosted-glass authentication layout for Login and Register.
 */
export default function AuthLayout() {
  return (
    <div className="auth-shell">
      <div className="tricolor-bar" aria-hidden="true" />
      <header className="auth-topbar container">
        <Link to="/login" className="brand">
          <img src={emblem} alt="" className="brand-logo" />
          <span className="brand-text">
            <span className="brand-name">SmartGov AI</span>
            <span className="brand-tag">Unified Digital Governance</span>
          </span>
        </Link>
        <Link to="/home" className="btn btn-outline btn-sm">
          <span>Explore Public Portal</span>
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>

      <main className="auth-center">
        <div className="auth-card">
          <section className="auth-brand-panel" aria-label="Portal highlights">
            <div className="stack-md">
              <span
                className="badge"
                style={{
                  width: 'fit-content',
                  background: 'rgba(255, 255, 255, 0.16)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.28)',
                }}
              >
                <ShieldCheck size={14} aria-hidden="true" />
                Verified Citizen Gateway
              </span>

              <h1 style={{ margin: 0, fontSize: '1.75rem', lineHeight: 1.22 }}>
                Welcome to SmartGov AI
              </h1>
              <p style={{ margin: 0, color: '#dbeafe', fontSize: '0.94rem' }}>
                One frosted digital desk for citizen services, AI welfare
                recommendations, verified document vaults, and live tracking.
              </p>
            </div>

            <div className="auth-glass-stat-grid">
              <div className="auth-glass-chip">
                <strong style={{ display: 'block', fontSize: '1.25rem' }}>12+</strong>
                <span style={{ fontSize: '0.78rem', color: '#dbeafe' }}>
                  Digital Services
                </span>
              </div>
              <div className="auth-glass-chip">
                <strong style={{ display: 'block', fontSize: '1.25rem' }}>AI</strong>
                <span style={{ fontSize: '0.78rem', color: '#dbeafe' }}>
                  Scheme Matcher
                </span>
              </div>
              <div className="auth-glass-chip">
                <strong style={{ display: 'block', fontSize: '1.25rem' }}>3 Roles</strong>
                <span style={{ fontSize: '0.78rem', color: '#dbeafe' }}>
                  Citizen • Officer • Admin
                </span>
              </div>
              <div className="auth-glass-chip">
                <strong style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '1.05rem' }}>
                  <Sparkles size={15} aria-hidden="true" /> 24/7
                </strong>
                <span style={{ fontSize: '0.78rem', color: '#dbeafe' }}>
                  Grounded AI Guide
                </span>
              </div>
            </div>
          </section>

          <section className="auth-form-panel">
            <Outlet />
          </section>
        </div>
      </main>
    </div>
  );
}
