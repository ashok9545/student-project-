import { createContext, useContext, useMemo, useState } from 'react';

import { apiRequest } from '../api/client';

const AuthContext = createContext(null);
const USER_KEY = 'smartlearn_user';
const TOKEN_KEY = 'smartlearn_token';
const MODE_KEY = 'smartlearn_mode';

const getStoredJson = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getStoredJson(USER_KEY));
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [mode, setMode] = useState(() => localStorage.getItem(MODE_KEY) || 'demo');

  const persistSession = (nextUser, nextToken, nextMode) => {
    setUser(nextUser);
    setToken(nextToken);
    setMode(nextMode);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(MODE_KEY, nextMode);
  };

  const login = async ({ email, password }) => {
    try {
      const payload = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password }
      });

      persistSession(payload.user, payload.token, 'live');
      return payload.user;
    } catch (error) {
      throw new Error(error.message || 'Invalid credentials');
    }
  };

  const register = async (form) => {
    try {
      const payload = await apiRequest('/auth/register', {
        method: 'POST',
        body: form
      });

      return payload;
    } catch (error) {
      throw new Error(error.message || 'Registration failed');
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setMode('demo');
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(MODE_KEY);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      mode,
      isAuthenticated: Boolean(user),
      login,
      logout,
      register
    }),
    [mode, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
