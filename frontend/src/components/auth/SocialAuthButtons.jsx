import React, { useState } from 'react';
import { navigate } from '@reach/router';
import { GoogleIcon } from '../common/Icons';
import { AlertNotice } from '../common/AlertNotice';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import authService from '../../services/authService';

const loadGoogleScript = () =>
  new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Browser environment required.'));
      return;
    }
    if (window.google?.accounts?.oauth2) {
      resolve(window.google);
      return;
    }

    const existing = document.querySelector('script[data-google-gsi="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google));
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In script.')));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.setAttribute('data-google-gsi', 'true');
    script.onload = () => resolve(window.google);
    script.onerror = () => reject(new Error('Failed to load Google Sign-In script.'));
    document.head.appendChild(script);
  });

export const SocialAuthButtons = ({ onGoogleClick }) => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const [isBusy, setIsBusy] = useState(false);
  const [googleError, setGoogleError] = useState('');

  const handleGoogleAuth = async (e) => {
    e.preventDefault();
    if (onGoogleClick) {
      onGoogleClick(e);
      return;
    }

    setGoogleError('');
    setIsBusy(true);

    try {
      let clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || '';
      if (!clientId) {
        const cfg = await authService.getGoogleConfig();
        clientId = cfg?.clientId?.trim() || '';
      }

      if (!clientId) {
        setGoogleError('Google Sign-In is not configured yet. Please add GOOGLE_CLIENT_ID to your server .env.');
        setIsBusy(false);
        return;
      }

      const googleObj = await loadGoogleScript();
      if (!googleObj?.accounts?.oauth2) {
        throw new Error('Google Sign-In failed to initialize. Please try again.');
      }

      const tokenClient = googleObj.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (tokenResponse) => {
          if (tokenResponse?.error || !tokenResponse?.access_token) {
            setGoogleError(tokenResponse?.error_description || 'Google Sign-In was cancelled.');
            setIsBusy(false);
            return;
          }

          try {
            const data = await authService.loginWithGoogle({
              accessToken: tokenResponse.access_token,
            });
            if (data?.user) {
              login(data.user);
              showToast(
                `Welcome${data.user.firstName ? `, ${data.user.firstName}` : ''}! Signed in with Google.`,
                'success',
              );
            }
            if (typeof window !== 'undefined' && window.location.pathname.startsWith('/reset-password')) {
              navigate('/', { replace: true });
            }
          } catch (err) {
            setGoogleError(err?.message || 'Could not complete Google Sign-In.');
          } finally {
            setIsBusy(false);
          }
        },
        error_callback: () => {
          setGoogleError('Google Sign-In popup was closed or blocked.');
          setIsBusy(false);
        },
      });

      tokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      setGoogleError(err?.message || 'Unable to start Google Sign-In.');
      setIsBusy(false);
    }
  };

  return (
    <div className="social-auth-container">
      {googleError && (
        <AlertNotice type="error" message={googleError} onClose={() => setGoogleError('')} />
      )}
      <button
        type="button"
        className="social-btn social-google-btn"
        onClick={handleGoogleAuth}
        disabled={isBusy}
      >
        <span className="social-btn-icon"><GoogleIcon size="1.25rem" /></span>
        <span className="social-btn-label">
          {isBusy ? 'Connecting to Google...' : 'Continue with Google'}
        </span>
      </button>
    </div>
  );
};

export default SocialAuthButtons;
