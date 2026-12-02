import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import {
  evaluatePasswordStrength,
  useAuth,
} from '../../context/authConfig';
import Button from '../../components/common/Button';

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [errors, setErrors] = useState({});

  const { registerCitizen } = useAuth();
  const navigate = useNavigate();
  const strength = evaluatePasswordStrength(form.password);

  const handleChange = (field, value) => {
    setApiError('');
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (form.fullName.trim().length < 3) {
      nextErrors.fullName = 'Full name must be at least 3 characters.';
    }
    if (!/\S+@\S+\.\S+/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number.';
    }
    if (form.password.length < 8 || !/\d/.test(form.password)) {
      nextErrors.password =
        'Use at least 8 characters including a number and letters.';
    }
    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!form.acceptedTerms) {
      nextErrors.acceptedTerms = 'You must accept the Citizen Portal terms.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await registerCitizen({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      navigate('/citizen/dashboard', { replace: true });
    } catch (err) {
      setApiError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="stack-md">
      <div>
        <h2 className="page-title" style={{ fontSize: '1.5rem' }}>
          Citizen Registration
        </h2>
        <p className="page-subtitle">
          Officers & Admins receive credentials from the System Administrator.
        </p>
      </div>

      {apiError && (
        <div className="alert-banner alert-danger" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack-md" noValidate>
        <div className="form-field">
          <label htmlFor="reg-name" className="form-label">
            Full Name
          </label>
          <input
            id="reg-name"
            type="text"
            className={`form-input ${errors.fullName ? 'form-input-error' : ''}`}
            value={form.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            placeholder="Enter your legal full name"
          />
          {errors.fullName && <span className="form-error">{errors.fullName}</span>}
        </div>

        <div className="grid-2">
          <div className="form-field">
            <label htmlFor="reg-email" className="form-label">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              className={`form-input ${errors.email ? 'form-input-error' : ''}`}
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="name@example.com"
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="reg-phone" className="form-label">
              Mobile Number
            </label>
            <input
              id="reg-phone"
              type="tel"
              className={`form-input ${errors.phone ? 'form-input-error' : ''}`}
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="10-digit mobile number"
            />
            {errors.phone && <span className="form-error">{errors.phone}</span>}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="reg-password" className="form-label">
            Password
          </label>
          <div
            className={`input-with-icon ${errors.password ? 'form-input-error' : ''}`}
            style={{ backgroundColor: 'var(--color-bg-surface)' }}
          >
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              placeholder="Min. 8 chars with upper/lowercase & number"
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
          {form.password && (
            <div>
              <div className="strength-meter" aria-hidden="true">
                <div
                  className="strength-fill"
                  style={{ width: strength.width, backgroundColor: strength.color }}
                />
              </div>
              <span className="form-hint">
                Password strength: <strong>{strength.label}</strong>
              </span>
            </div>
          )}
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="reg-confirm" className="form-label">
            Confirm Password
          </label>
          <input
            id="reg-confirm"
            type={showPassword ? 'text' : 'password'}
            className={`form-input ${errors.confirmPassword ? 'form-input-error' : ''}`}
            value={form.confirmPassword}
            onChange={(e) => handleChange('confirmPassword', e.target.value)}
            placeholder="Re-enter your password"
          />
          {errors.confirmPassword && (
            <span className="form-error">{errors.confirmPassword}</span>
          )}
        </div>

        <div className="form-field">
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
            <input
              type="checkbox"
              checked={form.acceptedTerms}
              onChange={(e) => handleChange('acceptedTerms', e.target.checked)}
            />
            <span>I agree to the SmartGov AI Citizen Privacy & Security Terms.</span>
          </label>
          {errors.acceptedTerms && (
            <span className="form-error" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <AlertCircle size={14} aria-hidden="true" />
              {errors.acceptedTerms}
            </span>
          )}
        </div>

        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting ? 'Creating Account...' : 'Create Citizen Account'}
        </Button>
      </form>

      <p className="card-muted" style={{ textAlign: 'center' }}>
        Already registered?{' '}
        <Link to="/login" style={{ color: 'var(--color-secondary)', fontWeight: 600 }}>
          Sign in here
        </Link>
      </p>
    </div>
  );
}
