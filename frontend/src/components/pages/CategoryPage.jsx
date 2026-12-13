import React, { useState, useMemo, useEffect } from 'react';
import { useCart } from '../../context/CartContext';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import productService from '../../services/productService';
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

export const CategoryPage = ({ categoryKey = 'chargers', categorySlug, location }) => {
  // Determine active category key
  const activeSlug = (categorySlug || categoryKey || 'chargers').toLowerCase();

  // Find config for metadata (title, subtitle, filters metadata)
  const categoryConfig = useMemo(() => {
    if (activeSlug === 'all') {
      return {
        name: 'All Products',
        slug: 'all',
        subtitle: 'Explore our complete catalog of authentic mobile accessories and gadgets.',
        helpText: 'Need help finding the right accessory? Our expert team is ready to assist.',
        brands: ['Oraimo', 'Anker', 'Samsung', 'Apple', 'Infinix', 'Other'],
        types: [],
        specs: [],
      };
    }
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
    // Dynamic config for any category created in backend (e.g. best-sellers)
    const displayName = activeSlug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

    return {
      name: displayName,
      slug: activeSlug,
      subtitle: `Fast, reliable and verified ${displayName} for all your devices.`,
      helpText: `Need help finding the right ${displayName.toLowerCase()}? Our expert team is ready to assist.`,
      brands: ['Oraimo', 'Anker', 'Samsung', 'Apple', 'Infinix', 'Other'],
      types: [],
      specs: [],
    };
  }, [activeSlug]);

  // Backend Products State (No default mock products)
  const [backendProducts, setBackendProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Cart & mobile drawer states
  const { addToCart, cartCount } = useCart();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  useBodyScrollLock(isMobileFilterOpen);

  // Search & Filter & Sort states
  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('search') || '';
    }
    return '';
  });
  const [sortBy, setSortBy] = useState('popular');
  const [priceRange, setPriceRange] = useState('all');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedSpecs, setSelectedSpecs] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Sync URL ?search= parameter if navigated via header search
  useEffect(() => {
    if (location?.search !== undefined) {
      const urlSearch = new URLSearchParams(location.search).get('search') || '';
      if (urlSearch) {
        setSearchQuery(urlSearch);
      }
    }
  }, [location?.search]);

  // Fetch real products from backend for this category
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    productService
      .getProducts({ category: activeSlug, limit: 50 })
      .then((res) => {
        if (!isMounted) return;
        if (res && res.data && Array.isArray(res.data.products)) {
          setBackendProducts(res.data.products);
        } else {
          setBackendProducts([]);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn('Backend products fetch note:', err.message);
        setBackendProducts([]);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeSlug]);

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

  // Filter & Sort Logic on real backend products
  const filteredAndSortedProducts = useMemo(() => {
    let result = [...backendProducts];

    // 1. Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    // 2. Price Range Filter
    if (priceRange === 'under-50') {
      result = result.filter((p) => p.price < 50);
    } else if (priceRange === '50-100') {
      result = result.filter((p) => p.price >= 50 && p.price <= 100);
    } else if (priceRange === '100-200') {
      result = result.filter((p) => p.price >= 100 && p.price <= 200);
    } else if (priceRange === '200-plus') {
      result = result.filter((p) => p.price > 200);
    }

    // 3. Brand Filter
    if (selectedBrands.length > 0) {
      result = result.filter((p) => {
        const brandMatch = selectedBrands.some(
          (b) => p.name.toLowerCase().includes(b.toLowerCase()) || (p.brand && p.brand.toLowerCase() === b.toLowerCase())
        );
        return brandMatch;
      });
    }

    // 4. Sorting
    if (sortBy === 'price-asc' || sortBy === 'price-low') {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc' || sortBy === 'price-high') {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    return result;
  }, [backendProducts, searchQuery, priceRange, selectedBrands, sortBy]);

  const activeFilterCount =
    (priceRange !== 'all' ? 1 : 0) +
    selectedBrands.length +
    selectedTypes.length +
    selectedSpecs.length;

  // Pagination calculation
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

      {/* Sticky Header Group: Nav Bar & Category Bar stick together at top */}
      <div className="sticky-header-container">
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
      </div>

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
            activeFilterCount={activeFilterCount}
            onOpenMobileFilters={() => setIsMobileFilterOpen(true)}
          />

          {/* Main 2-Column Catalog Grid */}
          <div className="category-catalog-layout">
            {/* Left Column: Desktop Filter Sidebar */}
            <div className="category-desktop-sidebar-wrap">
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
            </div>

            {/* Right Column: Products Display (Always Grid) */}
            <section className="category-products-column" aria-label="Products Collection">
              {isLoading ? (
                <div className="category-empty-state">
                  <div className="empty-state-icon">⏳</div>
                  <h3 className="empty-state-title">Loading products...</h3>
                </div>
              ) : filteredAndSortedProducts.length === 0 ? (
                <div className="category-empty-state">
                  <div className="empty-state-icon">📦</div>
                  <h3 className="empty-state-title">No products found in this category</h3>
                  {(searchQuery || priceRange !== 'all' || selectedBrands.length > 0) && (
                    <button type="button" className="empty-state-clear-btn" onClick={handleClearAll}>
                      Reset All Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="category-products-grid">
                  {paginatedProducts.map((product) => (
                    <CategoryProductCard
                      key={product._id || product.id}
                      product={product}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </div>
              )}

              {/* Need Help Choosing? Banner */}
              <CategoryHelpBanner helpText={categoryConfig.helpText} />

              {/* Pagination Controls */}
              {filteredAndSortedProducts.length > 0 && (
                <CategoryPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              )}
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

      {/* Mobile Filters Bottom Sheet */}
      <div
        className={`mobile-filter-backdrop ${isMobileFilterOpen ? 'is-open' : ''}`}
        onClick={() => setIsMobileFilterOpen(false)}
        aria-hidden={!isMobileFilterOpen}
      />
      <div
        className={`mobile-filter-sheet ${isMobileFilterOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Product Filters"
      >
        <div className="mobile-filter-sheet-head">
          <h2 className="mobile-filter-sheet-title">Filters ({activeFilterCount})</h2>
          <button
            type="button"
            className="mobile-filter-sheet-close"
            onClick={() => setIsMobileFilterOpen(false)}
            aria-label="Close filters"
          >
            &times;
          </button>
        </div>

        <div className="mobile-filter-sheet-body">
          <CategoryFilterSidebar
            inSheet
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
        </div>

        <div className="mobile-filter-sheet-footer">
          <button
            type="button"
            className="mobile-filter-clear-btn"
            onClick={handleClearAll}
          >
            Clear All
          </button>
          <button
            type="button"
            className="mobile-filter-apply-btn"
            onClick={() => setIsMobileFilterOpen(false)}
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;
