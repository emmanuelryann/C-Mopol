import React from 'react';
import { Link } from '@reach/router';

export const CategoryBreadcrumb = ({ categoryName = 'Charging', categorySlug = 'chargers' }) => {
  return (
    <nav className="category-breadcrumb-nav" aria-label="Breadcrumb">
      <ol className="category-breadcrumb-list">
        <li className="breadcrumb-item">
          <Link to="/" className="breadcrumb-link">Home</Link>
        </li>
        <li className="breadcrumb-separator">›</li>
        <li className="breadcrumb-item current" aria-current="page">
          <span>{categoryName}</span>
        </li>
      </ol>
    </nav>
  );
};
