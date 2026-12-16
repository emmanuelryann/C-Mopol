import React, { useEffect } from 'react';
import { Router, Location, navigate } from '@reach/router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { FavoriteProvider } from './context/FavoriteContext';
import { CartProvider } from './context/CartContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AuthModal } from './components/auth/AuthModal';
import { applyGoogleTranslateLanguage } from './utils/googleTranslate';

const ScrollToTop = () => (
  <Location>
    {({ location }) => <ScrollToTopEffect pathname={location.pathname} />}
  </Location>
);

const ScrollToTopEffect = ({ pathname }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const LanguageSync = () => {
  useEffect(() => {
    try {
      const saved = localStorage.getItem('c_mopol_preferences');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.language) {
          applyGoogleTranslateLanguage(parsed.language);
        }
      }
    } catch {
      // Ignore storage error
    }
  }, []);
  return null;
};

const NetworkStatusListener = () => {
  const { showToast } = useToast();

  useEffect(() => {
    const handleOffline = () => {
      showToast('No internet connection. Please check your network.', 'error', 4000);
    };
    const handleOnline = () => {
      showToast('Internet connection restored.', 'success', 2500);
    };
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [showToast]);

  return null;
};

// Store & Account Pages
import { HomePage } from './components/pages/HomePage';
import { CategoryPage } from './components/pages/CategoryPage';
import { ProductDetailsPage } from './components/pages/ProductDetailsPage';
import { CartPage } from './components/pages/CartPage';
import { ProfileVerifyEmailPage } from './components/pages/ProfileVerifyEmailPage';
import { ResetPasswordPage } from './components/pages/ResetPasswordPage';
import { ProfilePage } from './components/pages/ProfilePage';
import { OrdersPage } from './components/pages/OrdersPage';
import { PreferencesPage } from './components/pages/PreferencesPage';
import { FavoritesPage } from './components/pages/FavoritesPage';
import { AdminPortalPage } from './components/pages/AdminPortalPage';
import { TermsPage } from './components/pages/TermsPage';
import { PrivacyPage } from './components/pages/PrivacyPage';
import { PaymentCallbackPage } from './components/pages/PaymentCallbackPage';
import { NotFoundPage } from './components/pages/NotFoundPage';

const ProtectedRoute = ({ component: Component, ...rest }) => {
  const { isAuthenticated, isLoading, openAuthModal, isIntentionalLogoutRef } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/', { replace: true });
      if (!isIntentionalLogoutRef?.current) {
        openAuthModal('signup', 'Please create an account or sign in to access this page.');
      }
    }
  }, [isLoading, isAuthenticated, openAuthModal, isIntentionalLogoutRef]);

  if (isLoading || !isAuthenticated) {
    return null;
  }

  return <Component {...rest} />;
};

// Import CSS Styles from separate styles directory
import './styles/global.css';
import './styles/auth-layout.css';
import './styles/auth-forms.css';
import './styles/dashboard.css';
import './styles/security.css';
import './styles/account.css';
import './styles/admin.css';
import './styles/home.css';
import './styles/category.css';
import './styles/product.css';
import './styles/cart.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const App = () => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider>
            <FavoriteProvider>
              <CartProvider>
                <ScrollToTop />
                <LanguageSync />
                <NetworkStatusListener />
                <div className="app-root-shell">
                  <div className="app-main-viewport">
                    <Router className="router-outlet-container">
                      <HomePage path="/" />
                      <CategoryPage path="/category/audio" categoryKey="audio" />
                      <CategoryPage path="/category/chargers" categoryKey="chargers" />
                      <CategoryPage path="/category/charging" categoryKey="chargers" />
                      <CategoryPage path="/category/cables" categoryKey="cables" />
                      <CategoryPage path="/category/power-banks" categoryKey="power-banks" />
                      <CategoryPage path="/category/storage" categoryKey="storage" />
                      <CategoryPage path="/category/gaming" categoryKey="gaming" />
                      <CategoryPage path="/category/best-sellers" categoryKey="best-sellers" />
                      <CategoryPage path="/category/:categorySlug" />
                      <ProductDetailsPage path="/product" />
                      <ProductDetailsPage path="/product/:productId" />
                      <CartPage path="/cart" />
                      <ProtectedRoute path="/checkout/payment/callback" component={PaymentCallbackPage} />
                      <ProfileVerifyEmailPage path="/verify-email" />
                      <ProtectedRoute path="/profile/verify-email" component={ProfileVerifyEmailPage} />
                      <ResetPasswordPage path="/reset-password" />
                      <ResetPasswordPage path="/reset-password/:token" />
                      <ProtectedRoute path="/profile" component={ProfilePage} />
                      <ProtectedRoute path="/orders" component={OrdersPage} />
                      <ProtectedRoute path="/preferences" component={PreferencesPage} />
                      <ProtectedRoute path="/favorites" component={FavoritesPage} />
                      <TermsPage path="/terms" />
                      <PrivacyPage path="/privacy" />
                      <AdminPortalPage path="/admin-portal" />
                      <NotFoundPage default />
                    </Router>
                  </div>
                  <AuthModal />
                </div>
              </CartProvider>
            </FavoriteProvider>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
