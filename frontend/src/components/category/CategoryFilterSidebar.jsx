import React from 'react';

export const CategoryFilterSidebar = ({
  priceRange,
  onPriceRangeChange,
  brandsList = [],
  selectedBrands = [],
  onBrandToggle,
  typeFilterLabel = 'Type',
  typesList = [],
  selectedTypes = [],
  onTypeToggle,
  specFilterLabel = 'Wattage',
  specsList = [],
  selectedSpecs = [],
  onSpecToggle,
  onClearAll,
  inSheet = false,
}) => {
  const priceOptions = [
    { id: 'all', label: 'All Prices' },
    { id: 'under-50', label: 'Under GH₵ 50' },
    { id: '50-100', label: 'GH₵ 50 – GH₵ 100' },
    { id: '100-200', label: 'GH₵ 100 – GH₵ 200' },
    { id: '200-plus', label: 'GH₵ 200+' },
  ];

  return (
    <aside
      className={inSheet ? 'category-filter-sheet-content' : 'category-filter-sidebar'}
      aria-label="Product Filters"
    >
      {!inSheet && (
        <div className="filter-sidebar-header">
          <h2 className="filter-sidebar-title">Filters</h2>
        </div>
      )}

      {/* 1. Price Range (Radio Group) */}
      <div className="filter-group">
        <h3 className="filter-group-heading">Price Range</h3>
        <div className="filter-options-list" role="radiogroup" aria-label="Price Range">
          {priceOptions.map((opt) => (
            <label key={opt.id} className="filter-option-label radio-label">
              <input
                type="radio"
                name="priceRange"
                value={opt.id}
                checked={priceRange === opt.id}
                onChange={() => onPriceRangeChange(opt.id)}
                className="filter-radio-input"
              />
              <span className="filter-custom-radio" />
              <span className="filter-text">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 2. Brand (Checkbox Group) */}
      {brandsList.length > 0 && (
        <div className="filter-group">
          <h3 className="filter-group-heading">Brand</h3>
          <div className="filter-options-list">
            {brandsList.map((brand) => (
              <label key={brand} className="filter-option-label checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => onBrandToggle(brand)}
                  className="filter-checkbox-input"
                />
                <span className="filter-custom-checkbox" />
                <span className="filter-text">{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* 3. Type Filter (Checkbox Group) */}
      {typesList.length > 0 && (
        <div className="filter-group">
          <h3 className="filter-group-heading">{typeFilterLabel}</h3>
          <div className="filter-options-list">
            {typesList.map((typeItem) => (
              <label key={typeItem} className="filter-option-label checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedTypes.includes(typeItem)}
                  onChange={() => onTypeToggle(typeItem)}
                  className="filter-checkbox-input"
                />
                <span className="filter-custom-checkbox" />
                <span className="filter-text">{typeItem}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* 4. Spec / Wattage Filter (Checkbox Group) */}
      {specsList.length > 0 && (
        <div className="filter-group">
          <h3 className="filter-group-heading">{specFilterLabel}</h3>
          <div className="filter-options-list">
            {specsList.map((specItem) => (
              <label key={specItem} className="filter-option-label checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedSpecs.includes(specItem)}
                  onChange={() => onSpecToggle(specItem)}
                  className="filter-checkbox-input"
                />
                <span className="filter-custom-checkbox" />
                <span className="filter-text">{specItem}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Clear All Action (desktop sidebar only; bottom sheet has sticky footer) */}
      {!inSheet && (
        <div className="filter-clear-wrap">
          <button
            type="button"
            className="filter-clear-all-btn"
            onClick={onClearAll}
            aria-label="Clear all applied filters"
          >
            Clear All
          </button>
        </div>
      )}
    </aside>
  );
};
