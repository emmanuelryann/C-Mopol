import React, { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { SunLogo } from '../common/SunLogo';
import { Icons } from '../home/HomeSVGs';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { VerifyEmailForm } from './VerifyEmailForm';
import { AuthLegalFooter } from './AuthLegalFooter';

export const AuthModal = () => {
  const {
    isAuthModalOpen,
    authModalView,
    closeAuthModal,
    unverifiedEmail,
  } = useAuth();

  // Lock background scrolling across both html & body while modal is open
  useEffect(() => {
    if (!isAuthModalOpen || typeof document === 'undefined') return;

    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevHtmlOverscroll = htmlEl.style.overscrollBehavior;

    htmlEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';
    htmlEl.style.overscrollBehavior = 'none';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeAuthModal();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
      htmlEl.style.overscrollBehavior = prevHtmlOverscroll;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const getHeaderMeta = () => {
    switch (authModalView) {
      case 'signup':
        return {
          title: 'Create your account',
          subtitle: 'Join C-Mopol GH for faster checkouts, favorites, and order tracking.',
        };
      case 'forgot-password':
        return {
          title: 'Forgot Password?',
          subtitle: 'Enter your email address and we will send you a password reset link.',
        };
      case 'verify-email':
        return {
          title: 'Verify your email',
          subtitle: (
            <>
              We sent a 6-character code to{' '}
              <strong style={{ color: '#0B1B33', fontWeight: 700 }}>
                {unverifiedEmail || 'your email'}
              </strong>
              . Enter it below to complete your registration.
            </>
          ),
        };
      case 'login':
      default:
        return {
          title: 'Welcome Back!',
          subtitle: 'Sign in to continue where you left off.',
        };
    }
  };

  const { title, subtitle } = getHeaderMeta();

  return (
    <div
      className="auth-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={closeAuthModal}
    >
      <div
        className="auth-modal-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close X Button */}
        <button
          type="button"
          className="auth-modal-close-btn"
          onClick={closeAuthModal}
          aria-label="Close authentication modal"
        >
          <Icons.Close size="1.125rem" color="currentColor" />
        </button>

        <div className="auth-logo-center-box">
          <SunLogo size="clamp(2.75rem, 5vw, 3.25rem)" />
        </div>

        <header className="auth-header-box">
          <h2 id="auth-modal-title" className="auth-primary-title">
            {title}
          </h2>
          {subtitle && <p className="auth-subtitle-text">{subtitle}</p>}
        </header>

        <div className="auth-form-body">
          {authModalView === 'login' && <LoginForm />}
          {authModalView === 'signup' && <RegisterForm />}
          {authModalView === 'forgot-password' && <ForgotPasswordForm />}
          {authModalView === 'verify-email' && <VerifyEmailForm showUseAnotherAccount={true} />}
        </div>

        <AuthLegalFooter />
      </div>
    </div>
  );
};

export default AuthModal;
