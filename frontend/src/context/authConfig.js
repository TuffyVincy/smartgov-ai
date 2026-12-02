import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

export const AUTH_STORAGE_KEY = 'smartgov_auth_session_v2';

export const DEMO_CREDENTIALS = {
  citizen: { email: 'citizen@smartgov.demo', pass: 'Citizen@123' },
  officer: { email: 'officer@smartgov.demo', pass: 'Officer@123' },
  admin: { email: 'admin@smartgov.demo', pass: 'Admin@123' },
};

export const DEMO_USERS = {
  citizen: {
    id: 'CIT-1001',
    fullName: 'Ananya Krishnan',
    email: 'citizen@smartgov.demo',
    phone: '9876543210',
    role: 'citizen',
    profile: {
      dob: '2003-06-14',
      gender: 'Female',
      annualIncome: 180000,
      occupation: 'Student',
      education: 'B.E. Computer Science',
      category: 'OBC',
      state: 'Tamil Nadu',
      district: 'Chennai',
      address: '42 Lakeview Road, Adyar, Chennai - 600020',
    },
  },
  officer: {
    id: 'OFF-204',
    fullName: 'Rajesh Verma',
    email: 'officer@smartgov.demo',
    phone: '9811122334',
    role: 'officer',
    department: 'Revenue Department',
  },
  admin: {
    id: 'ADM-001',
    fullName: 'Dr. Kavita Nair',
    email: 'admin@smartgov.demo',
    phone: '9800011223',
    role: 'admin',
    department: 'State E-Governance Mission',
  },
};

export function getRoleHomePath(role) {
  if (role === 'officer') return '/officer/dashboard';
  if (role === 'admin') return '/admin/dashboard';
  return '/citizen/dashboard';
}

export function evaluatePasswordStrength(password = '') {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score, label: 'Weak', color: 'var(--color-danger)', width: '25%' };
  if (score === 2) return { score, label: 'Fair', color: 'var(--color-saffron)', width: '50%' };
  if (score === 3) return { score, label: 'Good', color: 'var(--color-secondary)', width: '75%' };
  return { score, label: 'Strong', color: 'var(--color-green)', width: '100%' };
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
