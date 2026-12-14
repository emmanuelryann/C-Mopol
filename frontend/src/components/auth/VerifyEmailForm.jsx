import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';
import { Button } from '../common/Button';
import { AlertNotice } from '../common/AlertNotice';

const RESEND_COOLDOWN_SECONDS = 120; // 2 minutes timer

export const VerifyEmailForm = ({ showUseAnotherAccount = true, onVerified = null }) => {
  const {
    unverifiedEmail,
    markEmailVerified,
    saveRegistrationFormData,
    setUnverifiedEmail,
    setAuthModalView,
  } = useAuth();
  const [code, setCode] = useState(() => {
    if (typeof window !== 'undefined') {
      const urlCode = new URLSearchParams(window.location.search).get('code');
      return urlCode ? urlCode.trim().toUpperCase().slice(0, 6) : '';
    }
    return '';
  });
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const urlEmail = params.get('email');
    if (urlEmail && !unverifiedEmail) {
      setUnverifiedEmail(urlEmail.trim().toLowerCase());
    }
  }, [unverifiedEmail, setUnverifiedEmail]);

  const storageKey = `c_mopol_resend_cooldown_${(unverifiedEmail || 'default').toLowerCase()}`;

  // Initialize countdown: check if cooldown is stored in sessionStorage;
  // if not, activate initial 2-minute timer immediately since an email was just sent
  const [countdown, setCountdown] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const storedExpiry = sessionStorage.getItem(storageKey);
        if (storedExpiry) {
          const remaining = Math.ceil((parseInt(storedExpiry, 10) - Date.now()) / 1000);
          if (remaining > 0) return remaining;
        }
        // Activate 2-minute timer for the link that was just sent
        const initialExpiry = Date.now() + RESEND_COOLDOWN_SECONDS * 1000;
        sessionStorage.setItem(storageKey, String(initialExpiry));
        return RESEND_COOLDOWN_SECONDS;
      }
    } catch {
      // Fallback
    }
    return RESEND_COOLDOWN_SECONDS;
  });

  // Countdown interval effect
  useEffect(() => {
    if (countdown <= 0) return;

    const intervalId = setInterval(() => {
      try {
        const storedExpiry = sessionStorage.getItem(storageKey);
        if (storedExpiry) {
          const remaining = Math.ceil((parseInt(storedExpiry, 10) - Date.now()) / 1000);
          if (remaining <= 0) {
            setCountdown(0);
            sessionStorage.removeItem(storageKey);
            clearInterval(intervalId);
            return;
          }
          setCountdown(remaining);
          return;
        }
      } catch {
        // Fallback
      }

      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [countdown, storageKey]);

  // Format seconds to M:SS (e.g. 1:59)
  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const verifyMutation = useMutation({
    mutationFn: (data) => authService.verifyEmail(data),
    onSuccess: (res) => {
      if (onVerified) {
        // Flow from Profile verification
        markEmailVerified();
        setStatusMessage({
          type: 'success',
          text: res?.message || 'Email successfully verified! Redirecting to dashboard...',
        });
        setTimeout(() => {
          onVerified();
        }, 1500);
      } else {
        // Flow from Registration completion:
        // Clear saved registration form data so the login fields are empty
        try {
          if (saveRegistrationFormData) saveRegistrationFormData(null);
          if (setUnverifiedEmail) setUnverifiedEmail('');
          sessionStorage.setItem(
            'auth_notice',
            'Email address verified and account created successfully! Please sign in with your credentials.'
          );
          localStorage.removeItem('c_mopol_reg_data');
          localStorage.removeItem('c_mopol_unverified_email');
          sessionStorage.removeItem(storageKey);
        } catch {
          // Ignore storage errors
        }

        setStatusMessage({
          type: 'success',
          text: res?.message || 'Email successfully verified! Opening login...',
        });
        setTimeout(() => {
          setAuthModalView(
            'login',
            'Email address verified and account created successfully! Please sign in with your credentials.',
          );
        }, 1200);
      }
    },
    onError: (err) => {
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Verification failed. Please check the code.',
      });
    },
  });

  const resendMutation = useMutation({
    mutationFn: () => authService.resendVerification(unverifiedEmail),
    onSuccess: (res) => {
      // Restart the 2-minute timer on successful resend
      const newExpiry = Date.now() + RESEND_COOLDOWN_SECONDS * 1000;
      try {
        sessionStorage.setItem(storageKey, String(newExpiry));
      } catch {
        // Ignore
      }
      setCountdown(RESEND_COOLDOWN_SECONDS);

      setStatusMessage({
        type: 'success',
        text: res?.message || 'Verification code resent! Please check your inbox.',
      });
    },
    onError: (err) => {
      const remainingSeconds = err?.data?.remainingSeconds || err?.remainingSeconds;
      if (remainingSeconds && Number(remainingSeconds) > 0) {
        const sec = Number(remainingSeconds);
        setCountdown(sec);
        try {
          sessionStorage.setItem(storageKey, String(Date.now() + sec * 1000));
        } catch {
          // Ignore
        }
      }
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Failed to resend verification code. Please try again later.',
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!code.trim()) {
      setStatusMessage({ type: 'error', text: 'Please enter the verification code.' });
      return;
    }
    verifyMutation.mutate({ code: code.trim(), email: unverifiedEmail });
  };

  return (
    <div className="auth-form-content verify-email-content">
      {statusMessage.text && (
        <AlertNotice
          type={statusMessage.type}
          message={statusMessage.text}
          onClose={() => setStatusMessage({ type: '', text: '' })}
        />
      )}

      <form onSubmit={handleSubmit} noValidate className="auth-native-form">
        <div className="verify-code-input-wrapper">
          <input
            id="verification-code"
            name="code"
            type="text"
            className="verification-code-input"
            placeholder="12MP3PD"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={10}
            autoComplete="one-time-code"
            aria-label="Verification code"
            required
          />
        </div>

        <div className="form-submit-row">
          <Button
            type="submit"
            variant="primary"
            isLoading={verifyMutation.isPending}
            fullWidth
          >
            Verify Code
          </Button>
        </div>
      </form>

      {/* Secondary Actions */}
      <div className="verify-email-actions">
        <button
          type="button"
          onClick={() => resendMutation.mutate()}
          disabled={resendMutation.isPending || countdown > 0}
          className="verify-text-action-link"
          aria-disabled={resendMutation.isPending || countdown > 0}
        >
          {resendMutation.isPending
            ? 'Resending code...'
            : countdown > 0
            ? `Resend verification Email in ${formatCountdown(countdown)}`
            : 'Resend verification Email'}
        </button>

        {/* Shown during initial registration verification, hidden on profile verification */}
        {showUseAnotherAccount && (
          <button
            type="button"
            className="verify-text-action-link"
            onClick={() => setAuthModalView('signup')}
          >
            Use another account
          </button>
        )}
      </div>
    </div>
  );
};

export default VerifyEmailForm;
