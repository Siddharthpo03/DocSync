import React, { createContext, useState, useEffect, useCallback } from 'react';

export const AuthContext = createContext();

function loadAuthFromStorage() {
  const storedToken = localStorage.getItem('token');
  const storedUser = localStorage.getItem('user');
  return {
    token: storedToken || null,
    user: storedUser ? (() => { try { return JSON.parse(storedUser); } catch { return null; } })() : null
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const syncFromStorage = useCallback(() => {
    const { token: t, user: u } = loadAuthFromStorage();
    setToken(t);
    setUser(u);
  }, []);

  useEffect(() => {
    syncFromStorage();
  }, [syncFromStorage]);

  // Sync auth when another tab logs in/out (prevents stale sessions across tabs)
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'token' || e.key === 'user') {
        syncFromStorage();
      }
    };
    const handleAuthLogout = () => syncFromStorage();
    window.addEventListener('storage', handleStorage);
    window.addEventListener('auth-logout', handleAuthLogout);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('auth-logout', handleAuthLogout);
    };
  }, [syncFromStorage]);

  const login = (tkn, usr) => {
    setToken(tkn);
    setUser(usr);
    localStorage.setItem('token', tkn);
    localStorage.setItem('user', JSON.stringify(usr));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
