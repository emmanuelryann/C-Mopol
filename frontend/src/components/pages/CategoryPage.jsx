import React, { useState, useMemo, useEffect } from 'react';
import { useCart } from '../../context/CartContext';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { TrustFeaturesBar } from '../home/TrustFeaturesBar';
import { HomeFooter } from '../home/HomeFooter';
import { MobileNavDrawer } from '../home/MobileNavDrawer';

import { CategoryBreadcrumb } from '../category/CategoryBreadcrumb';
import { CategoryHeaderToolbar } from '../category/CategoryHeaderToolbar';
import { CategoryFilterSidebar } from '../category/CategoryFilterSidebar';
import { CategoryProductCard } from '../category/CategoryProductCard';
import { CategoryHelpBanner } from '../category/CategoryHelpBanner';
import { CategoryPagination } from '../category/CategoryPagination';

import { CATEGORIES_CONFIG } from '../../data/categoriesData';

export const CategoryPage = ({ categoryKey = 'chargers', categorySlug }) => {
  // Determine active category key
  const activeSlug = (categorySlug || categoryKey || 'chargers').toLowerCase();
  
  // Find config by id or alias
  const categoryConfig = useMemo(() => {
    if (CATEGORIES_CONFIG[activeSlug]) {
      return CATEGORIES_CONFIG[activeSlug];
    }
    // Search aliases
    for (const key of Object.keys(CATEGORIES_CONFIG)) {
      const cfg = CATEGORIES_CONFIG[key];
      if (cfg.aliases && cfg.aliases.includes(activeSlug)) {
        return cfg;
      }
    }
    return CATEGORIES_CONFIG.chargers;
  }, [activeSlug]);

  // Cart & mobile drawer states
  const { addToCart, cartCount } = useCart();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Search & Filter & Sort states
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [priceRange, setPriceRange] = useState('all');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedSpecs, setSelectedSpecs] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Reset pagination when filters change or category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeSlug, searchQuery, priceRange, selectedBrands, selectedTypes, selectedSpecs, sortBy]);

  // Handle toggles
  const handleBrandToggle = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const handleTypeToggle = (typeItem) => {
    setSelectedTypes((prev) =>
      prev.includes(typeItem) ? prev.filter((t) => t !== typeItem) : [...prev, typeItem]
    );
  };

  const handleSpecToggle = (specItem) => {
    setSelectedSpecs((prev) =>
      prev.includes(specItem) ? prev.filter((s) => s !== specItem) : [...prev, specItem]
    );
  };

  const handleClearAll = () => {
    setSearchQuery('');
    setPriceRange('all');
    setSelectedBrands([]);
    setSelectedTypes([]);
    setSelectedSpecs([]);
    setSortBy('popular');
    setCurrentPage(1);
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  // Filter & Sort Logic
  const filteredAndSortedProducts = useMemo(() => {
    const products = categoryConfig.products || [];

    // 1. Search Filter (matches name, brand, type, spec)
    let result = products.filter((p) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        p.name.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.type && p.type.toLowerCase().includes(q)) ||
        (p.spec && p.spec.toLowerCase().includes(q))
      );
    });

    // 2. Price Range Filter
    result = result.filter((p) => {
      if (priceRange === 'all') return true;
      if (priceRange === 'under-50') return p.price < 50;
      if (priceRange === '50-100') return p.price >= 50 && p.price <= 100;
      if (priceRange === '100-200') return p.price > 100 && p.price <= 200;
      if (priceRange === '200-plus') return p.price > 200;
      return true;
    });

    // 3. Brands Filter (multi-select)
    if (selectedBrands.length > 0) {
      result = result.filter((p) => selectedBrands.includes(p.brand));
    }

    // 4. Types Filter (multi-select)
    if (selectedTypes.length > 0) {
      result = result.filter((p) => selectedTypes.includes(p.type));
    }

    // 5. Specs Filter (multi-select)
    if (selectedSpecs.length > 0) {
      result = result.filter((p) => selectedSpecs.includes(p.spec));
    }

    // 6. Sorting Logic
    const sorted = [...result];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => b.id.localeCompare(a.id));
    } else if (sortBy === 'popular') {
      sorted.sort((a, b) => (b.rating * b.reviewsCount) - (a.rating * a.reviewsCount));
    }

    return sorted;
  }, [categoryConfig, searchQuery, priceRange, selectedBrands, selectedTypes, selectedSpecs, sortBy]);

  // Pagination slice (9 products per page matching screenshot 3x3 grid)
  const itemsPerPage = 9;
  const totalPages = Math.max(1, Math.ceil(filteredAndSortedProducts.length / itemsPerPage));
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedProducts.slice(start, start + itemsPerPage);
  }, [filteredAndSortedProducts, currentPage, itemsPerPage]);

  return (
    <div className="category-page-root">
      {/* 1. Top Utility Header Bar */}
      <TopUtilityBar />

      {/* 2. Main Brand Header with Real-time Search */}
      <MainHeader
        cartCount={cartCount}
        onToggleMobileNav={() => setIsMobileNavOpen(true)}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={setSearchQuery}
      />

      {/* 3. Category Navigation Bar with Active Tab */}
      <CategoriesNav activeCategory={categoryConfig.slug} />

      {/* 4. Main Category Content Shell */}
      <main className="category-main-content">
        <div className="category-content-container">
          {/* Breadcrumb Navigation */}
          <CategoryBreadcrumb
            categoryName={categoryConfig.name}
            categorySlug={categoryConfig.slug}
          />

          {/* Category Heading & Controls Toolbar (Always Grid View) */}
          <CategoryHeaderToolbar
            title={categoryConfig.name}
            subtitle={categoryConfig.subtitle}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />

          {/* Main 2-Column Catalog Grid */}
          <div className="category-catalog-layout">
            {/* Left Column: Filter Sidebar */}
            <CategoryFilterSidebar
              priceRange={priceRange}
              onPriceRangeChange={setPriceRange}
              brandsList={categoryConfig.brands}
              selectedBrands={selectedBrands}
              onBrandToggle={handleBrandToggle}
              typeFilterLabel={categoryConfig.typeFilterLabel}
              typesList={categoryConfig.types}
              selectedTypes={selectedTypes}
              onTypeToggle={handleTypeToggle}
              specFilterLabel={categoryConfig.specFilterLabel}
              specsList={categoryConfig.specs}
              selectedSpecs={selectedSpecs}
              onSpecToggle={handleSpecToggle}
              onClearAll={handleClearAll}
            />

            {/* Right Column: Products Display (Always Grid) */}
            <section className="category-products-column" aria-label="Products Collection">
              {filteredAndSortedProducts.length === 0 ? (
                <div className="category-empty-state">
                  <div className="empty-state-icon">🔍</div>
                  <h3 className="empty-state-title">No products match your criteria</h3>
                  <p className="empty-state-desc">
                    Try adjusting your filters, price range, or search keywords to view available accessories.
                  </p>
                  <button type="button" className="empty-state-clear-btn" onClick={handleClearAll}>
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="category-products-grid">
                  {paginatedProducts.map((product) => (
                    <CategoryProductCard
                      key={product.id}
                      product={product}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </div>
              )}

              {/* Need Help Choosing? Banner */}
              <CategoryHelpBanner helpText={categoryConfig.helpText} />

              {/* Pagination Controls */}
              <CategoryPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </section>
          </div>

          {/* 5. Trust Features Bar (Positioned exactly as on Homepage) */}
          <div className="category-trust-section">
            <TrustFeaturesBar />
          </div>
        </div>
      </main>

      {/* 6. Site Footer */}
      <HomeFooter />

      {/* Mobile Slide-Out Drawer */}
      <MobileNavDrawer
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />
    </div>
  );
};

export default CategoryPage;
