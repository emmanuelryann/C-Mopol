import React from 'react';
import { Icons } from './HomeSVGs';

export const TrustFeaturesBar = () => {
  const features = [
    {
      id: 'delivery',
      title: 'Ghana-Wide Delivery',
      desc: 'Fast & reliable delivery',
      icon: Icons.Truck,
    },
    {
      id: 'riders',
      title: 'C.Mopol Riders',
      desc: 'Safe & trusted delivery',
      icon: Icons.Rider,
    },
    {
      id: 'payments',
      title: 'Secure Payments',
      desc: 'Paystack & other options',
      icon: Icons.Card,
    },
    {
      id: 'returns',
      title: 'Easy Returns',
      desc: 'Hassle-free returns',
      icon: Icons.Returns,
    },
  ];

  return (
    <section className="trust-features-section" aria-label="Our Value Guarantees">
      <div className="trust-features-inner">
        {features.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.id} className="trust-feature-badge-item">
              <div className="trust-badge-circle">
                <Icon size="1.25rem" color="#F57C00" />
              </div>
              <div className="trust-badge-text">
                <h4 className="trust-badge-title">{item.title}</h4>
                <p className="trust-badge-desc">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
