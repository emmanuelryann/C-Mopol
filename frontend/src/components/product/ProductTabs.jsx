import React, { useState } from 'react';

export const ProductTabs = ({ description, specifications = [] }) => {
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
      </div>
    </div>
  );
};
