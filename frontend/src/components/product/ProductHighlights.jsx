import React from 'react';
import { Icons } from '../home/HomeSVGs';

export const ProductHighlights = ({ highlights = [] }) => {
  if (!highlights || highlights.length === 0) return null;

  return (
    <div className="product-highlights-box">
      <h3 className="highlights-title">Product Highlights</h3>
      <ul className="highlights-list">
        {highlights.map((item, idx) => (
          <li key={idx} className="highlights-item">
            <span className="highlights-check-icon">
              <Icons.Checkmark size="0.9375rem" color="#0284C7" />
            </span>
            <span className="highlights-text">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
