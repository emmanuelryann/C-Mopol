import React, { useState, useEffect, useRef } from 'react';
import { Link } from '@reach/router';
import { Icons } from './HomeSVGs';

export const CategoriesNav = ({ activeCategory = '' }) => {
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking anywhere else on screen or pressing Escape
  useEffect(() => {
    if (!isCategoriesDropdownOpen) return;

    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsCategoriesDropdownOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsCategoriesDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCategoriesDropdownOpen]);

  const categoriesList = [
    { name: 'Audio & Headphones', path: '/category/audio' },
    { name: 'Chargers & Adapters', path: '/category/chargers' },
    { name: 'Cables & Converters', path: '/category/cables' },
    { name: 'Power Banks', path: '/category/power-banks' },
    { name: 'Storage & Memory', path: '/category/storage' },
    { name: 'Gaming Gear', path: '/category/gaming' },
  ];

  // Helper to determine if link is active
  const isActive = (key) => activeCategory.toLowerCase() === key.toLowerCase();

  return (
    <nav className="categories-nav-root" aria-label="Product Categories Navigation">
      <div className="categories-nav-inner">
        {/* Left: All Categories Button with Dropdown (closes on outside click) */}
        <div className="categories-all-dropdown-wrapper" ref={dropdownRef}>
          <button
            type="button"
            className={`categories-all-btn ${isCategoriesDropdownOpen ? 'active' : ''}`}
            onClick={() => setIsCategoriesDropdownOpen((prev) => !prev)}
            aria-expanded={isCategoriesDropdownOpen}
            aria-haspopup="true"
          >
            <Icons.Menu size="1.125rem" color="#FFFFFF" />
            <span className="categories-all-btn-label">All Categories</span>
          </button>

          <div
            className={`categories-flyout-menu ${isCategoriesDropdownOpen ? 'is-open' : ''}`}
            role="menu"
            aria-hidden={!isCategoriesDropdownOpen}
          >
            {categoriesList.map((cat, idx) => (
              <Link
                key={idx}
                to={cat.path}
                className="categories-flyout-item"
                role="menuitem"
                onClick={() => setIsCategoriesDropdownOpen(false)}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Center: Main Category Horizontal Links (More option removed) */}
        <div className="categories-nav-links">
          <Link
            to="/category/all"
            className={`categories-nav-link ${isActive('all') ? 'active' : ''}`}
            aria-current={isActive('all') ? 'page' : undefined}
          >
            All
          </Link>
          <Link
            to="/category/audio"
            className={`categories-nav-link ${isActive('audio') ? 'active' : ''}`}
            aria-current={isActive('audio') ? 'page' : undefined}
          >
            Audio
          </Link>
          <Link
            to="/category/chargers"
            className={`categories-nav-link ${isActive('chargers') || isActive('charging') ? 'active' : ''}`}
            aria-current={isActive('chargers') || isActive('charging') ? 'page' : undefined}
          >
            Chargers
          </Link>
          <Link
            to="/category/cables"
            className={`categories-nav-link ${isActive('cables') ? 'active' : ''}`}
            aria-current={isActive('cables') ? 'page' : undefined}
          >
            Cables
          </Link>
          <Link
            to="/category/power-banks"
            className={`categories-nav-link ${isActive('power-banks') ? 'active' : ''}`}
            aria-current={isActive('power-banks') ? 'page' : undefined}
          >
            Power Banks
          </Link>
          <Link
            to="/category/storage"
            className={`categories-nav-link ${isActive('storage') ? 'active' : ''}`}
            aria-current={isActive('storage') ? 'page' : undefined}
          >
            Storage
          </Link>
          <Link
            to="/category/gaming"
            className={`categories-nav-link ${isActive('gaming') ? 'active' : ''}`}
            aria-current={isActive('gaming') ? 'page' : undefined}
          >
            Gaming
          </Link>
        </div>
      </div>
    </nav>
  );
};
