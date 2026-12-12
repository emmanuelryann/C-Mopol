import React from 'react';
import { Link } from '@reach/router';
import catGamingImg from '../../assets/images/cat-gaming.png';
import catPowerbanksImg from '../../assets/images/cat-powerbanks.png';
import catAudioImg from '../../assets/images/cat-audio.png';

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
            <img
              src={catGamingImg}
              alt="Wireless gaming controller"
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
          </div>
        </div>

        {/* Banner 2: Stay Charged */}
        <div className="promo-banner-card light-banner charging-banner">
          <div className="promo-banner-content">
            <h3 className="promo-banner-title">Stay Charged</h3>
            <p className="promo-banner-sub">Power banks &amp; chargers</p>
            <Link to="/category/charging" className="promo-banner-btn">
              <span>Shop Now</span>
              <span className="promo-btn-arrow">→</span>
            </Link>
          </div>
          <div className="promo-banner-artwork">
            <img
              src={catPowerbanksImg}
              alt="Portable fast charging power bank"
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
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
            <img
              src={catAudioImg}
              alt="Wireless headphones and earbuds"
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
