import React, { useState, useEffect } from 'react';
import { Link } from '@reach/router';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { LogoBrand, Icons } from './HomeSVGs';

export const MainHeader = ({
  onToggleMobileNav,
  cartCount,
  searchValue = '',
  onSearchChange,
  onSearchSubmit,
}) => {
  const { user } = useAuth();
  const { cartCount: contextCartCount } = useCart();
  const effectiveCartCount = cartCount !== undefined ? cartCount : contextCartCount;
  const [internalSearch, setInternalSearch] = useState(searchValue);

  useEffect(() => {
    setInternalSearch(searchValue);
  }, [searchValue]);

  const currentSearch = onSearchChange !== undefined ? searchValue : internalSearch;

  const handleInputChange = (e) => {
    const val = e.target.value;
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setInternalSearch(val);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(currentSearch);
    }
  };

  // Navigation Destination & Label: "Sign In" with UserPlus icon when logged out, "Profile" with Account icon when logged in
  const authDestination = user ? '/dashboard' : '/login';
  const authLabel = user ? 'Profile' : 'Sign In';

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
        <form className="main-header-search-form" onSubmit={handleFormSubmit} role="search">
          <input
            type="search"
            className="main-header-search-input"
            placeholder="Search for products, brands and more..."
            value={currentSearch}
            onChange={handleInputChange}
            aria-label="Search products"
          />
          <button type="submit" className="main-header-search-btn" aria-label="Submit Search">
            <Icons.Search size="1.125rem" color="#FFFFFF" />
          </button>
        </form>

        {/* Right: Actions (Account, Cart, Mobile Toggle) */}
        <div className="main-header-actions">
          {/* User Auth Link: "Sign In" with UserPlus icon when logged out, "Profile" with Account icon when logged in */}
          <Link
            to={authDestination}
            className="header-action-btn account-action-btn"
            aria-label={user ? 'Profile and Dashboard' : 'Sign In'}
            title={user ? `Signed in as ${user.email} (View Dashboard)` : 'Sign In to your account'}
          >
            <div className="header-action-icon-wrap">
              {user ? (
                <Icons.Account size="1.375rem" color="#0B1B33" />
              ) : (
                <Icons.UserPlus size="1.375rem" color="#0B1B33" />
              )}
            </div>
            <span className="header-action-label">{authLabel}</span>
          </Link>

          {/* Cart Icon with badge counter */}
          <Link to="/cart" className="header-action-btn cart-action-btn" aria-label={`Shopping Cart with ${effectiveCartCount} items`}>
            <div className="header-action-icon-wrap cart-icon-wrap">
              <Icons.Cart size="1.375rem" color="#0B1B33" />
              {effectiveCartCount > 0 && (
                <span className="cart-badge-count">{effectiveCartCount}</span>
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
