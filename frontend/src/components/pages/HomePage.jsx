import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { HeroBanner } from '../home/HeroBanner';
import { FlashDealsBar } from '../home/FlashDealsBar';
import { CategoryGrid } from '../home/CategoryGrid';
import { BestSellersGrid } from '../home/BestSellersGrid';
import { PromoBanners } from '../home/PromoBanners';
import { TrustFeaturesBar } from '../home/TrustFeaturesBar';
import { HomeFooter } from '../home/HomeFooter';
import { MobileNavDrawer } from '../home/MobileNavDrawer';

export const HomePage = () => {
  const { addToCart, cartCount } = useCart();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  return (
    <div className="homepage-root">
      {/* 1. Top Utility Header Bar */}
      <TopUtilityBar />

      {/* Sticky Header Group: Nav Bar & Category Bar stick together at top */}
      <div className="sticky-header-container">
        {/* 2. Main Brand Header with Search, Account & Cart */}
        <MainHeader
          cartCount={cartCount}
          onToggleMobileNav={() => setIsMobileNavOpen(true)}
        />

        {/* 3. Category Navigation Bar */}
        <CategoriesNav />
      </div>

      {/* 4. Main Body Content Shell */}
      <main className="homepage-content-shell">
        <div className="homepage-content-inner">
          {/* Hero Banner Section */}
          <HeroBanner />

          {/* Flash Deals Live Countdown Banner */}
          <FlashDealsBar />

          {/* Shop by Category */}
          <CategoryGrid />

          {/* Best Sellers Grid */}
          <BestSellersGrid onAddToCart={handleAddToCart} />

          {/* 3 Promotional Cards */}
          <PromoBanners />

          {/* Trust Guarantees Bar */}
          <TrustFeaturesBar />
        </div>
      </main>

      {/* 5. Matching Branded Footer */}
      <HomeFooter />

      {/* Mobile Slide-Out Drawer */}
      <MobileNavDrawer
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />
    </div>
  );
};

export default HomePage;
