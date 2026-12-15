import React from 'react';
import { Icons } from './HomeSVGs';

export const TopUtilityBar = () => {
  return (
    <div className="top-utility-bar">
      <div className="top-utility-inner">
        <div className="top-utility-left">
          <div className="utility-badge-item">
            <Icons.Truck size="0.9375rem" color="#94A3B8" />
            <span>Nationwide Delivery</span>
          </div>
          <span className="utility-separator">|</span>
          <div className="utility-badge-item">
            <Icons.Card size="0.9375rem" color="#94A3B8" />
            <span>Pay on Delivery (Selected Areas)</span>
          </div>
          <span className="utility-separator">|</span>
          <div className="utility-badge-item">
            <Icons.Shield size="0.9375rem" color="#94A3B8" />
            <span>Secure Payments</span>
          </div>
        </div>

        <div className="top-utility-right">
          <a href="tel:+233548225284" className="utility-help-link">
            <Icons.Phone size="0.9375rem" color="#94A3B8" />
            <span>
              Need Help?{' '}
              <strong className="help-phone-number notranslate" translate="no">
                +233 54 822 5284
              </strong>
            </span>
          </a>
        </div>
      </div>
    </div>
  );
};
