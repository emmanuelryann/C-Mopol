import React, { useState } from 'react';
import { Link } from '@reach/router';
import { useFavorites } from '../../context/FavoriteContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { TrustFeaturesBar } from '../home/TrustFeaturesBar';
import { HomeFooter } from '../home/HomeFooter';
import { MobileNavDrawer } from '../home/MobileNavDrawer';
import { CategoryProductCard } from '../category/CategoryProductCard';
import { Icons } from '../home/HomeSVGs';

export const FavoritesPage = () => {
  const { isAuthenticated, openAuthModal } = useAuth();
  const { favorites, isLoading } = useFavorites();
  const { addToCart } = useCart();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  return (
    <div className="homepage-root">
      <TopUtilityBar />

      <div className="sticky-header-container">
        <MainHeader onToggleMobileNav={() => setIsMobileNavOpen(true)} />
        <CategoriesNav />
      </div>

      <main className="dashboard-page-container">
        <div className="dashboard-hero-banner">
          <div className="dashboard-hero-content">
            <div className="dashboard-welcome-tag">SAVED ITEMS</div>
            <h1 className="dashboard-welcome-title">
              My Favorites {isAuthenticated && favorites.length > 0 ? `(${favorites.length})` : ''}
            </h1>
            <p className="dashboard-welcome-desc">
              Products you have saved to easily revisit and add to your cart anytime.
            </p>
          </div>

          <div className="dashboard-quick-actions">
            <Link to="/" className="dashboard-action-btn-link">
              Continue Shopping
            </Link>
          </div>
        </div>

        {!isAuthenticated ? (
          <section
            className="dashboard-summary-card"
            style={{ textAlign: 'center', padding: 'clamp(2rem, 4vw, 3.5rem)' }}
          >
            <div style={{ display: 'inline-flex', marginBottom: '0.75rem' }}>
              <Icons.Heart size="2.75rem" color="#F57C00" filled={false} />
            </div>
            <h2 className="summary-card-title" style={{ justifyContent: 'center', marginBottom: '0.5rem' }}>
              Your Favorites List is Empty
            </h2>
            <p className="summary-card-desc" style={{ maxWidth: '28rem', margin: '0 auto 1.5rem auto' }}>
              You can add products to your favorites after signing in to your account.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="dashboard-action-btn-link"
              style={{ border: 'none', cursor: 'pointer' }}
            >
              Sign In
            </button>
          </section>
        ) : isLoading ? (
          <section
            className="dashboard-summary-card"
            style={{ textAlign: 'center', padding: 'clamp(2rem, 4vw, 3rem)' }}
          >
            <p style={{ color: '#64748B', fontSize: '0.9375rem', fontWeight: 600 }}>
              Loading your saved favorites...
            </p>
          </section>
        ) : favorites.length === 0 ? (
          <section
            className="dashboard-summary-card"
            style={{ textAlign: 'center', padding: 'clamp(2rem, 4vw, 3.5rem)' }}
          >
            <div style={{ display: 'inline-flex', marginBottom: '0.75rem' }}>
              <Icons.Heart size="2.75rem" color="#94A3B8" filled={false} />
            </div>
            <h2 className="summary-card-title" style={{ justifyContent: 'center', marginBottom: '0.5rem' }}>
              Your Favorites List is Empty
            </h2>
            <p className="summary-card-desc" style={{ maxWidth: '30rem', margin: '0 auto 1.5rem auto' }}>
              You haven't added any products to your favorites yet. Tap the heart icon on any item to save it for later.
            </p>
            <Link to="/" className="dashboard-action-btn-link">
              Keep Shopping
            </Link>
          </section>
        ) : (
          <div className="products-card-grid">
            {favorites.map((product) => (
              <CategoryProductCard
                key={product._id || product.id}
                product={product}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}

        <div style={{ marginTop: 'clamp(1rem, 2vw, 2rem)' }}>
          <TrustFeaturesBar />
        </div>
      </main>

      <HomeFooter />

      <MobileNavDrawer
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />
    </div>
  );
};

export default FavoritesPage;
