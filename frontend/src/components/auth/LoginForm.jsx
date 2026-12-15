import React, { useState, useEffect } from 'react';
import { navigate } from '@reach/router';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import authService from '../../services/authService';
import { InputField } from '../common/InputField';
import { Button } from '../common/Button';
import { AlertNotice } from '../common/AlertNotice';
import { SocialAuthButtons } from './SocialAuthButtons';
import { AuthDivider } from './AuthDivider';

export const LoginForm = () => {
  const {
    user,
    login,
    setAuthModalView,
    authModalNotice,
    setAuthModalNotice,
    unverifiedEmail,
    setUnverifiedEmail,
    loginDraft,
    setLoginDraft,
  } = useAuth();

  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const formData = { email: loginDraft.email || '', password };
  const setFormData = (updater) => {
    const next = typeof updater === 'function' ? updater(formData) : updater;
    if (next.email !== undefined) {
      setLoginDraft({ email: next.email });
    }
    if (next.password !== undefined) {
      setPassword(next.password);
    }
  };
  const [clientErrors, setClientErrors] = useState({});
  const [successNotice, setSuccessNotice] = useState(() => {
    try {
      const notice = sessionStorage.getItem('auth_notice');
      if (notice) {
        sessionStorage.removeItem('auth_notice');
        return notice;
      }
      return '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    if (authModalNotice) {
      setSuccessNotice(authModalNotice);
    }
  }, [authModalNotice]);

  const loginMutation = useMutation({
    mutationFn: (credentials) => authService.login(credentials),
    onSuccess: (data) => {
      if (data?.user) {
        login(data.user);
        showToast(
          `Welcome back${data.user.firstName ? `, ${data.user.firstName}` : ''}! You are signed in.`,
          'success',
        );
      }
      if (typeof window !== 'undefined' && window.location.pathname.startsWith('/reset-password')) {
        navigate('/', { replace: true });
      }
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (clientErrors[name]) {
      setClientErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please provide a valid email address.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    }

    setClientErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    loginMutation.mutate({
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      portal: 'storefront',
    });
  };

  const errMsg = loginMutation.error?.message || '';
  const needsEmailVerification = errMsg.toLowerCase().includes('email verification');

  return (
    <div className="auth-form-content">
      {/* Social Logins */}
      <SocialAuthButtons />

      {/* Divider */}
      <AuthDivider text="OR" />

      {/* Resume pending verification banner if user previously closed modal during OTP step */}
      {unverifiedEmail && !successNotice && !user && (
        <div
          style={{
            backgroundColor: '#FFF7ED',
            border: '0.0625rem solid #FED7AA',
            borderRadius: '0.5rem',
            padding: '0.625rem 0.875rem',
            marginBottom: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            flexWrap: 'wrap',
            fontSize: '0.8125rem',
            color: '#9A3412',
          }}
        >
          <span>
            Pending verification for <strong>{unverifiedEmail}</strong>
          </span>
          <button
            type="button"
            onClick={() => setAuthModalView('verify-email')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#EA580C',
              fontWeight: 700,
              cursor: 'pointer',
              padding: 0,
              fontSize: '0.8125rem',
              textDecoration: 'underline',
            }}
          >
            Resume verification →
          </button>
        </div>
      )}

      {/* Success / Info notice */}
      {successNotice && (
        <AlertNotice
          type="success"
          message={successNotice}
          onClose={() => {
            setSuccessNotice('');
            if (setAuthModalNotice) setAuthModalNotice('');
          }}
        />
      )}

      {/* Backend API Error Banner */}
      {loginMutation.isError && (
        <div style={{ marginBottom: '0.75rem' }}>
          <AlertNotice
            type="error"
            message={errMsg || 'Login failed. Please verify credentials.'}
          />
          {needsEmailVerification && formData.email.trim() && (
            <button
              type="button"
              onClick={() => {
                setUnverifiedEmail(formData.email.trim().toLowerCase());
                setAuthModalView('verify-email');
              }}
              style={{
                marginTop: '0.375rem',
                background: 'transparent',
                border: 'none',
                color: '#F57C00',
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: 'pointer',
                padding: 0,
                textDecoration: 'underline',
              }}
            >
              Enter verification code now →
            </button>
          )}
        </div>
      )}

      {/* Email / Password Form */}
      <form onSubmit={handleSubmit} noValidate className="auth-native-form">
        <InputField
          id="login-email"
          name="email"
          type="email"
          label="Email address"
          placeholder="Example@gmail.com"
          value={formData.email}
          onChange={handleChange}
          error={clientErrors.email}
          required
          autoComplete="email"
        />

        <InputField
          id="login-password"
          name="password"
          type="password"
          label="Password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          error={clientErrors.password}
          required
          autoComplete="current-password"
          rightLabelAction={
            <button
              type="button"
              className="forgot-password-link"
              onClick={() => setAuthModalView('forgot-password')}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              Forgot Password?
            </button>
          }
        />

        <div className="form-submit-row">
          <Button
            type="submit"
            variant="primary"
            isLoading={loginMutation.isPending}
            fullWidth
          >
            Log in
          </Button>
        </div>
      </form>

      {/* Switch to Sign Up inside Modal */}
      <div className="auth-switch-prompt">
        <span>Don't have account yet? </span>
        <button
          type="button"
          className="auth-switch-link"
          onClick={() => setAuthModalView('signup')}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          Sign up
        </button>
      </div>
    </div>
  );
};

export default LoginForm;
