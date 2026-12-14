import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';
import { InputField } from '../common/InputField';
import { Button } from '../common/Button';
import { AlertNotice } from '../common/AlertNotice';
import { SocialAuthButtons } from './SocialAuthButtons';
import { AuthDivider } from './AuthDivider';

export const RegisterForm = () => {
  const {
    setAuthModalView,
    setUnverifiedEmail,
    registrationFormData,
    saveRegistrationFormData,
    signupDraft,
    setSignupDraft,
  } = useAuth();

  // Preserve draft across modal close/reopen; pre-fill from registrationFormData if returning from "use another account"
  const formData =
    signupDraft.firstName ||
    signupDraft.lastName ||
    signupDraft.email ||
    signupDraft.phone ||
    signupDraft.password ||
    signupDraft.confirmPassword
      ? signupDraft
      : {
          firstName: registrationFormData?.firstName || '',
          lastName: registrationFormData?.lastName || '',
          email: registrationFormData?.email || '',
          phone: registrationFormData?.phone || '',
          password: '',
          confirmPassword: '',
        };
  const setFormData = (updater) => {
    setSignupDraft((prev) => {
      const base =
        prev.firstName ||
        prev.lastName ||
        prev.email ||
        prev.phone ||
        prev.password ||
        prev.confirmPassword
          ? prev
          : {
              firstName: registrationFormData?.firstName || '',
              lastName: registrationFormData?.lastName || '',
              email: registrationFormData?.email || '',
              phone: registrationFormData?.phone || '',
              password: '',
              confirmPassword: '',
            };
      return typeof updater === 'function' ? updater(base) : updater;
    });
  };
  const [clientErrors, setClientErrors] = useState({});

  const registerMutation = useMutation({
    mutationFn: (userData) => authService.register(userData),
    onSuccess: () => {
      // Save form fields so they are preserved on reload or "use another account"
      saveRegistrationFormData({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
      });
      setUnverifiedEmail(formData.email.trim().toLowerCase());
      setAuthModalView('verify-email');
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
    if (!formData.firstName.trim()) {
      errors.firstName = 'First name is required.';
    }
    if (!formData.lastName.trim()) {
      errors.lastName = 'Last name is required.';
    }
    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please provide a valid email address.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.';
    } else if (!/[A-Z]/.test(formData.password)) {
      errors.password = 'Password must contain at least one uppercase letter (A-Z).';
    } else if (!/[0-9]/.test(formData.password)) {
      errors.password = 'Password must contain at least one number (0-9).';
    } else if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(formData.password)) {
      errors.password = 'Password must contain at least one special symbol (!@#$%^&* etc.).';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setClientErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    registerMutation.mutate({
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim() || undefined,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
    });
  };

  // Securely normalize duplicate email / conflict messages to avoid account enumeration
  const getSecureErrorMessage = () => {
    if (!registerMutation.error) return '';
    const err = registerMutation.error;
    const msg = (err.message || '').toLowerCase();
    if (
      err.status === 409 ||
      msg.includes('already exist') ||
      msg.includes('duplicate') ||
      msg.includes('user with this email')
    ) {
      return 'Unable to complete registration. If you already have an account, please log in.';
    }
    return err.message || 'Registration failed. Please check inputs.';
  };

  return (
    <div className="auth-form-content">
      <SocialAuthButtons />

      <AuthDivider text="OR" />

      {registerMutation.isError && (
        <AlertNotice
          type="error"
          message={getSecureErrorMessage()}
        />
      )}

      <form onSubmit={handleSubmit} noValidate className="auth-native-form">
        {/* Name Fields side by side */}
        <div className="form-fields-flex-row">
          <InputField
            id="register-firstName"
            name="firstName"
            label="First Name"
            placeholder="John"
            value={formData.firstName}
            onChange={handleChange}
            error={clientErrors.firstName}
            required
            className="flex-field-item"
          />

          <InputField
            id="register-lastName"
            name="lastName"
            label="Last Name"
            placeholder="Doe"
            value={formData.lastName}
            onChange={handleChange}
            error={clientErrors.lastName}
            required
            className="flex-field-item"
          />
        </div>

        <InputField
          id="register-email"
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
          id="register-phone"
          name="phone"
          type="tel"
          label="Phone number"
          placeholder="+1 (555) 000-0000 (optional)"
          value={formData.phone}
          onChange={handleChange}
          autoComplete="tel"
        />

        <InputField
          id="register-password"
          name="password"
          type="password"
          label="Password"
          placeholder="Min 8 chars, uppercase, number & symbol"
          value={formData.password}
          onChange={handleChange}
          error={clientErrors.password}
          required
          autoComplete="new-password"
          helperText="Must contain at least 8 characters, an uppercase letter, a number, and a symbol"
        />

        <InputField
          id="register-confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm Password"
          placeholder="Re-enter your password"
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
            isLoading={registerMutation.isPending}
            fullWidth
          >
            Create Account
          </Button>
        </div>
      </form>

      <div className="auth-switch-prompt">
        <span>Already have an account? </span>
        <button
          type="button"
          className="auth-switch-link"
          onClick={() => setAuthModalView('login')}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          Log in
        </button>
      </div>
    </div>
  );
};

export default RegisterForm;
