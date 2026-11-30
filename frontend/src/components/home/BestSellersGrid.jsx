import React, { useState, useEffect } from 'react';
import { Link } from '@reach/router';
import productService from '../../services/productService';
import { useFavorites } from '../../context/FavoriteContext';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatPrice';
import { Icons } from './HomeSVGs';

export const BestSellersGrid = ({ onAddToCart }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isInCart, addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    productService
      .getBestSellers(8)
      .then((res) => {
        if (!isMounted) return;
        if (res && res.data && Array.isArray(res.data.products)) {
          setProducts(res.data.products);
        } else {
          setProducts([]);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn('Backend best-sellers fetch note:', err.message);
        setProducts([]);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleFavoriteClick = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product);
  };

  const handleAddToCart = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isInCart(product)) return;
    if (onAddToCart) {
      onAddToCart(product);
    } else {
      addToCart(product, 1);
    }
  };

  const fallbackImage = 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=400&q=80';

  return (
    <section className="best-sellers-section" aria-label="Best Sellers">
      <div className="section-header-row">
        <div className="section-title-group">
          <h2 className="section-main-heading">Best Sellers</h2>
          <p className="section-sub-heading">Top rated and most loved products.</p>
        </div>
        <Link to="/category/best-sellers" className="section-view-all-link">
          <span>View All</span>
          <span className="section-arrow">→</span>
        </Link>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748B', fontSize: '0.875rem' }}>
          Loading best seller products...
        </div>
      ) : products.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '0.5rem',
            border: '0.0625rem solid #E2E8F0',
            padding: '2.5rem 1rem',
            textAlign: 'center',
            color: '#64748B',
          }}
        >
          <p style={{ fontWeight: 700, fontSize: '1rem', color: '#0B1B33', marginBottom: '0.5rem' }}>
            No products in "Best Sellers" yet
          </p>
          <p style={{ fontSize: '0.8125rem', maxWidth: '28rem', margin: '0 auto' }}>
            Products added to the "Best Sellers" category in your database will automatically be showcased here.
          </p>
        </div>
      ) : (
        <div className="products-card-grid">
          {products.map((product) => {
            const pId = product._id || product.id;
            const isFav = isFavorite(product);
            const alreadyInCart = isInCart(product);
            const productImg = (product.images && product.images[0]) || product.image || fallbackImage;
            const productSlug = product.slug || pId;

            return (
              <div key={pId} className="product-item-card">
                {/* Wishlist / Favorite Heart Button */}
                <button
                  type="button"
                  className={`product-wishlist-btn ${isFav ? 'active' : ''}`}
                  onClick={(e) => handleFavoriteClick(product, e)}
                  aria-label={isFav ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
                >
                  <Icons.Heart filled={isFav} color="#94A3B8" />
                </button>

                {/* Product Visual Container */}
                <Link to={`/product/${productSlug}`} className="product-media-link">
                  <div className="product-media-wrap">
                    <img
                      src={productImg}
                      alt={product.name}
                      style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain' }}
                      loading="lazy"
                    />
                  </div>
                </Link>

                {/* Product Content */}
                <div className="product-info-wrap">
                  <Link to={`/product/${productSlug}`} className="product-title-link">
                    <h3 className="product-title-text">{product.name}</h3>
                  </Link>

                  {/* Pre-order Badge (if applicable) */}
                  {product.isPreOrder && (
                    <div className="product-rating-row">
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

                  {/* Price Display */}
                  <div className="product-price-row">
                    <span className="product-currency">GH₵</span>
                    <span className="product-price-amount">{formatPrice(product.price)}</span>
                  </div>

                  {/* Add to Cart CTA */}
                  <button
                    type="button"
                    className={`product-add-cart-btn ${alreadyInCart ? 'in-cart' : ''}`}
                    onClick={(e) => handleAddToCart(product, e)}
                    disabled={alreadyInCart}
                  >
                    {alreadyInCart ? 'Already in Cart' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default BestSellersGrid;
