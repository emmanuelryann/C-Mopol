import React from 'react';
import { Router } from '@reach/router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { FavoriteProvider } from './context/FavoriteContext';
import { CartProvider } from './context/CartContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';

// Authentication Pages
import { HomePage } from './components/pages/HomePage';
import { CategoryPage } from './components/pages/CategoryPage';
import { ProductDetailsPage } from './components/pages/ProductDetailsPage';
import { CartPage } from './components/pages/CartPage';
import { LoginPage } from './components/pages/LoginPage';
import { RegisterPage } from './components/pages/RegisterPage';
import { VerifyEmailPage } from './components/pages/VerifyEmailPage';
import { ProfileVerifyEmailPage } from './components/pages/ProfileVerifyEmailPage';
import { ForgotPasswordPage } from './components/pages/ForgotPasswordPage';
import { ResetPasswordPage } from './components/pages/ResetPasswordPage';
import { SecurityPage } from './components/pages/SecurityPage';
import { ProfilePage } from './components/pages/ProfilePage';
import { FavoritesPage } from './components/pages/FavoritesPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { NotFoundPage } from './components/pages/NotFoundPage';

// Import CSS Styles from separate styles directory
import './styles/global.css';
import './styles/auth-layout.css';
import './styles/auth-forms.css';
import './styles/auth-hero.css';
import './styles/dashboard.css';
import './styles/security.css';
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
        <AuthProvider>
          <FavoriteProvider>
            <CartProvider>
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
                    <LoginPage path="/login" />
                    <RegisterPage path="/signup" />
                    <RegisterPage path="/register" />
                    <VerifyEmailPage path="/verify-email" />
                    <ProfileVerifyEmailPage path="/profile/verify-email" />
                    <ForgotPasswordPage path="/forgot-password" />
                    <ResetPasswordPage path="/reset-password" />
                    <ResetPasswordPage path="/reset-password/:token" />
                    <SecurityPage path="/security" />
                    <SecurityPage path="/sessions" />
                    <ProfilePage path="/profile" />
                    <FavoritesPage path="/favorites" />
                    <SettingsPage path="/settings" />
                    <NotFoundPage default />
                  </Router>
                </div>
              </div>
            </CartProvider>
          </FavoriteProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
