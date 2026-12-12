import React from 'react';
import { Link } from '@reach/router';
import { Icons } from './HomeSVGs';
import heroGadgetsImg from '../../assets/images/hero-gadgets.png';

export const HeroBanner = () => {
  return (
    <section className="hero-banner-section" aria-label="Hero Promotion">
      <div className="hero-banner-card">
        {/* Left Column: Heading, Subtitle & CTA */}
        <div className="hero-content-col">
          <div className="hero-tag-pill">
            <span>PREMIUM ACCESSORIES</span>
          </div>

          <h1 className="hero-heading">
            <span className="hero-heading-line">Power Your World</span>
            <span className="hero-heading-line accent-line">Stay Connected, Always</span>
          </h1>

          <p className="hero-subtitle">
            Quality mobile accessories, tech gadgets and more at the best prices in Ghana.
          </p>

          <div className="hero-cta-wrapper">
            <Link to="/category/all" className="hero-shop-btn">
              <span>Shop Now</span>
              <span className="btn-arrow-icon">→</span>
            </Link>
          </div>
        </div>

        {/* Center Column: Transparent Studio Gadget Showcase */}
        <div className="hero-artwork-col">
          <img
            src={heroGadgetsImg}
            alt="C.mopol GH headphones, power bank, smartwatch and braided USB-C cable"
            style={{
              width: '100%',
              maxWidth: '23rem',
              height: 'auto',
              maxHeight: '19rem',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </div>

        {/* Right Column: Key Trust Badges */}
        <div className="hero-trust-col">
          <div className="hero-trust-item">
            <div className="hero-trust-icon-box">
              <Icons.Shield size="1.25rem" color="#F57C00" />
            </div>
            <div className="hero-trust-text">
              <span className="hero-trust-title">Genuine Products</span>
              <span className="hero-trust-sub">Trusted Brands</span>
            </div>
          </div>

          <div className="hero-trust-item">
            <div className="hero-trust-icon-box">
              <Icons.Truck size="1.25rem" color="#F57C00" />
            </div>
            <div className="hero-trust-text">
              <span className="hero-trust-title">Nationwide Delivery</span>
              <span className="hero-trust-sub">Across Ghana</span>
            </div>
          </div>

          <div className="hero-trust-item">
            <div className="hero-trust-icon-box">
              <Icons.Card size="1.25rem" color="#F57C00" />
            </div>
            <div className="hero-trust-text">
              <span className="hero-trust-title">Secure Payments</span>
              <span className="hero-trust-sub">Paystack & More</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
