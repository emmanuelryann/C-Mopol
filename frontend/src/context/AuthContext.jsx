import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { navigate } from '@reach/router';
import authService from '../services/authService';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

const MODAL_VIEW_KEY = 'c_mopol_auth_modal_view';

export const AuthProvider = ({ children }) => {
  const { showToast } = useToast();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const sessionToastShownRef = useRef(false);
  const isIntentionalLogoutRef = useRef(false);

  // Email shown during registration verification flow
  const [unverifiedEmail, setUnverifiedEmail] = useState(() => {
    try {
      return (typeof window !== 'undefined' && localStorage.getItem('c_mopol_unverified_email')) || '';
    } catch {
      return '';
    }
  });

  // Saved registration input data to re-populate sign up if user clicks "use another account" or reloads
  const [registrationFormData, setRegistrationFormData] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('c_mopol_reg_data');
        return saved ? JSON.parse(saved) : null;
      }
      return null;
    } catch {
      return null;
    }
  });

  // Global Auth Modal state (auto-resumes if user reloads mid-verification)
  const [authModalView, setAuthModalViewState] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const savedView = sessionStorage.getItem(MODAL_VIEW_KEY);
        const pendingEmail = localStorage.getItem('c_mopol_unverified_email');
        if (savedView === 'verify-email' && pendingEmail) {
          return 'verify-email';
        }
      }
    } catch {
      // Ignore storage error
    }
    return 'login';
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const savedView = sessionStorage.getItem(MODAL_VIEW_KEY);
        const pendingEmail = localStorage.getItem('c_mopol_unverified_email');
        return Boolean(savedView === 'verify-email' && pendingEmail);
      }
    } catch {
      // Ignore storage error
    }
    return false;
  });

  const [authModalNotice, setAuthModalNotice] = useState('');

  // In-memory form drafts (preserved when closing/reopening modal; passwords excluded; cleared on reload)
  const [loginDraft, setLoginDraft] = useState({ email: '' });
  const [signupDraft, setSignupDraft] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });

  const saveUnverifiedEmail = useCallback((email) => {
    setUnverifiedEmail(email);
    try {
      if (typeof window !== 'undefined') {
        if (email) {
          localStorage.setItem('c_mopol_unverified_email', email);
        } else {
          localStorage.removeItem('c_mopol_unverified_email');
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const saveRegistrationFormData = useCallback((data) => {
    setRegistrationFormData(data);
    try {
      if (typeof window !== 'undefined') {
        if (data) {
          localStorage.setItem('c_mopol_reg_data', JSON.stringify(data));
        } else {
          localStorage.removeItem('c_mopol_reg_data');
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setAuthModalView = useCallback((view, notice = '') => {
    setAuthModalViewState(view);
    setAuthModalNotice(notice);
    try {
      if (typeof window !== 'undefined') {
        if (view === 'verify-email') {
          sessionStorage.setItem(MODAL_VIEW_KEY, 'verify-email');
        } else {
          sessionStorage.removeItem(MODAL_VIEW_KEY);
        }
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const openAuthModal = useCallback(
    (view = 'login', notice = '') => {
      setAuthModalView(view, notice);
      setIsAuthModalOpen(true);
    },
    [setAuthModalView],
  );

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
    setAuthModalNotice('');
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem(MODAL_VIEW_KEY);
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const checkAuth = async () => {
    try {
      setIsLoading(true);
      const data = await authService.getProfile();
      const isStorefront =
        typeof window !== 'undefined' && !window.location.pathname.startsWith('/admin-portal');
      if (data && data.user) {
        if (isStorefront && ['admin', 'super_admin'].includes(data.user.role)) {
          setUser(null);
        } else {
          sessionToastShownRef.current = false;
          setUser(data.user);
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const handleForcedLogout = useCallback(
    (message) => {
      const lower = String(message || '').toLowerCase();
      const isDeletedAccount =
        lower.includes('no longer exists') || lower.includes('not found');
      const displayMsg = lower.includes('suspended')
        ? 'Your account has been suspended.'
        : message || 'Your session has ended. Please sign in again.';

      setUser((prev) => {
        if (prev && !isDeletedAccount && !sessionToastShownRef.current) {
          sessionToastShownRef.current = true;
          showToast(displayMsg, 'error', 4000);
        }
        if (prev) {
          isIntentionalLogoutRef.current = true;
          if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/admin-portal')) {
            navigate('/', { replace: true });
          }
          setTimeout(() => {
            isIntentionalLogoutRef.current = false;
          }, 500);
        }
        return null;
      });
    },
    [showToast],
  );

  // Immediately log out active users if their session is revoked or their account is suspended/deleted
  useEffect(() => {
    const handleSessionInvalidated = (e) => {
      handleForcedLogout(e?.detail?.message);
    };

    window.addEventListener('cmopol:session-invalidated', handleSessionInvalidated);
    return () => {
      window.removeEventListener('cmopol:session-invalidated', handleSessionInvalidated);
    };
  }, [handleForcedLogout]);

  useEffect(() => {
    if (!user) return undefined;

    const verifyActiveSession = async () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      try {
        const data = await authService.getProfile();
        if (!data?.user) {
          handleForcedLogout('Your session has ended. Please sign in again.');
        }
      } catch (err) {
        handleForcedLogout(err?.message || 'Your account session is no longer active.');
      }
    };

    const intervalId = setInterval(verifyActiveSession, 8000);
    const handleFocus = () => verifyActiveSession();
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user, handleForcedLogout]);

  const login = useCallback(
    (userData) => {
      sessionToastShownRef.current = false;
      isIntentionalLogoutRef.current = false;
      setUser(userData);
      setIsAuthModalOpen(false);
      setAuthModalNotice('');
      setLoginDraft({ email: '' });
      if (
        userData?.isEmailVerified ||
        (userData?.email &&
          unverifiedEmail &&
          userData.email.toLowerCase() === unverifiedEmail.toLowerCase())
      ) {
        saveUnverifiedEmail('');
        saveRegistrationFormData(null);
      }
      try {
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem(MODAL_VIEW_KEY);
          window.history.replaceState({ cmopolAuthed: true }, '', window.location.href);
        }
      } catch {
        // Ignore storage error
      }
    },
    [unverifiedEmail, saveUnverifiedEmail, saveRegistrationFormData],
  );

  const logout = useCallback(async () => {
    isIntentionalLogoutRef.current = true;
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setTimeout(() => {
        isIntentionalLogoutRef.current = false;
      }, 500);
    }
  }, []);

  const markEmailVerified = useCallback(() => {
    setUser((prev) => (prev ? { ...prev, isEmailVerified: true } : prev));
  }, []);

  const value = {
    user,
    setUser,
    isLoading,
    isAuthenticated: Boolean(user),
    unverifiedEmail,
    setUnverifiedEmail: saveUnverifiedEmail,
    registrationFormData,
    saveRegistrationFormData,
    loginDraft,
    setLoginDraft,
    signupDraft,
    setSignupDraft,
    login,
    logout,
    isIntentionalLogoutRef,
    checkAuth,
    markEmailVerified,
    isAuthModalOpen,
    authModalView,
    authModalNotice,
    setAuthModalNotice,
    setAuthModalView,
    openAuthModal,
    closeAuthModal,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
