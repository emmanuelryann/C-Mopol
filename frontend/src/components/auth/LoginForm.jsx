import React, { useState } from 'react';
import { Link, navigate } from '@reach/router';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';
import { InputField } from '../common/InputField';
import { Button } from '../common/Button';
import { AlertNotice } from '../common/AlertNotice';
import { SocialAuthButtons } from './SocialAuthButtons';
import { AuthDivider } from './AuthDivider';

export const LoginForm = () => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [clientErrors, setClientErrors] = useState({});

  const [successNotice, setSuccessNotice] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const searchParams = new URLSearchParams(window.location.search);
        if (searchParams.get('verified') === 'true') {
          return 'Email address verified and account created successfully! Please sign in with your credentials.';
        }
      }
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

  const [urlErrorNotice] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const searchParams = new URLSearchParams(window.location.search);
        if (searchParams.get('error')) {
          return 'This verification link is invalid or has expired. Please log in or request a new link.';
        }
      }
      return '';
    } catch {
      return '';
    }
  });

  const loginMutation = useMutation({
    mutationFn: (credentials) => authService.login(credentials),
    onSuccess: (data) => {
      if (data?.user) {
        login(data.user);
      }
      navigate('/', { replace: true });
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
    });
  };

  const handleNavigate = (path) => (e) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <div className="auth-form-content">
      {/* Social Logins */}
      <SocialAuthButtons />

      {/* Divider */}
      <AuthDivider text="OR" />

      {/* Success notice (e.g. after password change or email verification) */}
      {successNotice && (
        <AlertNotice
          type="success"
          message={successNotice}
          onClose={() => setSuccessNotice('')}
        />
      )}

      {/* URL Error notice (e.g. invalid verification link) */}
      {urlErrorNotice && !successNotice && (
        <AlertNotice
          type="error"
          message={urlErrorNotice}
        />
      )}

      {/* Backend API Error Banner */}
      {loginMutation.isError && (
        <AlertNotice
          type="error"
          message={loginMutation.error?.message || 'Login failed. Please verify credentials.'}
        />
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
            <Link
              to="/forgot-password"
              className="forgot-password-link"
              onClick={handleNavigate('/forgot-password')}
            >
              Forgot Password?
            </Link>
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

      {/* Switch to Sign Up */}
      <div className="auth-switch-prompt">
        <span>Don't have account yet? </span>
        <Link
          to="/signup"
          className="auth-switch-link"
          onClick={handleNavigate('/signup')}
        >
          Sign up
        </Link>
      </div>
    </div>
  );
};

export default LoginForm;
