import React, { useState, useEffect } from 'react';
import { Link } from '@reach/router';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import authService from '../../services/authService';
import { SunLogo } from '../common/SunLogo';
import { InputField } from '../common/InputField';
import { Button } from '../common/Button';
import { AlertNotice } from '../common/AlertNotice';
import { Icons } from '../home/HomeSVGs';
import { ConfirmLogoutModal } from '../common/ConfirmLogoutModal';
import { AdminOverviewSection } from '../admin/AdminOverviewSection';
import { AdminProductsSection } from '../admin/AdminProductsSection';
import { AdminCategoriesSection } from '../admin/AdminCategoriesSection';
import { AdminOrdersSection } from '../admin/AdminOrdersSection';
import { AdminInventorySection } from '../admin/AdminInventorySection';
import { AdminUsersSection } from '../admin/AdminUsersSection';
import { AdminPaymentsSection } from '../admin/AdminPaymentsSection';
import { AdminAuditLogsSection } from '../admin/AdminAuditLogsSection';
import { AdminAccountSection } from '../admin/AdminAccountSection';

const ADMIN_NAV_ITEMS = [
  { key: 'overview', label: 'Dashboard Overview', group: 'Analytics', icon: Icons.Grid },
  { key: 'products', label: 'Products & Media', group: 'Catalog', icon: Icons.Package },
  { key: 'categories', label: 'Categories', group: 'Catalog', icon: Icons.List },
  { key: 'orders', label: 'Orders & Fulfillment', group: 'Sales', icon: Icons.Truck },
  { key: 'inventory', label: 'Inventory Monitor', group: 'Sales', icon: Icons.Store },
  { key: 'payments', label: 'Payments & Revenue', group: 'Finance', icon: Icons.Card },
  { key: 'users', label: 'Users & Sessions', group: 'Access Control', icon: Icons.Account },
  { key: 'audit-logs', label: 'Security & Activity Logs', group: 'Access Control', icon: Icons.Shield, superAdminOnly: true },
  { key: 'account', label: 'Account & Password', group: 'Access Control', icon: Icons.Settings },
];

