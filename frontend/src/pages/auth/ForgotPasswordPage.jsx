import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import Button from '../../components/common/Button';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      setError('Please enter a valid registered email address.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="stack-md">
      <div>
        <h2 className="page-title" style={{ fontSize: '1.5rem' }}>
          Reset Your Password
        </h2>
        <p className="page-subtitle">
          Enter your registered email address to receive a time-limited reset link.
        </p>
      </div>

      {submitted ? (
        <div className="alert-banner alert-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>
            If an account exists for <strong>{email}</strong>, password reset
            instructions have been sent.
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="stack-md" noValidate>
          {error && (
            <div className="alert-banner alert-danger" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="forgot-email" className="form-label">
              Registered Email Address
            </label>
            <input
              id="forgot-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="citizen@example.com"
              required
            />
          </div>

          <Button type="submit" variant="primary">
            Send Reset Instructions
          </Button>
        </form>
      )}

      <p className="card-muted" style={{ textAlign: 'center' }}>
        Remembered your password?{' '}
        <Link to="/login" style={{ color: 'var(--color-secondary)', fontWeight: 600 }}>
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
