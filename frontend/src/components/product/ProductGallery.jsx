import React, { useState } from 'react';
import { Icons } from '../home/HomeSVGs';

export const ProductGallery = ({ gallery = [], productName = 'Product' }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!gallery || gallery.length === 0) return null;

  const currentItem = gallery[activeIndex] || gallery[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : gallery.length - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev < gallery.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="product-gallery-root">
      {/* 1. Left Vertical Thumbnail Column */}
      <div className="product-thumbnails-col" role="tablist" aria-label="Product thumbnails">
        {gallery.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`gallery-thumb-btn ${activeIndex === idx ? 'active' : ''}`}
            onClick={() => setActiveIndex(idx)}
            role="tab"
            aria-selected={activeIndex === idx}
            aria-label={`View ${item.title || `image ${idx + 1}`}`}
          >
            <div className="thumb-img-wrapper">
              <img
                src={item.thumbnail || item.url}
                alt={item.title || `${productName} thumbnail ${idx + 1}`}
                className="thumb-img"
                loading="lazy"
              />
              {item.isVideo && (
                <div className="video-thumb-play-overlay">
                  <Icons.Play size="0.875rem" color="#FFFFFF" />
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* 2. Main Large Image Display Card */}
      <div className="product-main-display-card">
        {/* Navigation Arrow - Left */}
        <button
          type="button"
          className="gallery-nav-arrow arrow-left"
          onClick={handlePrev}
          aria-label="Previous Image"
        >
          <Icons.ChevronLeft size="1.25rem" color="#0B1B33" />
        </button>

        {/* Center Main Image Frame */}
        <div className="main-display-frame">
          <img
            src={currentItem.url}
            alt={`${productName} - ${currentItem.title}`}
            className="main-display-img"
          />
        </div>

        {/* Navigation Arrow - Right */}
        <button
          type="button"
          className="gallery-nav-arrow arrow-right"
          onClick={handleNext}
          aria-label="Next Image"
        >
          <Icons.ChevronRight size="1.25rem" color="#0B1B33" />
        </button>

        {/* Carousel Indicator Dots */}
        <div className="gallery-indicator-dots" role="tablist" aria-label="Image indicators">
          {gallery.map((_, idx) => (
            <button
              key={idx}
              type="button"
              className={`indicator-dot ${activeIndex === idx ? 'active' : ''}`}
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
