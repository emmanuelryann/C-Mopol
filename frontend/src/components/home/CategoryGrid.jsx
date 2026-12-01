import React from 'react';
import { Link } from '@reach/router';
import { CategoryIcons } from './HomeSVGs';

export const CategoryGrid = () => {
  const categories = [
    { id: 'charging', label: 'Charging', icon: CategoryIcons.Charging, path: '/category/chargers' },
    { id: 'audio', label: 'Audio', icon: CategoryIcons.Audio, path: '/category/audio' },
    { id: 'cables', label: 'Cables', icon: CategoryIcons.Cables, path: '/category/cables' },
    { id: 'power-banks', label: 'Power Banks', icon: CategoryIcons.PowerBanks, path: '/category/power-banks' },
    { id: 'storage', label: 'Storage', icon: CategoryIcons.Storage, path: '/category/storage' },
    { id: 'gaming', label: 'Gaming', icon: CategoryIcons.Gaming, path: '/category/gaming' },
    { id: 'wearables', label: 'Wearable Tech', icon: CategoryIcons.WearableTech, path: '/category/wearables' },
    { id: 'networking', label: 'Networking', icon: CategoryIcons.Networking, path: '/category/networking' },
  ];

  return (
    <section className="category-section" aria-label="Shop by Category">
      <div className="section-header-row">
        <h2 className="section-main-heading">Shop by Category</h2>
      </div>

      <div className="category-cards-grid">
        {categories.map((cat) => {
          const IconComponent = cat.icon;
          return (
            <Link key={cat.id} to={cat.path} className="category-card-item">
              <div className="category-icon-container">
                <IconComponent />
              </div>
              <span className="category-card-label">{cat.label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
