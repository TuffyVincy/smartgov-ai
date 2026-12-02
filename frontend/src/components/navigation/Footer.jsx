import { Link } from 'react-router-dom';
import emblem from '../../assets/emblem.svg';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Reusable accessible 4-column government portal footer.
 */
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="brand" style={{ color: '#ffffff', marginBottom: '0.75rem' }}>
            <img src={emblem} alt="" className="brand-logo" />
            <span className="brand-text">
              <span className="brand-name">SmartGov AI</span>
              <span className="brand-tag" style={{ color: '#cbd5e1' }}>
                Unified E-Governance Portal
              </span>
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#cbd5e1' }}>
            Accessible digital public services, AI-assisted scheme discovery,
            and transparent application tracking for citizens and officials.
          </p>
        </div>

        <div>
          <h2 className="footer-heading">Citizen Services</h2>
          <ul className="footer-list">
            <li><Link to="/services">All Services</Link></li>
            <li><Link to="/schemes">Government Schemes</Link></li>
            <li><Link to="/citizen/applications">Track Application</Link></li>
            <li><Link to="/citizen/appointments">Book Appointment</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Portal Access</h2>
          <ul className="footer-list">
            <li><Link to="/citizen/dashboard">Citizen Dashboard</Link></li>
            <li><Link to="/officer/dashboard">Officer Portal</Link></li>
            <li><Link to="/admin/dashboard">Admin Portal</Link></li>
            <li><Link to="/citizen/ai-assistant">AI Assistant</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Help & Information</h2>
          <ul className="footer-list">
            <li><Link to="/about">About SmartGov AI</Link></li>
            <li><Link to="/faqs">FAQs</Link></li>
            <li><Link to="/contact">Contact & Support</Link></li>
            <li>Helpline: 1800-000-2026 (Toll-Free)</li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {CURRENT_YEAR} SmartGov AI. Final-Year E-Governance Project.</span>
        <span>Built with React, Vite & Accessible Design Standards</span>
      </div>
    </footer>
  );
}
