import React, { useState } from 'react';
import { Link } from '@reach/router';
import { useFavorites } from '../../context/FavoriteContext';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatPrice';
import { Icons } from '../home/HomeSVGs';

export const CategoryProductCard = ({ product, onAddToCart }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isInCart, addToCart } = useCart();
  const [imgError, setImgError] = useState(false);

  const isFav = isFavorite(product);
  const alreadyInCart = isInCart(product);

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product);
  };

  const handleAddToCartClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (alreadyInCart) return;
    if (onAddToCart) {
      onAddToCart(product);
    } else {
      addToCart(product, 1);
    }
  };

  // Graceful fallback image if external network CDN fails
  const fallbackImage = 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80';
  const displayImage = imgError
    ? fallbackImage
    : ((product.images && product.images[0]) || product.image || fallbackImage);

  const productTarget = product.slug || product._id || product.id;

  return (
    <div className="category-product-card">
      {/* Favorite Heart Button */}
      <button
        type="button"
        className={`category-card-wishlist-btn ${isFav ? 'active' : ''}`}
        onClick={handleFavoriteClick}
        aria-label={isFav ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
      >
        <Icons.Heart filled={isFav} color="#94A3B8" size="1.0625rem" />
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

        {/* Pre-order Status Badge */}
        {product.isPreOrder && (
          <div className="category-card-rating-row">
            <span
              style={{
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
          </div>
        )}

        {/* Price Row */}
        <div className="category-card-price-row">
          <span className="currency-symbol">GH₵</span>
          <span className="price-amount">{formatPrice(product.price)}</span>
        </div>

        {/* Add to Cart Button */}
        <button
          type="button"
          className={`category-add-cart-btn ${alreadyInCart ? 'in-cart' : ''}`}
          onClick={handleAddToCartClick}
          disabled={alreadyInCart}
        >
          {alreadyInCart ? 'Already in Cart' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};
