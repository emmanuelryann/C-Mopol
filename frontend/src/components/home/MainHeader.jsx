import React, { useState, useEffect, useRef } from 'react';
import { Link, navigate } from '@reach/router';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoriteContext';
import productService from '../../services/productService';
import { formatPrice } from '../../utils/formatPrice';
import { ConfirmLogoutModal } from '../common/ConfirmLogoutModal';
import { LogoBrand, Icons } from './HomeSVGs';

export const MainHeader = ({
  onToggleMobileNav,
  cartCount,
  searchValue = '',
  onSearchChange,
  onSearchSubmit,
}) => {
  const { user, logout, openAuthModal } = useAuth();
  const { cartCount: contextCartCount } = useCart();
  const { favoritesCount } = useFavorites();
  const effectiveCartCount = cartCount !== undefined ? cartCount : contextCartCount;

  // Search state
  const [internalSearch, setInternalSearch] = useState(searchValue);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const searchWrapRef = useRef(null);

  // Account hover & logout modal state
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    setInternalSearch(searchValue);
  }, [searchValue]);

  const currentSearch = onSearchChange !== undefined ? searchValue : internalSearch;

  // Close search dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowSearchDropdown(false);
        setIsAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Instant debounced search as soon as the user starts typing
  useEffect(() => {
    const trimmed = (currentSearch || '').trim();
    if (!trimmed) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    let isCancelled = false;
    setIsSearching(true);

    const timer = setTimeout(async () => {
      try {
        const res = await productService.getProducts({ search: trimmed, limit: 8 });
        if (!isCancelled) {
          setSearchResults(res?.data?.products || []);
        }
      } catch {
        if (!isCancelled) {
          setSearchResults([]);
        }
      } finally {
        if (!isCancelled) {
          setIsSearching(false);
        }
      }
    }, 180);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [currentSearch]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setInternalSearch(val);
    }
    if (val.trim()) {
      setShowSearchDropdown(true);
    } else {
      setShowSearchDropdown(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const trimmed = (currentSearch || '').trim();
    if (onSearchSubmit) {
      onSearchSubmit(currentSearch);
    } else if (trimmed) {
      setShowSearchDropdown(false);
      navigate(`/category/all?search=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleResultClick = (product) => {
    setShowSearchDropdown(false);
    const target = product.slug || product._id || product.id;
    navigate(`/product/${target}`);
  };

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      setIsAccountOpen(false);
      navigate('/', { replace: true });
    } finally {
      setIsLoggingOut(false);
      setIsLogoutModalOpen(false);
    }
  };

  const fallbackImg =
    'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=200&q=80';

  return (
    <>
      <header className="main-header-root">
        <div className="main-header-inner">
          {/* Left: Brand Logo */}
          <div className="main-header-brand-wrap">
            <Link to="/" className="main-header-brand-link" aria-label="C-Mopol GH Homepage">
              <LogoBrand />
            </Link>
          </div>

          {/* Center: Live Search Bar + Instant Dropdown */}
          <div className="main-header-search-wrap" ref={searchWrapRef}>
            <form className="main-header-search-form" onSubmit={handleFormSubmit} role="search">
              <input
                type="search"
                className="main-header-search-input"
                placeholder="Search for products, brands and more..."
                value={currentSearch}
                onChange={handleInputChange}
                onFocus={() => {
                  if ((currentSearch || '').trim()) {
                    setShowSearchDropdown(true);
                  }
                }}
                aria-label="Search products"
              />
              <button type="submit" className="main-header-search-btn" aria-label="Submit Search">
                <Icons.Search size="1.125rem" color="#FFFFFF" />
              </button>
            </form>

            {showSearchDropdown && (currentSearch || '').trim().length > 0 && (
              <div className="live-search-dropdown" role="listbox" aria-label="Search results">
                {isSearching ? (
                  <div className="live-search-status">Searching products...</div>
                ) : searchResults.length === 0 ? (
                  <div className="live-search-status">
                    No products found matching "{currentSearch.trim()}"
                  </div>
                ) : (
                  <>
                    <div className="live-search-list">
                      {searchResults.map((prod) => {
                        const imgSrc =
                          (Array.isArray(prod.images) && prod.images[0]) ||
                          prod.image ||
                          fallbackImg;
                        return (
                          <button
                            key={prod._id || prod.id}
                            type="button"
                            className="live-search-item"
                            onClick={() => handleResultClick(prod)}
                            role="option"
                          >
                            <img
                              src={imgSrc}
                              alt={prod.name}
                              className="live-search-thumb"
                            />
                            <div className="live-search-item-info">
                              <span className="live-search-item-name">{prod.name}</span>
                              {prod.category?.name && (
                                <span className="live-search-item-cat">{prod.category.name}</span>
                              )}
                            </div>
                            <span className="live-search-item-price">GH₵ {formatPrice(prod.price)}</span>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      className="live-search-view-all"
                      onClick={() => {
                        setShowSearchDropdown(false);
                        navigate(`/category/all?search=${encodeURIComponent(currentSearch.trim())}`);
                      }}
                    >
                      View all results for "{currentSearch.trim()}" →
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Right: Actions (Sign In / Account Dropdown, Cart, Mobile Toggle) */}
          <div className="main-header-actions">
            {user ? (
              <div
                className={`account-dropdown-wrapper ${isAccountOpen ? 'is-open' : ''}`}
                onMouseEnter={() => {
                  if (
                    typeof window !== 'undefined' &&
                    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
                    window.innerWidth > 768
                  ) {
                    setIsAccountOpen(true);
                  }
                }}
                onMouseLeave={() => setIsAccountOpen(false)}
              >
                <Link
                  to="/profile"
                  className="header-action-btn account-action-btn"
                  aria-label="Account Menu"
                  aria-haspopup="true"
                  aria-expanded={isAccountOpen}
                >
                  <div className="header-action-icon-wrap">
                    <Icons.Account size="1.375rem" color="#0B1B33" />
                  </div>
                  <span className="header-action-label">Account</span>
                </Link>

                {/* Hover Dropdown Menu */}
                <div className="account-hover-dropdown" role="menu">
                  <div className="account-dropdown-header">
                    <span className="account-dropdown-name">
                      {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Account'}
                    </span>
                    <span className="account-dropdown-email">{user.email}</span>
                  </div>

                  <div className="account-dropdown-links">
                    <Link
                      to="/profile"
                      className="account-dropdown-item"
                      role="menuitem"
                      onClick={() => setIsAccountOpen(false)}
                    >
                      <Icons.Account size="1rem" color="#475569" />
                      <span>Profile</span>
                    </Link>

                    <Link
                      to="/orders"
                      className="account-dropdown-item"
                      role="menuitem"
                      onClick={() => setIsAccountOpen(false)}
                    >
                      <Icons.Package size="1rem" color="#475569" />
                      <span>My Orders</span>
                    </Link>

                    <Link
                      to="/preferences"
                      className="account-dropdown-item"
                      role="menuitem"
                      onClick={() => setIsAccountOpen(false)}
                    >
                      <Icons.Settings size="1rem" color="#475569" />
                      <span>Preferences</span>
                    </Link>
                  </div>

                  <div className="account-dropdown-divider" />

                  <button
                    type="button"
                    className="account-dropdown-item account-dropdown-logout"
                    role="menuitem"
                    onClick={() => {
                      setIsAccountOpen(false);
                      setIsLogoutModalOpen(true);
                    }}
                  >
                    <Icons.LogOut size="1rem" color="#DC2626" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="header-action-btn account-action-btn"
                aria-label="Sign In"
                title="Sign In to your account"
                style={{ background: 'transparent', border: 'none', padding: 0 }}
              >
                <div className="header-action-icon-wrap">
                  <Icons.UserPlus size="1.375rem" color="#0B1B33" />
                </div>
                <span className="header-action-label">Sign In</span>
              </button>
            )}

            {/* Standalone Favorites Icon between Account & Cart */}
            <Link
              to="/favorites"
              className="header-action-btn favorites-action-btn"
              aria-label={`Favorites${user && favoritesCount > 0 ? ` with ${favoritesCount} saved items` : ''}`}
            >
              <div className="header-action-icon-wrap cart-icon-wrap">
                <Icons.Heart size="1.375rem" color="#0B1B33" filled={false} />
                {user && favoritesCount > 0 && (
                  <span className="cart-badge-count">{favoritesCount}</span>
                )}
              </div>
              <span className="header-action-label">Favorites</span>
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

      <ConfirmLogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        isLoading={isLoggingOut}
      />
    </>
  );
};