export const AdminPortalPage = () => {
  const { user, isAuthenticated, login, logout } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useBodyScrollLock(isMobileSidebarOpen);

  // Admin gate login state
  const [adminCreds, setAdminCreds] = useState({ email: '', password: '' });
  const [gateError, setGateError] = useState('');
  const [isGateSubmitting, setIsGateSubmitting] = useState(false);

  // Admin gate forgot-password state
  const [isForgotView, setIsForgotView] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotNotice, setForgotNotice] = useState({ type: '', text: '' });
  const [isForgotSubmitting, setIsForgotSubmitting] = useState(false);

  const isAdminUser = user?.role === 'admin' || user?.role === 'super_admin';

  // Lock browser Back button while an admin is signed in to prevent backing out
  useEffect(() => {
    if (!isAuthenticated || !isAdminUser) return undefined;
    window.history.pushState({ adminLocked: true }, '', window.location.href);
    const handlePopState = () => {
      window.history.pushState({ adminLocked: true }, '', window.location.href);
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isAuthenticated, isAdminUser]);

  const handleGateLogin = async (e) => {
    e.preventDefault();
    setGateError('');
    if (!adminCreds.email.trim() || !adminCreds.password) {
      setGateError('Please enter your administrator email and password.');
      return;
    }

    setIsGateSubmitting(true);
    try {
      const res = await authService.login({
        email: adminCreds.email.trim().toLowerCase(),
        password: adminCreds.password,
        portal: 'admin',
      });

      const loggedUser = res?.user;
      if (!loggedUser || !['admin', 'super_admin'].includes(loggedUser.role)) {
        await authService.logout();
        setGateError('Access denied. Administrator privileges are required for this portal.');
        return;
      }

      login(loggedUser);
      showToast('Signed in to Admin Portal successfully.', 'success');
      setAdminCreds({ email: '', password: '' });
    } catch (err) {
      setGateError(err?.message || 'Authentication failed.');
    } finally {
      setIsGateSubmitting(false);
    }
  };

  const handleAdminForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotNotice({ type: '', text: '' });
    setIsForgotSubmitting(true);
    try {
      const res = await authService.forgotPassword(forgotEmail.trim().toLowerCase());
      setForgotNotice({
        type: 'success',
        text: res?.message || 'If an account with that email exists, a password reset link has been sent.',
      });
    } catch (err) {
      setForgotNotice({
        type: 'error',
        text: err?.message || 'Unable to process request. Please try again.',
      });
    } finally {
      setIsForgotSubmitting(false);
    }
  };

  const handleConfirmAdminLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
      setIsLogoutModalOpen(false);
    }
  };

  // 1. Unauthenticated Admin Sign-In Gate (show form immediately without blocking screen)
  if (!isAuthenticated) {
    return (
      <div className="admin-gate-wrapper">
        <div className="admin-gate-card">
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <SunLogo size="3rem" />
          </div>

          <span className="admin-gate-badge">RESTRICTED ADMIN PORTAL</span>

          <div>
            <h1 className="admin-gate-title">
              {isForgotView ? 'Reset Admin Password' : 'Admin Operations Sign In'}
            </h1>
            <p className="admin-gate-sub">
              {isForgotView
                ? 'Enter your administrator email address and we will send you a password reset link.'
                : 'Authorized administrators and super admins only.'}
            </p>
          </div>

          {isForgotView ? (
            <>
              {forgotNotice.text && (
                <AlertNotice
                  type={forgotNotice.type}
                  message={forgotNotice.text}
                  onClose={() => setForgotNotice({ type: '', text: '' })}
                />
              )}

              <form onSubmit={handleAdminForgotSubmit} className="auth-native-form">
                <InputField
                  id="admin-forgot-email"
                  name="email"
                  type="email"
                  label="Administrator Email"
                  placeholder="Enter admin email address"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                />

                <div className="form-submit-row">
                  <Button type="submit" variant="primary" isLoading={isForgotSubmitting} fullWidth>
                    {isForgotSubmitting ? 'Sending Reset Link...' : 'Send Reset Link'}
                  </Button>
                </div>
              </form>

              <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
                <button
                  type="button"
                  className="auth-forgot-link"
                  onClick={() => {
                    setIsForgotView(false);
                    setForgotNotice({ type: '', text: '' });
                  }}
                >
                  ← Back to Admin Sign In
                </button>
              </div>
            </>
          ) : (
            <>
              {gateError && (
                <AlertNotice type="error" message={gateError} onClose={() => setGateError('')} />
              )}

              <form onSubmit={handleGateLogin} className="auth-native-form">
                <InputField
                  id="admin-login-email"
                  name="email"
                  type="email"
                  label="Administrator Email"
                  placeholder="Enter admin email address"
                  value={adminCreds.email}
                  onChange={(e) => setAdminCreds((p) => ({ ...p, email: e.target.value }))}
                  required
                />

                <InputField
                  id="admin-login-password"
                  name="password"
                  type="password"
                  label="Password"
                  placeholder="Enter administrator password"
                  value={adminCreds.password}
                  onChange={(e) => setAdminCreds((p) => ({ ...p, password: e.target.value }))}
                  rightLabelAction={
                    <button
                      type="button"
                      className="auth-forgot-link"
                      onClick={() => {
                        setGateError('');
                        setForgotNotice({ type: '', text: '' });
                        setForgotEmail(adminCreds.email || '');
                        setIsForgotView(true);
                      }}
                    >
                      Forgot Password?
                    </button>
                  }
                  required
                />

                <div className="form-submit-row">
                  <Button type="submit" variant="primary" isLoading={isGateSubmitting} fullWidth>
                    {isGateSubmitting ? 'Verifying administrator credentials...' : 'Sign In to Admin Portal'}
                  </Button>
                </div>
              </form>
            </>
          )}

          <div style={{ textAlign: 'center', marginTop: '0.25rem' }}>
            <Link to="/" style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#64748B' }}>
              ← Return to C-Mopol Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authenticated as Non-Admin Customer -> 403 Unauthorized Block
  if (!isAdminUser) {
    return (
      <div className="admin-gate-wrapper">
        <div className="admin-gate-card" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Icons.Shield size="2.75rem" color="#DC2626" />
          </div>
          <span className="admin-gate-badge" style={{ backgroundColor: '#FEF2F2', color: '#B91C1C', borderColor: '#FECACA' }}>
            403 ACCESS DENIED
          </span>
          <h1 className="admin-gate-title">Administrator Access Required</h1>
          <p className="admin-gate-sub">
            Your current account (<strong>{user?.email}</strong>) is a customer account and cannot access the Admin Portal.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginTop: '0.5rem' }}>
            <Link to="/" className="admin-btn-navy" style={{ justifyContent: 'center', padding: '0.75rem 1rem' }}>
              Return to Storefront
            </Link>
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={handleConfirmAdminLogout}
              style={{ padding: '0.6875rem 1rem' }}
            >
              Sign Out &amp; Switch to Admin Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Authorized Admin / Super Admin Workspace
  const activeMeta = ADMIN_NAV_ITEMS.find((item) => item.key === activeTab) || ADMIN_NAV_ITEMS[0];
  const groups = ['Analytics', 'Catalog', 'Sales', 'Finance', 'Access Control'];

  return (
    <div className="admin-shell-root">
      {/* Mobile Sidebar Backdrop */}
      <div
        className={`admin-sidebar-overlay ${isMobileSidebarOpen ? 'is-open' : ''}`}
        onClick={() => setIsMobileSidebarOpen(false)}
      />

      {/* Left Sidebar Navigation */}
      <aside className={`admin-sidebar ${isMobileSidebarOpen ? 'is-open' : ''}`} aria-label="Admin Navigation">
        <div className="admin-sidebar-brand">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <SunLogo size="2.25rem" />
            <div className="admin-brand-title-wrap">
              <span className="admin-brand-name">
                C.mopol <span className="admin-brand-accent">ADMIN</span>
              </span>
              <span className="admin-brand-sub">Operations Console</span>
            </div>
          </div>
          <button
            type="button"
            className="admin-sidebar-close-btn"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-label="Close admin sidebar"
          >
            <Icons.Close size="1.25rem" color="#FFFFFF" />
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          {groups.map((grp) => (
            <React.Fragment key={grp}>
              <div className="admin-nav-section-label">{grp}</div>
              {ADMIN_NAV_ITEMS.filter(
                (item) =>
                  item.group === grp &&
                  (!item.superAdminOnly || user.role === 'super_admin'),
              ).map((item) => {
                const IconComp = item.icon;
                const isActive = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    className={`admin-nav-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => {
                      setActiveTab(item.key);
                      setIsMobileSidebarOpen(false);
                    }}
                  >
                    <IconComp size="1.0625rem" color={isActive ? '#FFFFFF' : '#94A3B8'} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main-column">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open admin menu"
            >
              <Icons.Menu size="1.125rem" color="#0B1B33" />
            </button>
            <h1 className="admin-topbar-heading">{activeMeta.label}</h1>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-role-chip">
              {user.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
            </span>
            <span className="admin-user-email-label">{user.email}</span>
            <button
              type="button"
              className="admin-logout-btn"
              onClick={() => setIsLogoutModalOpen(true)}
            >
              <Icons.LogOut size="0.9375rem" color="#DC2626" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="admin-content-body">
          {activeTab === 'overview' && <AdminOverviewSection onNavigateTab={setActiveTab} />}
          {activeTab === 'products' && <AdminProductsSection />}
          {activeTab === 'categories' && <AdminCategoriesSection isSuperAdmin={user.role === 'super_admin'} />}
          {activeTab === 'orders' && <AdminOrdersSection />}
          {activeTab === 'inventory' && <AdminInventorySection />}
          {activeTab === 'payments' && <AdminPaymentsSection />}
          {activeTab === 'users' && (
            <AdminUsersSection currentAdminId={user._id} currentAdminRole={user.role} />
          )}
          {activeTab === 'audit-logs' && user.role === 'super_admin' && <AdminAuditLogsSection />}
          {activeTab === 'account' && <AdminAccountSection />}
        </main>
      </div>

      <ConfirmLogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmAdminLogout}
        isLoading={isLoggingOut}
      />
    </div>
  );
};

export default AdminPortalPage;
