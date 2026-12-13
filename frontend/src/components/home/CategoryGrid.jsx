import React from 'react';
import { Link } from '@reach/router';
import catChargingImg from '../../assets/images/cat-charging.png';
import catAudioImg from '../../assets/images/cat-audio.png';
import catCablesImg from '../../assets/images/cat-cables.png';
import catPowerbanksImg from '../../assets/images/cat-powerbanks.png';
import catStorageImg from '../../assets/images/cat-storage.jpg';
import catGamingImg from '../../assets/images/cat-gaming.png';
import catWearablesImg from '../../assets/images/cat-wearables.png';
import catNetworkingImg from '../../assets/images/cat-networking.jpg';

export const CategoryGrid = () => {
  const categories = [
    { id: 'charging', label: 'Charging', image: catChargingImg, fit: 'contain', path: '/category/chargers' },
    { id: 'audio', label: 'Audio', image: catAudioImg, fit: 'contain', path: '/category/audio' },
    { id: 'cables', label: 'Cables', image: catCablesImg, fit: 'contain', path: '/category/cables' },
    { id: 'power-banks', label: 'Power Banks', image: catPowerbanksImg, fit: 'contain', path: '/category/power-banks' },
    { id: 'storage', label: 'Storage', image: catStorageImg, fit: 'cover', path: '/category/storage' },
    { id: 'gaming', label: 'Gaming', image: catGamingImg, fit: 'contain', path: '/category/gaming' },
    { id: 'wearables', label: 'Wearable Tech', image: catWearablesImg, fit: 'contain', path: '/category/wearables' },
    { id: 'networking', label: 'Networking', image: catNetworkingImg, fit: 'cover', path: '/category/networking' },
  ];

  return (
    <section className="category-section" aria-label="Shop by Category">
      <div className="section-header-row">
        <h2 className="section-main-heading">Shop by Category</h2>
      </div>

      <div className="category-cards-grid">
        {categories.map((cat) => (
          <Link key={cat.id} to={cat.path} className="category-card-item">
            <div className="category-icon-container">
              <img
                src={cat.image}
                alt={cat.label}
                loading="lazy"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: cat.fit,
                  display: 'block',
                }}
              />
            </div>
            <span className="category-card-label">{cat.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
};
