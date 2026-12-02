import React, { useState } from 'react';
import { Link } from '@reach/router';
import { LogoBrand, Icons } from './HomeSVGs';

export const HomeFooter = () => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setIsSubscribed(true);
      setTimeout(() => {
        setIsSubscribed(false);
        setNewsletterEmail('');
      }, 4000);
    }
  };

  return (
    <footer className="home-footer-root" aria-label="Site Footer">
      <div className="home-footer-main">
        {/* Col 1: Brand Info & Contact */}
        <div className="footer-col brand-col">
          <Link to="/" className="footer-brand-link" aria-label="C-Mopol GH Home">
            <LogoBrand variant="light" />
          </Link>
          <p className="footer-about-text">
            Ghana's trusted hub for 100% authentic mobile accessories, high-speed chargers, durable cables, high-capacity power banks, and audio gadgets.
          </p>
          <div className="footer-contact-list">
            <div className="footer-contact-item">
              <Icons.Phone size="1rem" color="#F57C00" />
              <a href="tel:+233598225284" style={{ color: 'inherit', textDecoration: 'none' }}>
                +233 598 225 284
              </a>
            </div>
            <div className="footer-contact-item">
              <Icons.Mail size="1rem" color="#F57C00" />
              <a href="mailto:support@c.mopol-gh.com" style={{ color: 'inherit', textDecoration: 'none' }}>
                support@c.mopol-gh.com
              </a>
            </div>
            <div className="footer-contact-item">
              <Icons.Rider size="1rem" color="#F57C00" />
              <span>Kwame Nkrumah Interchange, Ring Road Central, Accra, Ghana</span>
            </div>
          </div>
        </div>

        {/* Col 2: Shop & Categories */}
        <div className="footer-col">
          <h4 className="footer-col-heading">Categories</h4>
          <ul className="footer-nav-list">
            <li><Link to="/category/audio">Audio & Headphones</Link></li>
            <li><Link to="/category/charging">Fast Chargers & Adapters</Link></li>
            <li><Link to="/category/cables">High-Speed Cables</Link></li>
            <li><Link to="/category/power-banks">Power Banks</Link></li>
            <li><Link to="/category/storage">Storage & Memory</Link></li>
            <li><Link to="/category/gaming">Gaming Accessories</Link></li>
            <li><Link to="/category/wearables">Smartwatches & Wearables</Link></li>
          </ul>
        </div>

        {/* Col 3: Customer Care & Policies */}
        <div className="footer-col">
          <h4 className="footer-col-heading">Customer Care</h4>
          <ul className="footer-nav-list">
            <li><Link to="/track-order">Track My Order</Link></li>
            <li><Link to="/shipping-delivery">Ghana-Wide Shipping</Link></li>
            <li><Link to="/returns-policy">Returns & Exchange</Link></li>
            <li><Link to="/warranty">Genuine Brand Warranty</Link></li>
            <li><Link to="/faq">Frequently Asked Questions</Link></li>
            <li><Link to="/profile">Payment & Account Security</Link></li>
          </ul>
        </div>

        {/* Col 4: Newsletter & Accepted Payments */}
        <div className="footer-col newsletter-col">
          <h4 className="footer-col-heading">Stay Connected</h4>
          <p className="footer-newsletter-desc">
            Subscribe for exclusive flash deals, price drops, and new accessory alerts.
          </p>

          <form className="footer-newsletter-form" onSubmit={handleNewsletterSubmit}>
            <input
              type="email"
              className="footer-newsletter-input"
              placeholder="Enter your email address..."
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              required
              aria-label="Email for newsletter"
            />
            <button type="submit" className="footer-newsletter-btn">
              {isSubscribed ? 'Subscribed ✓' : 'Subscribe'}
            </button>
          </form>

          <div className="footer-payment-methods-wrap">
            <span className="footer-payments-label">Accepted Payments:</span>
            <div className="footer-payment-pills">
              <span className="payment-pill paystack">Paystack</span>
              <span className="payment-pill momo">MTN MoMo</span>
              <span className="payment-pill telecel">Telecel Cash</span>
              <span className="payment-pill card">Visa / Mastercard</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bottom Bar */}
      <div className="home-footer-bottom">
        <div className="footer-bottom-inner">
          <p className="footer-copyright">
            © {new Date().getFullYear()} C.mopol GH. All rights reserved. The Mobile Accessory Hub.
          </p>
          <div className="footer-bottom-links">
            <Link to="/privacy">Privacy Policy</Link>
            <span className="footer-dot">•</span>
            <Link to="/terms">Terms of Service</Link>
            <span className="footer-dot">•</span>
            <Link to="/profile">Security</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
