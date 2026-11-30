import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchMeApi } from '../api/authApi';
import {
  ACCESS_TOKEN_KEY,
  AUTH_EXPIRED_EVENT,
  REFRESH_TOKEN_KEY,
  USER_STORAGE_KEY,
  clearAuthStorage,
  getAccessToken,
} from '../api/httpClient';

const AuthContext = createContext(null);

function loadSavedUser() {
  try {
    const saved = localStorage.getItem(USER_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSavedUser);

  const login = useCallback((userData) => {
    setUser(userData);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
  }, []);

  const loginWithAuthResponse = useCallback((authData) => {
    if (authData?.accessToken) {
      localStorage.setItem(ACCESS_TOKEN_KEY, authData.accessToken);
    }
    if (authData?.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, authData.refreshToken);
    }
    if (authData?.user) {
      setUser(authData.user);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authData.user));
    }
  }, []);

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const next = { ...(prev || {}), ...updates };
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    clearAuthStorage();
  }, []);

  useEffect(() => {
    const handleExpired = () => setUser(null);
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, []);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) return;

    fetchMeApi()
      .then((freshUser) => {
        if (freshUser) {
          setUser(freshUser);
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(freshUser));
        }
      })
      .catch(() => {
        // Leave local user intact if backend is offline; httpClient clears tokens on invalid refresh
      });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        loginWithAuthResponse,
        updateUser,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
