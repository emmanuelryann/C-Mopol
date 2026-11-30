import React, { useState } from 'react';
import { useFavorites } from '../../context/FavoriteContext';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatPrice';
import { Icons } from '../home/HomeSVGs';

export const ProductInfo = ({ product, onAddToCart, onBuyNow }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isInCart } = useCart();

  const [selectedColor, setSelectedColor] = useState(
    product.colors && product.colors.length > 0 ? product.colors[0] : { name: 'Black', hex: '#111827' }
  );
  const [quantity, setQuantity] = useState(1);

  const isFav = isFavorite(product);
  const alreadyInCart = isInCart(product);

  const handleDecreaseQty = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleIncreaseQty = () => {
    setQuantity((prev) => prev + 1);
  };

  const handleAddToCartClick = () => {
    if (alreadyInCart) return;
    if (onAddToCart) {
      onAddToCart(product, quantity, selectedColor);
    }
  };

  const handleBuyNowClick = () => {
    if (onBuyNow) {
      onBuyNow(product, quantity, selectedColor);
    }
  };

  return (
    <div className="product-info-panel">
      {/* 1. Header Row: Brand, Title & Favorite Heart */}
      <div className="product-brand-line" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span className="brand-logo-text">{product.brand || 'oraimo'}</span>
        <button
          type="button"
          onClick={() => toggleFavorite(product)}
          aria-label={isFav ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.375rem',
            background: isFav ? '#FEF2F2' : '#F8FAFC',
            border: `0.0625rem solid ${isFav ? '#FECACA' : '#E2E8F0'}`,
            borderRadius: '2rem',
            padding: '0.3125rem 0.75rem',
            fontSize: '0.75rem',
            fontWeight: 600,
            color: isFav ? '#DC2626' : '#475569',
            cursor: 'pointer',
          }}
        >
          <Icons.Heart filled={isFav} color="#64748B" size="0.9375rem" />
          <span>{isFav ? 'Saved' : 'Save'}</span>
        </button>
      </div>

      <div className="product-title-badge-row">
        <h1 className="product-main-heading">{product.name}</h1>
        {product.tag && (
          <span className="product-tag-pill">{product.tag}</span>
        )}
      </div>

      <p className="product-model-subtitle">{product.subtitle}</p>

      {/* 2. Price & Discount Badges */}
      <div className="product-pricing-cluster">
        <div className="price-main-wrap">
          <span className="price-currency">GH₵</span>
          <span className="price-bold">{formatPrice(product.price)}</span>
        </div>
        {product.originalPrice && (
          <span className="price-strikethrough">GH₵ {formatPrice(product.originalPrice)}</span>
        )}
        {product.discount && (
          <span className="discount-pill-tag">{product.discount}</span>
        )}
      </div>

      {/* 4. Key Spec / Feature Badges */}
      {product.keyFeatures && product.keyFeatures.length > 0 && (
        <div className="product-feature-badges-row">
          {product.keyFeatures.map((feat) => {
            const IconComponent = Icons[feat.icon] || Icons.ANC;
            return (
              <div key={feat.id} className="feature-badge-box">
                <div className="feature-badge-icon">
                  <IconComponent size="1.25rem" color="#0B1B33" />
                </div>
                <span className="feature-badge-label">{feat.label}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. Color Variant Selector */}
      {product.colors && product.colors.length > 0 && (
        <div className="product-variant-section">
          <div className="variant-label-row">
            <span className="variant-title">Colour:</span>
            <span className="variant-active-value">{selectedColor.name}</span>
          </div>
          <div className="color-swatches-list" role="radiogroup" aria-label="Available colours">
            {product.colors.map((c) => {
              const isSelected = selectedColor.name === c.name;
              return (
                <button
                  key={c.id || c.name}
                  type="button"
                  className={`color-swatch-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedColor(c)}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                  aria-label={c.name}
                  aria-checked={isSelected}
                  role="radio"
                >
                  <span className="swatch-inner-circle" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. Quantity Selector & Availability */}
      <div className="product-quantity-stock-wrap">
        <span className="quantity-label">Quantity:</span>
        <div className="quantity-controls-card">
          <button
            type="button"
            className="qty-btn-decrement"
            onClick={handleDecreaseQty}
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
          >
            –
          </button>
          <span className="qty-number-display">{quantity}</span>
          <button
            type="button"
            className="qty-btn-increment"
            onClick={handleIncreaseQty}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        <div className="stock-delivery-status">
          <span className="status-in-stock">{product.stockStatus || 'In stock'}</span>
          <span className="status-separator">•</span>
          <span className="status-shipping">{product.shippingText || 'Ships in 1-2 days'}</span>
        </div>
      </div>

      {/* 7. Action Buttons (Add to Cart & Buy Now) */}
      <div className="product-actions-group">
        <button
          type="button"
          className={`btn-add-cart ${alreadyInCart ? 'in-cart' : ''}`}
          onClick={handleAddToCartClick}
          disabled={alreadyInCart}
        >
          {alreadyInCart ? 'Already in Cart' : 'Add to Cart'}
        </button>

        <button
          type="button"
          className="btn-buy-now"
          onClick={handleBuyNowClick}
        >
          Buy Now
        </button>
      </div>

      {/* 8. Mini Trust Guarantees */}
      <div className="product-mini-trust-bar">
        <div className="mini-trust-item">
          <Icons.Shield size="1.0625rem" color="#0B1B33" />
          <span>Secure Payment</span>
        </div>
        <div className="mini-trust-item">
          <Icons.Truck size="1.0625rem" color="#0B1B33" />
          <span>Nationwide Delivery</span>
        </div>
        <div className="mini-trust-item">
          <Icons.Clock size="1.0625rem" color="#0B1B33" />
          <span>7-Day Return</span>
        </div>
      </div>
    </div>
  );
};
