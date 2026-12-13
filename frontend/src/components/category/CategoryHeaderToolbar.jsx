import React from 'react';
import { Icons } from '../home/HomeSVGs';

export const CategoryHeaderToolbar = ({
  title,
  subtitle,
  sortBy,
  onSortChange,
  activeFilterCount = 0,
  onOpenMobileFilters,
}) => {
  return (
    <div className="category-header-toolbar">
      <div className="category-title-wrap">
        <h1 className="category-title-heading">{title}</h1>
        {subtitle && <p className="category-subtitle-text">{subtitle}</p>}
      </div>

      <div className="category-toolbar-actions">
        {/* Mobile-only Filters Bottom-Sheet Trigger */}
        <button
          type="button"
          className="mobile-filter-trigger-btn"
          onClick={onOpenMobileFilters}
          aria-label={`Open filters (${activeFilterCount} active)`}
        >
          <svg
            width="1rem"
            height="1rem"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0B1B33"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="7" y1="12" x2="17" y2="12" />
            <line x1="10" y1="18" x2="14" y2="18" />
          </svg>
          <span>Filters ({activeFilterCount})</span>
          <Icons.ChevronDown size="0.75rem" color="#0B1B33" />
        </button>

        {/* Sort Dropdown */}
        <div className="category-sort-wrapper">
          <label htmlFor="category-sort-select" className="sort-label-text">
            Sort by:
          </label>
          <div className="sort-select-container">
            <select
              id="category-sort-select"
              className="category-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort products by"
            >
              <option value="popular">Most Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
            <span className="sort-select-caret">
              <Icons.ChevronDown size="0.75rem" color="#0B1B33" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
