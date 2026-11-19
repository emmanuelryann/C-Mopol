import React, { useState } from 'react';
import { Link } from '@reach/router';
import { Icons } from './HomeSVGs';

export const CategoriesNav = () => {
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const [isMoreDropdownOpen, setIsMoreDropdownOpen] = useState(false);

  const categoriesList = [
    { name: 'All Products', path: '/products' },
    { name: 'Charging & Adapters', path: '/category/charging' },
    { name: 'Audio & Headphones', path: '/category/audio' },
    { name: 'Cables & Converters', path: '/category/cables' },
    { name: 'Power Banks', path: '/category/power-banks' },
    { name: 'Storage & Memory', path: '/category/storage' },
    { name: 'Gaming Gear', path: '/category/gaming' },
    { name: 'Wearable Tech & Watches', path: '/category/wearables' },
    { name: 'Networking & WiFi', path: '/category/networking' },
    { name: 'Phone Cases & Screen Protectors', path: '/category/cases' },
    { name: 'Car Accessories', path: '/category/car-accessories' },
  ];

  const moreList = [
    { name: 'Wearables & Smartwatches', path: '/category/wearables' },
    { name: 'Networking & Routers', path: '/category/networking' },
    { name: 'Car Chargers & Mounts', path: '/category/car-accessories' },
    { name: 'Screen Protectors & Cases', path: '/category/cases' },
  ];

  return (
    <nav className="categories-nav-root" aria-label="Product Categories Navigation">
      <div className="categories-nav-inner">
        {/* Left: All Categories Button with Dropdown */}
        <div className="categories-all-dropdown-wrapper">
          <button
            type="button"
            className={`categories-all-btn ${isCategoriesDropdownOpen ? 'active' : ''}`}
            onClick={() => setIsCategoriesDropdownOpen(!isCategoriesDropdownOpen)}
            aria-expanded={isCategoriesDropdownOpen}
            aria-haspopup="true"
          >
            <Icons.Menu size="1.125rem" color="#FFFFFF" />
            <span className="categories-all-btn-label">All Categories</span>
          </button>

          {isCategoriesDropdownOpen && (
            <div className="categories-flyout-menu" role="menu">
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
          )}
        </div>

        {/* Center: Main Category Horizontal Links */}
        <div className="categories-nav-links">
          <Link to="/" className="categories-nav-link active" aria-current="page">
            Home
          </Link>
          <Link to="/category/audio" className="categories-nav-link">
            Audio
          </Link>
          <Link to="/category/charging" className="categories-nav-link">
            Chargers
          </Link>
          <Link to="/category/cables" className="categories-nav-link">
            Cables
          </Link>
          <Link to="/category/power-banks" className="categories-nav-link">
            Power Banks
          </Link>
          <Link to="/category/storage" className="categories-nav-link">
            Storage
          </Link>
          <Link to="/category/gaming" className="categories-nav-link">
            Gaming
          </Link>

          {/* More dropdown */}
          <div className="categories-more-dropdown-wrapper">
            <button
              type="button"
              className="categories-nav-link more-btn"
              onClick={() => setIsMoreDropdownOpen(!isMoreDropdownOpen)}
              aria-expanded={isMoreDropdownOpen}
            >
              <span>More</span>
              <Icons.ChevronDown size="0.75rem" color="#CBD5E1" />
            </button>

            {isMoreDropdownOpen && (
              <div className="categories-flyout-menu more-flyout" role="menu">
                {moreList.map((item, idx) => (
                  <Link
                    key={idx}
                    to={item.path}
                    className="categories-flyout-item"
                    role="menuitem"
                    onClick={() => setIsMoreDropdownOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
