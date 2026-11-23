import React, { useState } from 'react';
import { Link } from '@reach/router';
import { Icons } from '../home/HomeSVGs';

export const CategoryProductCard = ({ product, onAddToCart }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
  };

  const handleAddToCartClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAdded(true);
    if (onAddToCart) {
      onAddToCart(product);
    }
    setTimeout(() => {
      setIsAdded(false);
    }, 1500);
  };

  // Graceful fallback image if external network CDN fails
  const fallbackImage = 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80';
  const displayImage = imgError
    ? fallbackImage
    : ((product.images && product.images[0]) || product.image || fallbackImage);

  const productTarget = product.slug || product._id || product.id;

  return (
    <div className="category-product-card">
      {/* Wishlist Heart Button */}
      <button
        type="button"
        className={`category-card-wishlist-btn ${isWishlisted ? 'active' : ''}`}
        onClick={handleWishlistClick}
        aria-label={`Save ${product.name} to wishlist`}
      >
        <Icons.Heart filled={isWishlisted} color="#94A3B8" size="1.0625rem" />
      </button>

      {/* Product Image Media Container */}
      <Link to={`/product/${productTarget}`} className="category-card-media-link">
        <div className="category-card-img-wrap">
          <img
            src={displayImage}
            alt={product.name}
            className="category-card-img"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        </div>
      </Link>

      {/* Product Content Details */}
      <div className="category-card-info-wrap">
        <Link to={`/product/${productTarget}`} className="category-card-title-link">
          <h3 className="category-card-title">{product.name}</h3>
        </Link>

        {/* Rating Score or Status Badge */}
        <div className="category-card-rating-row">
          <div className="rating-stars-cluster">
            <Icons.Star size="0.75rem" color="#F59E0B" />
            <Icons.Star size="0.75rem" color="#F59E0B" />
          </div>
          <span className="rating-score-val">{product.rating || '4.8'}</span>
          <span className="rating-count-val">({product.reviewsCount || 120})</span>
          {product.isPreOrder && (
            <span
              style={{
                marginLeft: 'auto',
                fontSize: '0.625rem',
                fontWeight: 700,
                color: '#DC2626',
                backgroundColor: '#FEF2F2',
                padding: '0.125rem 0.375rem',
                borderRadius: '0.25rem',
              }}
            >
              Pre-order
            </span>
          )}
        </div>

        {/* Price Row */}
        <div className="category-card-price-row">
          <span className="currency-symbol">GH₵</span>
          <span className="price-amount">{product.price}</span>
        </div>

        {/* Add to Cart Button */}
        <button
          type="button"
          className={`category-add-cart-btn ${isAdded ? 'added' : ''}`}
          onClick={handleAddToCartClick}
          disabled={isAdded}
        >
          {isAdded ? 'Added ✓' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};
