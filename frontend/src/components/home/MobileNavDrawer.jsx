import React, { useState, useEffect } from 'react';
import { Link, navigate } from '@reach/router';
import { useAuth } from '../../context/AuthContext';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { ConfirmLogoutModal } from '../common/ConfirmLogoutModal';
import { LogoBrand, Icons } from './HomeSVGs';

export const MobileNavDrawer = ({ isOpen, onClose }) => {
  const { user, logout, openAuthModal } = useAuth();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen && !isLogoutModalOpen) return null;

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/', { replace: true });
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
        <div
          className="mobile-drawer-overlay"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
        >
          <aside className="mobile-drawer-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <LogoBrand size="2rem" />
              <button type="button" className="mobile-drawer-close-btn" onClick={onClose} aria-label="Close menu">
                <Icons.Close size="1.25rem" color="#0B1B33" />
              </button>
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

            {/* User Auth Card (positioned below links at the bottom) */}
            <div className="mobile-drawer-auth-card">
              {user ? (
                <Link to="/profile" className="mobile-drawer-auth-btn" onClick={onClose}>
                  <Icons.Account size="1.25rem" color="#FFFFFF" />
                  <span>Profile</span>
                </Link>
              ) : (
                <button
                  type="button"
                  className="mobile-drawer-auth-btn"
                  onClick={() => {
                    onClose();
                    openAuthModal('login');
                  }}
                >
                  <Icons.UserPlus size="1.25rem" color="#FFFFFF" />
                  <span>Sign In</span>
                </button>
              )}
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
                <button
                  type="button"
                  className="mobile-drawer-login-link"
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
                  onClick={() => {
                    onClose();
                    openAuthModal('signup');
                  }}
                >
                  <span style={{ color: '#64748B', fontWeight: 500 }}>Don&apos;t have an account? </span>
                  <span style={{ color: '#F57C00', fontWeight: 700, textDecoration: 'underline' }}>Sign Up</span>
                </button>
              )}
            </div>

            {/* Help Contact */}
            <div className="mobile-drawer-footer">
              <a href="tel:+233548225284" className="mobile-drawer-help-btn">
                <Icons.Phone size="1.125rem" color="#F57C00" />
                <span>
                  Need Help?{' '}
                  <span className="notranslate" translate="no">
                    +233 54 822 5284
                  </span>
                </span>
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
