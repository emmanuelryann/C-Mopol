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
            <h3 className="promo-banner-title">
              Gaming <span className="promo-title-accent">Accessories</span>
            </h3>
            <p className="promo-banner-sub">Play better, win more.</p>
            <Link to="/category/gaming" className="promo-banner-btn">
              <span>Shop now</span>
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

        {/* Banner 2: Power Banks */}
        <div className="promo-banner-card light-banner charging-banner">
          <div className="promo-banner-content">
            <h3 className="promo-banner-title">Power Banks</h3>
            <p className="promo-banner-sub">Stay charged always.</p>
            <Link to="/category/charging" className="promo-banner-btn">
              <span>Shop now</span>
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
            <p className="promo-banner-sub">Feel the difference.</p>
            <Link to="/category/audio" className="promo-banner-btn">
              <span>Shop now</span>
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
