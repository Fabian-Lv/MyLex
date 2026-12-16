import React, { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const storedUser = localStorage.getItem('mylex_user');
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        // Sync latest subscription_tier from backend (e.g. after Stripe webhook)
        api.get('/api/stripe/subscription-status')
          .then((res) => {
            const tier = res.data?.subscription_tier;
            if (tier && tier !== parsed.subscription_tier) {
              const updated = { ...parsed, subscription_tier: tier };
              setUser(updated);
              localStorage.setItem('mylex_user', JSON.stringify(updated));
            }
          })
          .catch(() => {});
      }
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();

    const handleLogoutEvent = () => {
      logout();
    };

    const handleMessage = async (event) => {
      if (event.source !== window || event.origin !== window.location.origin) return;
      if (event.data?.type === 'MYLEX_EXTENSION_READY') {
        const storedUser = localStorage.getItem('mylex_user');
        if (storedUser) {
          try {
            const data = await authService.getSyncToken();
            if (data?.access_token) {
              window.postMessage({ type: 'MYLEX_SYNC_TOKEN', token: data.access_token }, window.location.origin);
            }
          } catch (e) {
            console.error("Failed to sync extension token", e);
          }
        } else {
           window.postMessage({ type: 'MYLEX_EXTENSION_LOGOUT' }, window.location.origin);
        }
      }
    };
    
    window.addEventListener('auth:logout', handleLogoutEvent);
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('auth:logout', handleLogoutEvent);
      window.removeEventListener('message', handleMessage);
    };
  }, [checkAuth]);

  const loginWithGoogle = async (googleIdToken) => {
    setLoading(true);
    try {
      const data = await authService.loginWithGoogle(googleIdToken);
      if (data.status) {
        setUser(data.user);
        localStorage.setItem('mylex_user', JSON.stringify(data.user));
        if (data.access_token) {
          window.postMessage({ type: 'MYLEX_SYNC_TOKEN', token: data.access_token }, window.location.origin);
        }
        return { success: true };
      }
      return { success: false, message: 'Failed to sign in with Google.' };
    } catch (error) {
      return { success: false, message: error.response?.data?.detail || 'Server error.' };
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async (email, password) => {
    setLoading(true);
    try {
      const data = await authService.loginWithEmail(email, password);
      if (data.status) {
        setUser(data.user);
        localStorage.setItem('mylex_user', JSON.stringify(data.user));
        if (data.access_token) {
          window.postMessage({ type: 'MYLEX_SYNC_TOKEN', token: data.access_token }, window.location.origin);
        }
        return { success: true };
      }
      return { success: false, message: 'Failed to sign in.' };
    } catch (error) {
      return { success: false, message: error.response?.data?.detail || 'Server error.' };
    } finally {
      setLoading(false);
    }
  };

  const registerUser = async (email, name, password, age = null) => {
    setLoading(true);
    try {
      const data = await authService.registerUser(email, name, password, age);
      return { success: true, message: data.detail };
    } catch (error) {
      return { success: false, message: error.response?.data?.detail || 'Registration failed.' };
    } finally {
      setLoading(false);
    }
  };

  const verifyEmail = async (token) => {
    try {
      const data = await authService.verifyEmail(token);
      return { success: true, message: data.detail };
    } catch (error) {
      return { success: false, message: error.response?.data?.detail || 'Failed to verify email.' };
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
    } catch (e) {
      console.error("Error logging out", e);
    } finally {
      setUser(null);
      localStorage.removeItem('mylex_user');
      window.postMessage({ type: 'MYLEX_EXTENSION_LOGOUT' }, window.location.origin);
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, loginWithGoogle, loginWithEmail, registerUser, verifyEmail, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
