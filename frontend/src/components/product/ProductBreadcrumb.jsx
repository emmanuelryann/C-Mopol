import React from 'react';
import { Link } from '@reach/router';

export const ProductBreadcrumb = ({
  category = 'Audio',
  categorySlug = 'audio',
  subcategory = 'Earphones',
  productName = 'Oraimo FreePods 4',
}) => {
  return (
    <nav className="product-breadcrumb-nav" aria-label="Breadcrumb">
      <ol className="product-breadcrumb-list">
        <li className="breadcrumb-item">
          <Link to="/" className="breadcrumb-link">Home</Link>
        </li>
        <li className="breadcrumb-separator">›</li>
        <li className="breadcrumb-item">
          <Link to={`/category/${categorySlug}`} className="breadcrumb-link">{category}</Link>
        </li>
        <li className="breadcrumb-separator">›</li>
        <li className="breadcrumb-item">
          <Link to={`/category/${categorySlug}`} className="breadcrumb-link">{subcategory}</Link>
        </li>
        <li className="breadcrumb-separator">›</li>
        <li className="breadcrumb-item current" aria-current="page">
          <span>{productName}</span>
        </li>
      </ol>
    </nav>
  );
};
