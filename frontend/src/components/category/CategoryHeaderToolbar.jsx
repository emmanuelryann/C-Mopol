import React from 'react';
import { Icons } from '../home/HomeSVGs';

export const CategoryHeaderToolbar = ({
  title,
  subtitle,
  sortBy,
  onSortChange,
}) => {
  return (
    <div className="category-header-toolbar">
      <div className="category-title-wrap">
        <h1 className="category-title-heading">{title}</h1>
        {subtitle && <p className="category-subtitle-text">{subtitle}</p>}
      </div>

      <div className="category-toolbar-actions">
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
              <option value="rating">Highest Rated</option>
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
