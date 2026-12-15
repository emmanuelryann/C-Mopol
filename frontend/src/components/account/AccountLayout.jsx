import React, { useState } from 'react';
import { Link } from '@reach/router';
import { useAuth } from '../../context/AuthContext';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { MobileNavDrawer } from '../home/MobileNavDrawer';
import { Icons } from '../home/HomeSVGs';

export const AccountLayout = ({ activeTab = 'profile', children }) => {
  const { user } = useAuth();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const initials = `${(user?.firstName || 'C').charAt(0)}${(user?.lastName || 'M').charAt(0)}`.toUpperCase();
  const fullName = user?.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : 'Member Account';

  const sidebarItems = [
    { key: 'profile', label: 'Profile', path: '/profile', icon: Icons.Account },
    { key: 'orders', label: 'My Orders', path: '/orders', icon: Icons.Package },
    { key: 'preferences', label: 'Preferences', path: '/preferences', icon: Icons.Settings },
  ];

  return (
    <div className="account-shell-root">
      <TopUtilityBar />

      <div className="sticky-header-container">
        <MainHeader onToggleMobileNav={() => setIsMobileNavOpen(true)} />
        <CategoriesNav />
      </div>

      <main className="account-shell-main">
        <div className="account-topbar-row">
          <Link to="/" className="account-back-shop-link">
            <span aria-hidden="true">←</span>
            <span>Back to Store</span>
          </Link>
        </div>

        <div className="account-shell-grid">
          {/* Account Header & Horizontal Navigation Tabs across all screens */}
          <aside className="account-sidebar-card" aria-label="Account Navigation">
            <div className="account-sidebar-user">
              <div className="account-user-avatar notranslate" translate="no">{initials}</div>
              <div className="account-user-meta">
                <span className="account-user-fullname notranslate" translate="no">{fullName}</span>
                <span className="account-user-email notranslate" translate="no">{user?.email || 'Not signed in'}</span>
              </div>
            </div>

            <nav className="account-sidebar-nav" role="tablist" aria-label="Account Sections">
              {sidebarItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeTab === item.key;
                return (
                  <Link
                    key={item.key}
                    to={item.path}
                    className={`account-sidebar-link ${isActive ? 'is-active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <IconComponent
                      size="1.0625rem"
                      color={isActive ? '#F57C00' : '#475569'}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Main Content Panel */}
          <section className="account-content-col">{children}</section>
        </div>
      </main>

      <MobileNavDrawer
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />
    </div>
  );
};

export default AccountLayout;
