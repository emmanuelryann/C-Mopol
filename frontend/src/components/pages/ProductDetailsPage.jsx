import React, { useState } from 'react';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { TrustFeaturesBar } from '../home/TrustFeaturesBar';
import { HomeFooter } from '../home/HomeFooter';
import { MobileNavDrawer } from '../home/MobileNavDrawer';

import { ProductBreadcrumb } from '../product/ProductBreadcrumb';
import { ProductGallery } from '../product/ProductGallery';
import { ProductInfo } from '../product/ProductInfo';
import { ProductHighlights } from '../product/ProductHighlights';
import { ProductTabs } from '../product/ProductTabs';

import { getProductDetails } from '../../data/productDetailsData';

export const ProductDetailsPage = ({ productId = 'oraimo-freepods-4' }) => {
  const product = getProductDetails(productId);

  const [cartCount, setCartCount] = useState(2);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleAddToCart = (item, qty, color) => {
    setCartCount((prev) => prev + (qty || 1));
  };

  const handleBuyNow = (item, qty, color) => {
    setCartCount((prev) => prev + (qty || 1));
    // Direct checkout route can be connected here
    console.log('Buy Now:', item.name, 'Qty:', qty, 'Color:', color.name);
  };

  return (
    <div className="product-page-root">
      {/* 1. Top Utility Header Bar */}
      <TopUtilityBar />

      {/* 2. Main Brand Header with Search */}
      <MainHeader
        cartCount={cartCount}
        onToggleMobileNav={() => setIsMobileNavOpen(true)}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* 3. Category Navigation Bar with Audio Highlight */}
      <CategoriesNav activeCategory={product.category ? product.category.toLowerCase() : 'audio'} />

      {/* 4. Main Product Details Content */}
      <main className="product-page-main">
        <div className="product-page-container">
          {/* Breadcrumb Navigation */}
          <ProductBreadcrumb
            category={product.category}
            categorySlug={product.category ? product.category.toLowerCase() : 'audio'}
            subcategory={product.subcategory}
            productName={product.name}
          />

          {/* Main 2-Column Showcase Grid */}
          <div className="product-showcase-grid">
            {/* Left Column: Gallery & Highlights */}
            <div className="showcase-left-col">
              <ProductGallery gallery={product.gallery} productName={product.name} />
              <ProductHighlights highlights={product.highlights} />
            </div>

            {/* Right Column: Title, Pricing, Variants & Purchase */}
            <div className="showcase-right-col">
              <ProductInfo
                product={product}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
              />
            </div>
          </div>

          {/* Bottom Tabs: Description, Specifications & Reviews */}
          <ProductTabs
            description={product.description}
            specifications={product.specifications}
            reviews={product.reviews}
            reviewsCount={product.reviewsCount}
          />

          {/* 5. Trust Guarantees Bar (Positioned exactly as on Homepage) */}
          <div className="product-trust-section">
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

export default ProductDetailsPage;
