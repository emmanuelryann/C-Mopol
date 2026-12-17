import React, { useState } from 'react';
import { navigate, useParams } from '@reach/router';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';
import { InputField } from '../common/InputField';
import { Button } from '../common/Button';
import { AlertNotice } from '../common/AlertNotice';

export const ResetPasswordForm = ({ token: propToken = '' }) => {
  const { openAuthModal } = useAuth();
  let params = {};
  try {
    params = useParams() || {};
  } catch {
    params = {};
  }
  const urlToken = propToken || params?.token || '';

  const [formData, setFormData] = useState({
    token: urlToken,
    password: '',
    confirmPassword: '',
  });
  const [clientErrors, setClientErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  const resetMutation = useMutation({
    mutationFn: ({ token, password }) => authService.resetPassword({ token, password }),
    onSuccess: (data) => {
      const isAdminRole = data?.role === 'admin' || data?.role === 'super_admin';
      setSuccessMessage(
        data?.message ||
          (isAdminRole
            ? 'Password reset successful! Redirecting to Admin Portal...'
            : 'Password reset successful! Redirecting to homepage...'),
      );
      setTimeout(() => {
        if (isAdminRole) {
          navigate('/admin-portal');
        } else {
          navigate('/');
          openAuthModal('login', 'Password reset successful! Please sign in with your new password.');
        }
      }, 1500);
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
    const effectiveToken = formData.token.trim();
    if (!effectiveToken) {
      errors.token = 'Password reset security key is required.';
    }
    if (!formData.password) {
      errors.password = 'New password is required.';
    } else if (formData.password.length < 8) {
      errors.password = 'New password must be at least 8 characters long.';
    } else if (!/[A-Z]/.test(formData.password)) {
      errors.password = 'New password must contain at least one uppercase letter (A-Z).';
    } else if (!/[0-9]/.test(formData.password)) {
      errors.password = 'New password must contain at least one number (0-9).';
    } else if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(formData.password)) {
      errors.password = 'New password must contain at least one special symbol (!@#$%^&* etc.).';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password.';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setClientErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    resetMutation.mutate({
      token: formData.token.trim(),
      password: formData.password,
    });
  };

  const rawErrorMessage = resetMutation.error?.message || 'Password reset failed.';
  const sanitizedErrorMessage = rawErrorMessage.replace(/token/gi, 'reset link');

  return (
    <div className="auth-form-content">
      {successMessage && <AlertNotice type="success" message={successMessage} />}

      {resetMutation.isError && (
        <div style={{ marginBottom: 'clamp(0.75rem, 1.5vw, 1rem)' }}>
          <AlertNotice
            type="error"
            message={sanitizedErrorMessage}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="auth-native-form">
        {!urlToken && (
          <InputField
            id="reset-token"
            name="token"
            label="Security Verification Key"
            placeholder="Paste your reset security key"
            value={formData.token}
            onChange={handleChange}
            error={clientErrors.token}
            required
            helperText="Check your email for your security reset link or verification key"
          />
        )}

        <InputField
          id="reset-password"
          name="password"
          type="password"
          label="New Password"
          placeholder="Min 8 chars, uppercase, number & symbol"
          value={formData.password}
          onChange={handleChange}
          error={clientErrors.password}
          required
          autoComplete="new-password"
          helperText="Must contain at least 8 characters, an uppercase letter, a number, and a symbol"
        />

        <InputField
          id="reset-confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm New Password"
          placeholder="Repeat your new password"
          value={formData.confirmPassword}
          onChange={handleChange}
          error={clientErrors.confirmPassword}
          required
          autoComplete="new-password"
        />

        <div className="form-submit-row">
          <Button
            type="submit"
            variant="primary"
            isLoading={resetMutation.isPending}
            fullWidth
          >
            Reset Password
          </Button>
        </div>

        <div className="auth-switch-prompt">
          <button
            type="button"
            className="auth-switch-link"
            onClick={() => {
              navigate('/');
              openAuthModal('login');
            }}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            Back to Log in
          </button>
        </div>
      </form>
    </div>
  );
};

export default ResetPasswordForm;
