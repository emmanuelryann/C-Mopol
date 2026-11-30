import React, { useState } from 'react';
import { Link, navigate } from '@reach/router';
import { useAuth } from '../../context/AuthContext';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { HomeFooter } from '../home/HomeFooter';
import { MobileNavDrawer } from '../home/MobileNavDrawer';
import { ShieldCheckIcon, MailIcon, UserIcon } from '../common/Icons';

export const ProfilePage = () => {
  const { user } = useAuth();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const handleNavigate = (path) => (e) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <div className="homepage-root">
      <TopUtilityBar />

      <div className="sticky-header-container">
        <MainHeader onToggleMobileNav={() => setIsMobileNavOpen(true)} />
        <CategoriesNav />
      </div>

      <main className="dashboard-page-container">
        <div className="dashboard-hero-banner">
          <div className="dashboard-hero-content">
            <div className="dashboard-welcome-tag">MY PROFILE</div>
            <h1 className="dashboard-welcome-title">
              Welcome back, {user?.firstName ? `${user.firstName}!` : 'Explorer!'}
            </h1>
            <p className="dashboard-welcome-desc">
              Manage your personal information, email verification, and security settings.
            </p>
          </div>

          <div className="dashboard-quick-actions">
            <Link to="/" className="dashboard-action-btn-link">
              Continue Shopping
            </Link>
          </div>
        </div>

        <div className="dashboard-cards-grid">
          {/* Profile Card */}
          <section className="dashboard-summary-card">
            <div className="summary-card-header">
              <span className="summary-card-icon"><UserIcon size="1.25rem" /></span>
              <h2 className="summary-card-title">Profile Summary</h2>
            </div>

            <div className="summary-details-list">
              <div className="summary-detail-row">
                <span className="detail-label">Full Name</span>
                <span className="detail-value">
                  {user?.firstName ? `${user.firstName} ${user.lastName}` : 'Guest User'}
                </span>
              </div>

              <div className="summary-detail-row">
                <span className="detail-label">Email Address</span>
                <span className="detail-value">{user?.email || 'Not signed in'}</span>
              </div>

              <div className="summary-detail-row">
                <span className="detail-label">Email Status</span>
                <span className={`detail-status-pill ${user?.isEmailVerified ? 'verified' : 'unverified'}`}>
                  {user?.isEmailVerified ? 'Verified' : 'Pending Verification'}
                </span>
              </div>

              <div className="summary-detail-row">
                <span className="detail-label">Account Role</span>
                <span className="detail-value">{user?.role || 'customer'}</span>
              </div>
            </div>
          </section>

          {/* Verification Status Card */}
          <section className="dashboard-summary-card">
            <div className="summary-card-header">
              <span className="summary-card-icon"><MailIcon size="1.25rem" /></span>
              <h2 className="summary-card-title">Email Verification</h2>
            </div>

            <p className="summary-card-desc">
              {user?.isEmailVerified
                ? 'Your email address has been verified. You have full access to orders, checkouts, and preferences.'
                : 'Your email address has not been verified yet. Verify your email to activate full account features.'}
            </p>

            {!user?.isEmailVerified && (
              <div style={{ marginTop: 'clamp(1rem, 2vw, 1.5rem)' }}>
                <Link
                  to="/profile/verify-email"
                  className="dashboard-action-btn-link"
                  onClick={handleNavigate('/profile/verify-email')}
                >
                  Verify Email Now
                </Link>
              </div>
            )}
          </section>

          {/* Security & Sessions Card */}
          <section className="dashboard-summary-card">
            <div className="summary-card-header">
              <span className="summary-card-icon"><ShieldCheckIcon size="1.25rem" /></span>
              <h2 className="summary-card-title">Security &amp; Device Sessions</h2>
            </div>

            <p className="summary-card-desc">
              Review logged in devices, revoke sessions on other devices, or update your password anytime.
            </p>

            <div style={{ marginTop: 'clamp(1rem, 2vw, 1.5rem)' }}>
              <Link
                to="/security"
                className="dashboard-action-btn-link"
                onClick={handleNavigate('/security')}
              >
                Manage Security &amp; Sessions
              </Link>
            </div>
          </section>
        </div>
      </main>

      <HomeFooter />

      <MobileNavDrawer
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />
    </div>
  );
};

export default ProfilePage;
