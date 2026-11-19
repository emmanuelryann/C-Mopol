import React, { useState } from 'react';
import { Icons } from '../home/HomeSVGs';

export const ProductTabs = ({ description, specifications = [], reviews = [], reviewsCount = 124 }) => {
  const [activeTab, setActiveTab] = useState('description');

  return (
    <div className="product-tabs-section">
      {/* Tab Navigation Header */}
      <div className="product-tabs-header" role="tablist">
        <button
          type="button"
          className={`tab-nav-btn ${activeTab === 'description' ? 'active' : ''}`}
          onClick={() => setActiveTab('description')}
          role="tab"
          aria-selected={activeTab === 'description'}
        >
          Description
        </button>
        <button
          type="button"
          className={`tab-nav-btn ${activeTab === 'specifications' ? 'active' : ''}`}
          onClick={() => setActiveTab('specifications')}
          role="tab"
          aria-selected={activeTab === 'specifications'}
        >
          Specifications
        </button>
        <button
          type="button"
          className={`tab-nav-btn ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
          role="tab"
          aria-selected={activeTab === 'reviews'}
          id="reviews"
        >
          Reviews ({reviewsCount})
        </button>
      </div>

      {/* Tab Content Panels */}
      <div className="product-tab-content-panel">
        {/* Panel 1: Description */}
        {activeTab === 'description' && (
          <div className="tab-pane-description">
            {description.overview && (
              <p className="tab-overview-text">{description.overview}</p>
            )}

            {description.features && description.features.length > 0 && (
              <div className="tab-features-breakdown">
                <h4 className="tab-section-heading">Key Features & Engineering</h4>
                <div className="tab-feature-cards-grid">
                  {description.features.map((feat, idx) => (
                    <div key={idx} className="tab-feature-card">
                      <h5 className="tab-feature-card-title">{feat.title}</h5>
                      <p className="tab-feature-card-text">{feat.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {description.inTheBox && description.inTheBox.length > 0 && (
              <div className="tab-box-contents">
                <h4 className="tab-section-heading">What's in the Box</h4>
                <ul className="tab-box-list">
                  {description.inTheBox.map((item, idx) => (
                    <li key={idx} className="tab-box-item">
                      <span className="box-dot">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Panel 2: Specifications */}
        {activeTab === 'specifications' && (
          <div className="tab-pane-specifications">
            <h4 className="tab-section-heading">Technical Specifications</h4>
            <table className="specs-table">
              <tbody>
                {specifications.map((spec, idx) => (
                  <tr key={idx} className="specs-row">
                    <th scope="row" className="specs-label-col">{spec.label}</th>
                    <td className="specs-value-col">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Panel 3: Reviews */}
        {activeTab === 'reviews' && (
          <div className="tab-pane-reviews">
            <div className="reviews-summary-card">
              <div className="summary-score-box">
                <span className="summary-big-num">4.7</span>
                <div className="summary-stars">
                  <Icons.Star size="1rem" color="#F59E0B" />
                  <Icons.Star size="1rem" color="#F59E0B" />
                  <Icons.Star size="1rem" color="#F59E0B" />
                  <Icons.Star size="1rem" color="#F59E0B" />
                  <Icons.Star size="1rem" color="#CBD5E1" />
                </div>
                <span className="summary-count-text">Based on {reviewsCount} verified reviews</span>
              </div>
            </div>

            <div className="reviews-list-container">
              {reviews.map((rev) => (
                <div key={rev.id} className="review-card-item">
                  <div className="review-header-row">
                    <div className="reviewer-info">
                      <strong className="reviewer-name">{rev.author}</strong>
                      <span className="reviewer-location">• {rev.location}</span>
                    </div>
                    <span className="review-date">{rev.date}</span>
                  </div>
                  <div className="review-rating-stars">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Icons.Star key={i} size="0.8125rem" color="#F59E0B" />
                    ))}
                    {rev.verified && (
                      <span className="verified-badge">✓ Verified Buyer</span>
                    )}
                  </div>
                  <h5 className="review-title">{rev.title}</h5>
                  <p className="review-body">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
