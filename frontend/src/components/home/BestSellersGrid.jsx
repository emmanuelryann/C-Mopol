import React, { useState } from 'react';
import { Link } from '@reach/router';
import { ProductThumbnails, Icons } from './HomeSVGs';

export const BestSellersGrid = ({ onAddToCart }) => {
  const [wishlist, setWishlist] = useState({});
  const [addedItems, setAddedItems] = useState({});

  const products = [
    {
      id: 'prod-1',
      name: 'Oraimo AirPods Pro Wireless Earbuds',
      price: 320,
      currency: 'GH₵',
      rating: 4.7,
      reviewsCount: 320,
      thumbnail: ProductThumbnails.AirPodsPro,
      slug: 'oraimo-airpods-pro-wireless-earbuds',
    },
    {
      id: 'prod-2',
      name: '20W Fast Charger (Type-C)',
      price: 80,
      currency: 'GH₵',
      rating: 4.6,
      reviewsCount: 281,
      thumbnail: ProductThumbnails.FastCharger,
      slug: '20w-fast-charger-type-c',
    },
    {
      id: 'prod-3',
      name: 'USB-C Cable 1m (Fast Charging)',
      price: 45,
      currency: 'GH₵',
      rating: 4.5,
      reviewsCount: 176,
      thumbnail: ProductThumbnails.TypeCCable,
      slug: 'usb-c-cable-1m-fast-charging',
    },
    {
      id: 'prod-4',
      name: 'Oraimo Power Bank 20000mAh',
      price: 180,
      currency: 'GH₵',
      rating: 4.8,
      reviewsCount: 412,
      thumbnail: ProductThumbnails.PowerBank,
      slug: 'oraimo-power-bank-20000mah',
    },
    {
      id: 'prod-5',
      name: 'Wireless Headphones (Over-Ear)',
      price: 350,
      currency: 'GH₵',
      rating: 4.7,
      reviewsCount: 210,
      thumbnail: ProductThumbnails.Headphones,
      slug: 'wireless-headphones-over-ear',
    },
    {
      id: 'prod-6',
      name: 'Car Charger (Dual USB)',
      price: 60,
      currency: 'GH₵',
      rating: 4.5,
      reviewsCount: 142,
      thumbnail: ProductThumbnails.CarCharger,
      slug: 'car-charger-dual-usb',
    },
  ];

  const toggleWishlist = (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddToCart = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    setAddedItems((prev) => ({ ...prev, [product.id]: true }));
    if (onAddToCart) {
      onAddToCart(product);
    }
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [product.id]: false }));
    }, 1500);
  };

  return (
    <section className="best-sellers-section" aria-label="Best Sellers">
      <div className="section-header-row">
        <div className="section-title-group">
          <h2 className="section-main-heading">Best Sellers</h2>
          <p className="section-sub-heading">Top rated and most loved products.</p>
        </div>
        <Link to="/products?filter=best-sellers" className="section-view-all-link">
          <span>View All</span>
          <span className="section-arrow">→</span>
        </Link>
      </div>

      <div className="products-card-grid">
        {products.map((product) => {
          const Thumbnail = product.thumbnail;
          const isWishlisted = !!wishlist[product.id];
          const isAdded = !!addedItems[product.id];

          return (
            <div key={product.id} className="product-item-card">
              {/* Wishlist Heart Button */}
              <button
                type="button"
                className={`product-wishlist-btn ${isWishlisted ? 'active' : ''}`}
                onClick={(e) => toggleWishlist(product.id, e)}
                aria-label={`Add ${product.name} to wishlist`}
              >
                <Icons.Heart filled={isWishlisted} color="#94A3B8" />
              </button>

              {/* Product Visual Container */}
              <Link to={`/product/${product.slug}`} className="product-media-link">
                <div className="product-media-wrap">
                  <Thumbnail />
                </div>
              </Link>

              {/* Product Content */}
              <div className="product-info-wrap">
                <Link to={`/product/${product.slug}`} className="product-title-link">
                  <h3 className="product-title-text">{product.name}</h3>
                </Link>

                {/* Rating Row */}
                <div className="product-rating-row">
                  <div className="stars-row">
                    <Icons.Star size="0.8125rem" color="#F59E0B" />
                    <Icons.Star size="0.8125rem" color="#F59E0B" />
                  </div>
                  <span className="rating-score-num">{product.rating}</span>
                  <span className="rating-count-num">({product.reviewsCount})</span>
                </div>

                {/* Price Display */}
                <div className="product-price-row">
                  <span className="product-currency">{product.currency}</span>
                  <span className="product-price-amount">{product.price}</span>
                </div>

                {/* Add to Cart CTA */}
                <button
                  type="button"
                  className={`product-add-cart-btn ${isAdded ? 'added' : ''}`}
                  onClick={(e) => handleAddToCart(product, e)}
                  disabled={isAdded}
                >
                  {isAdded ? 'Added ✓' : 'Add to Cart'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
