import { useState } from 'react';
import { apiRequest } from '../services/apiClient';
import {
  AUTH_STORAGE_KEY,
  AuthContext,
  DEMO_CREDENTIALS,
  DEMO_USERS,
} from './authConfig';

function readStoredSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStoredSession(session) {
  try {
    if (!session) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Manages authentication session backed by /api/v1/auth and /api/v1/users.
 * Never persists plain-text passwords in state or browser storage.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStoredSession());

  const saveSession = (nextSession) => {
    setSession(nextSession);
    writeStoredSession(nextSession);
  };

  const loginWithRoleDemo = async (role = 'citizen') => {
    const creds = DEMO_CREDENTIALS[role] || DEMO_CREDENTIALS.citizen;
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email: creds.email, password: creds.pass },
      });
      const next = { token: res.data.token, user: res.data.user };
      saveSession(next);
      return next.user;
    } catch {
      const demoUser = DEMO_USERS[role] || DEMO_USERS.citizen;
      saveSession({ token: null, user: demoUser });
      return demoUser;
    }
  };

  const login = async ({ email, password }) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: email.trim(), password },
    });
    const next = { token: res.data.token, user: res.data.user };
    saveSession(next);
    return next.user;
  };

  const registerCitizen = async ({ fullName, email, phone, password }) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: { fullName, email, phone, password },
    });
    const next = { token: res.data.token, user: res.data.user };
    saveSession(next);
    return next.user;
  };

  const updateProfile = async (profileUpdates) => {
    if (!session?.user) return;
    if (session.token) {
      const res = await apiRequest('/users/profile', {
        method: 'PATCH',
        token: session.token,
        body: profileUpdates,
      });
      saveSession({ token: session.token, user: res.data.user });
      return;
    }

    const updated = {
      ...session.user,
      fullName: profileUpdates.fullName ?? session.user.fullName,
      phone: profileUpdates.phone ?? session.user.phone,
      profile: {
        ...(session.user.profile || {}),
        ...(profileUpdates.profile || {}),
      },
    };
    saveSession({ token: null, user: updated });
  };

  const logout = () => {
    saveSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user: session?.user || null,
        token: session?.token || null,
        isAuthenticated: Boolean(session?.user),
        login,
        loginWithRoleDemo,
        registerCitizen,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
