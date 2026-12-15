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
        {/* Col 1: Brand Info, Contact & Social Handles */}
        <div className="footer-col brand-col">
          <Link to="/" className="footer-brand-link" aria-label="C-Mopol GH Home">
            <LogoBrand variant="light" />
          </Link>
          <p className="footer-about-text">
            Ghana&apos;s trusted hub for 100% authentic mobile accessories, high-speed chargers, durable cables, high-capacity power banks, and audio gadgets.
          </p>
          <div className="footer-contact-list">
            <div className="footer-contact-item">
              <Icons.Phone size="1rem" color="#F57C00" />
              <div className="notranslate" translate="no" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem 0.625rem' }}>
                <a href="tel:+233548225284" style={{ color: 'inherit', textDecoration: 'none' }}>
                  +233 54 822 5284
                </a>
                <span>•</span>
                <a href="tel:+233548915933" style={{ color: 'inherit', textDecoration: 'none' }}>
                  +233 54 891 5933
                </a>
              </div>
            </div>
            <div className="footer-contact-item">
              <Icons.Mail size="1rem" color="#F57C00" />
              <div className="notranslate" translate="no" style={{ display: 'flex', flexDirection: 'column', gap: '0.1875rem' }}>
                <a href="mailto:support@c-mopol-gh.com" style={{ color: 'inherit', textDecoration: 'none' }}>
                  support@c-mopol-gh.com
                </a>
                <a href="mailto:zubito2001@yahoo.com" style={{ color: 'inherit', textDecoration: 'none' }}>
                  zubito2001@yahoo.com
                </a>
              </div>
            </div>
            <div className="footer-contact-item">
              <Icons.Rider size="1rem" color="#F57C00" />
              <span className="notranslate" translate="no">
                Kwame Nkrumah Interchange, Ring Road Central, Accra, Ghana
              </span>
            </div>
          </div>

          <div className="footer-socials-row" aria-label="Social Media Links">
            <a
              href="https://www.facebook.com/share/1F44fComUn/?mibextid=wwXIfr"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-btn"
              aria-label="C-Mopol GH on Facebook"
            >
              <svg width="1rem" height="1rem" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2z" />
              </svg>
            </a>
            <a
              href="https://www.tiktok.com/@cmopolgh?_r=1&_t=ZS-9CFjcQk6oeU"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-btn"
              aria-label="C-Mopol GH on TikTok"
            >
              <svg width="1rem" height="1rem" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.3 0 .59.05.86.13V9.01a6.34 6.34 0 0 0-.86-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.2 8.2 0 0 0 4.76 1.52V6.89a4.82 4.82 0 0 1-1-.2z" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com/cmopo_l?stkn=cGNrZnBod3ltb2x6&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-btn"
              aria-label="C-Mopol GH on Instagram"
            >
              <svg width="1rem" height="1rem" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
            <a
              href="https://snapchat.com/t/b2w9nRp2"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-btn"
              aria-label="C-Mopol GH on Snapchat"
            >
              <svg width="1rem" height="1rem" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12.06 2c-2.97 0-5.15 2.04-5.15 5.18 0 .74.12 1.62.23 2.25-.44.17-.93.13-1.26-.02-.22-.1-.48-.02-.61.18-.14.21-.1.5.09.66.49.41 1.15.69 1.66.81-.29 1.13-1.36 2.38-2.96 3.06-.35.15-.53.52-.43.88.1.35.42.58.78.58.2 0 .54-.05.87-.14.12.5.41.93.92 1.21.45.24.97.28 1.48.24.53.68 1.45 1.48 2.43 1.48s1.9-.8 2.43-1.48c.51.04 1.03 0 1.48-.24.51-.28.8-.71.92-1.21.33.09.67.14.87.14.36 0 .68-.23.78-.58.1-.36-.08-.73-.43-.88-1.6-.68-2.67-1.93-2.96-3.06.51-.12 1.17-.4 1.66-.81.19-.16.23-.45.09-.66-.13-.2-.39-.28-.61-.18-.33.15-.82.19-1.26.02.11-.63.23-1.51.23-2.25C17.21 4.04 15.03 2 12.06 2z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Col 2: Shop & Categories */}
        <div className="footer-col">
          <h4 className="footer-col-heading">Categories</h4>
          <ul className="footer-nav-list">
            <li><Link to="/category/audio">Audio &amp; Headphones</Link></li>
            <li><Link to="/category/charging">Fast Chargers &amp; Adapters</Link></li>
            <li><Link to="/category/cables">High-Speed Cables</Link></li>
            <li><Link to="/category/power-banks">Power Banks</Link></li>
            <li><Link to="/category/storage">Storage &amp; Memory</Link></li>
            <li><Link to="/category/gaming">Gaming Accessories</Link></li>
            <li><Link to="/category/wearables">Smartwatches &amp; Wearables</Link></li>
          </ul>
        </div>

        {/* Col 3: Customer Care */}
        <div className="footer-col">
          <h4 className="footer-col-heading">Customer Care</h4>
          <ul className="footer-nav-list">
            <li><Link to="/shipping-delivery">Ghana-Wide Shipping</Link></li>
            <li><Link to="/returns-policy">Returns &amp; Exchange</Link></li>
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
            <div className="footer-payment-pills notranslate" translate="no">
              <span className="payment-pill momo">MTN MoMo</span>
              <span className="payment-pill bank">Bank Account</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bottom Bar */}
      <div className="home-footer-bottom">
        <div className="footer-bottom-inner">
          <p className="footer-copyright">
            © {new Date().getFullYear()} <span className="notranslate" translate="no">C.mopol GH</span>. All rights reserved. <span className="notranslate" translate="no">The Mobile Accessory Hub</span>.
          </p>
          <div className="footer-bottom-links">
            <Link to="/privacy">Privacy Policy</Link>
            <span className="footer-dot">•</span>
            <Link to="/terms">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
