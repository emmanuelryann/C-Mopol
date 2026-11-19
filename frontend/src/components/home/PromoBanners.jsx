import React from 'react';
import { Link } from '@reach/router';
import { PromoArtworks } from './HomeSVGs';

export const PromoBanners = () => {
  return (
    <section className="promo-banners-section" aria-label="Promotional Highlights">
      <div className="promo-banners-grid">
        {/* Banner 1: Gaming Accessories */}
        <div className="promo-banner-card dark-banner gaming-banner">
          <div className="promo-banner-content">
            <h3 className="promo-banner-title">Gaming Accessories</h3>
            <p className="promo-banner-sub">Level up your game</p>
            <Link to="/category/gaming" className="promo-banner-btn">
              <span>Explore Now</span>
              <span className="promo-btn-arrow">→</span>
            </Link>
          </div>
          <div className="promo-banner-artwork">
            <PromoArtworks.Gaming />
          </div>
        </div>

        {/* Banner 2: Stay Charged */}
        <div className="promo-banner-card light-banner charging-banner">
          <div className="promo-banner-content">
            <h3 className="promo-banner-title">Stay Charged</h3>
            <p className="promo-banner-sub">Power banks & chargers</p>
            <Link to="/category/charging" className="promo-banner-btn">
              <span>Shop Now</span>
              <span className="promo-btn-arrow">→</span>
            </Link>
          </div>
          <div className="promo-banner-artwork">
            <PromoArtworks.StayCharged />
          </div>
        </div>

        {/* Banner 3: Audio Essentials */}
        <div className="promo-banner-card dark-banner audio-banner">
          <div className="promo-banner-content">
            <h3 className="promo-banner-title">Audio Essentials</h3>
            <p className="promo-banner-sub">Hear the difference</p>
            <Link to="/category/audio" className="promo-banner-btn">
              <span>Shop Now</span>
              <span className="promo-btn-arrow">→</span>
            </Link>
          </div>
          <div className="promo-banner-artwork">
            <PromoArtworks.AudioEssentials />
          </div>
        </div>
      </div>
    </section>
  );
};
