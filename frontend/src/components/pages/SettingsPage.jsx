import React, { useState } from 'react';
import { Link } from '@reach/router';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { HomeFooter } from '../home/HomeFooter';
import { MobileNavDrawer } from '../home/MobileNavDrawer';
import { Icons } from '../home/HomeSVGs';

export const SettingsPage = () => {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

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
            <div className="dashboard-welcome-tag">ACCOUNT SETTINGS</div>
            <h1 className="dashboard-welcome-title">Settings</h1>
            <p className="dashboard-welcome-desc">
              Account preferences, saved addresses, and notification settings will be available here soon.
            </p>
          </div>

          <div className="dashboard-quick-actions" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/profile" className="dashboard-action-btn-link">
              Go to Profile
            </Link>
            <Link to="/security" className="dashboard-action-btn-link" style={{ backgroundColor: '#0B1B33' }}>
              Security &amp; Sessions
            </Link>
          </div>
        </div>

        <section className="dashboard-summary-card" style={{ textAlign: 'center', padding: 'clamp(2rem, 4vw, 3.5rem)' }}>
          <div style={{ display: 'inline-flex', marginBottom: '0.75rem', color: '#F57C00' }}>
            <Icons.Settings size="2.5rem" color="#F57C00" />
          </div>
          <h2 className="summary-card-title" style={{ justifyContent: 'center', marginBottom: '0.5rem' }}>
            Settings Page Coming Soon
          </h2>
          <p className="summary-card-desc" style={{ maxWidth: '30rem', margin: '0 auto 1.5rem auto' }}>
            We are preparing a dedicated settings area where you can manage your delivery addresses, communication preferences, and store notifications.
          </p>
          <Link to="/" className="dashboard-action-btn-link">
            Back to Store
          </Link>
        </section>
      </main>

      <HomeFooter />

      <MobileNavDrawer
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />
    </div>
  );
};

export default SettingsPage;
