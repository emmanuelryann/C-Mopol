import React, { useState } from 'react';
import { Link } from '@reach/router';
import { useAuth } from '../../context/AuthContext';
import { LogoBrand, Icons } from './HomeSVGs';

export const MainHeader = ({ onToggleMobileNav, cartCount = 2 }) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Future search query handling / catalog filter
      console.log('Search for:', searchQuery);
    }
  };

  // User instruction: "Connect the sign up page to that person icon at the top right corner of the screenshot"
  const accountDestination = user ? '/dashboard' : '/signup';
  const accountLabel = user ? (user.name ? user.name.split(' ')[0] : 'Account') : 'Account';

  return (
    <header className="main-header-root">
      <div className="main-header-inner">
        {/* Left: Brand Logo */}
        <div className="main-header-brand-wrap">
          <Link to="/" className="main-header-brand-link" aria-label="C-Mopol GH Homepage">
            <LogoBrand />
          </Link>
        </div>

        {/* Center: Search Bar */}
        <form className="main-header-search-form" onSubmit={handleSearchSubmit} role="search">
          <input
            type="search"
            className="main-header-search-input"
            placeholder="Search for products, brands and more..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search products"
          />
          <button type="submit" className="main-header-search-btn" aria-label="Submit Search">
            <Icons.Search size="1.125rem" color="#FFFFFF" />
          </button>
        </form>

        {/* Right: Actions (Account, Cart, Mobile Toggle) */}
        <div className="main-header-actions">
          {/* Person / Account Icon connected to Sign Up page */}
          <Link
            to={accountDestination}
            className="header-action-btn account-action-btn"
            aria-label="Account and Sign Up"
            title={user ? `Signed in as ${user.email} (View Dashboard)` : 'Sign Up / Create Account'}
          >
            <div className="header-action-icon-wrap">
              <Icons.Account size="1.375rem" color="#0B1B33" />
            </div>
            <span className="header-action-label">{accountLabel}</span>
          </Link>

          {/* Cart Icon with badge counter */}
          <Link to="/cart" className="header-action-btn cart-action-btn" aria-label={`Shopping Cart with ${cartCount} items`}>
            <div className="header-action-icon-wrap cart-icon-wrap">
              <Icons.Cart size="1.375rem" color="#0B1B33" />
              {cartCount > 0 && (
                <span className="cart-badge-count">{cartCount}</span>
              )}
            </div>
            <span className="header-action-label">Cart</span>
          </Link>

          {/* Mobile Menu Hamburger */}
          <button
            type="button"
            className="mobile-menu-toggle-btn"
            onClick={onToggleMobileNav}
            aria-label="Toggle Navigation Menu"
          >
            <Icons.Menu size="1.5rem" color="#0B1B33" />
          </button>
        </div>
      </div>
    </header>
  );
};
