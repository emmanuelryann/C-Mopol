import React, { useState } from 'react';
import { Link, navigate } from '@reach/router';
import { useAuth } from '../../context/AuthContext';
import { ConfirmLogoutModal } from '../common/ConfirmLogoutModal';
import { LogoBrand, Icons } from './HomeSVGs';

export const MobileNavDrawer = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!isOpen && !isLogoutModalOpen) return null;

  const accountDestination = user ? '/profile' : '/login';
  const accountLabel = user ? 'Profile' : 'Sign In';

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      const path = typeof window !== 'undefined' ? window.location.pathname : '';
      if (
        path.startsWith('/profile') ||
        path.startsWith('/orders') ||
        path.startsWith('/preferences') ||
        path.startsWith('/security')
      ) {
        navigate('/login');
      }
    } finally {
      setIsLoggingOut(false);
      setIsLogoutModalOpen(false);
      onClose();
    }
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Audio & Headphones', path: '/category/audio' },
    { label: 'Chargers & Adapters', path: '/category/charging' },
    { label: 'Cables & Converters', path: '/category/cables' },
    { label: 'Power Banks', path: '/category/power-banks' },
    { label: 'Storage & Memory', path: '/category/storage' },
    { label: 'Gaming Gear', path: '/category/gaming' },
    { label: 'Best Sellers', path: '/category/best-sellers' },
  ];

  return (
    <>
      {isOpen && (
        <div className="mobile-drawer-overlay" onClick={onClose}>
          <aside className="mobile-drawer-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <LogoBrand size="2rem" />
              <button type="button" className="mobile-drawer-close-btn" onClick={onClose} aria-label="Close menu">
                <Icons.Close size="1.25rem" color="#0B1B33" />
              </button>
            </div>

            {/* User Auth Card */}
            <div className="mobile-drawer-auth-card">
              <Link to={accountDestination} className="mobile-drawer-auth-btn" onClick={onClose}>
                {user ? (
                  <Icons.Account size="1.25rem" color="#FFFFFF" />
                ) : (
                  <Icons.UserPlus size="1.25rem" color="#FFFFFF" />
                )}
                <span>{accountLabel}</span>
              </Link>
              {user ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.625rem', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <Link
                    to="/orders"
                    className="mobile-drawer-login-link"
                    style={{ margin: 0 }}
                    onClick={onClose}
                  >
                    My Orders
                  </Link>
                  <Link
                    to="/preferences"
                    className="mobile-drawer-login-link"
                    style={{ margin: 0 }}
                    onClick={onClose}
                  >
                    Preferences
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsLogoutModalOpen(true)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#DC2626',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link to="/signup" className="mobile-drawer-login-link" onClick={onClose}>
                  Don't have an account? Sign Up
                </Link>
              )}
            </div>

            {/* Navigation Links */}
            <nav className="mobile-drawer-nav">
              <span className="mobile-drawer-nav-title">Categories & Explore</span>
              <div className="mobile-drawer-links-list">
                {navLinks.map((item, idx) => (
                  <Link key={idx} to={item.path} className="mobile-drawer-link" onClick={onClose}>
                    <span>{item.label}</span>
                    <span className="mobile-link-arrow">→</span>
                  </Link>
                ))}
              </div>
            </nav>

            {/* Help Contact */}
            <div className="mobile-drawer-footer">
              <a href="tel:+233501234567" className="mobile-drawer-help-btn">
                <Icons.Phone size="1.125rem" color="#F57C00" />
                <span>Need Help? +233 50 123 4567</span>
              </a>
            </div>
          </aside>
        </div>
      )}

      <ConfirmLogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        isLoading={isLoggingOut}
      />
    </>
  );
};
