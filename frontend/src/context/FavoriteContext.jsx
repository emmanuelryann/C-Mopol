import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { navigate } from '@reach/router';
import { useAuth } from './AuthContext';
import favoriteService from '../services/favoriteService';

const FavoriteContext = createContext(null);

export const FavoriteProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!isAuthenticated) {
      setFavorites([]);
      return;
    }

    try {
      setIsLoading(true);
      const res = await favoriteService.getFavorites();
      setFavorites(res?.data?.favorites || []);
    } catch (err) {
      console.warn('Favorites fetch note:', err.message);
      setFavorites([]);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const isFavorite = useCallback(
    (productOrId) => {
      if (!productOrId) return false;
      const targetId =
        typeof productOrId === 'string'
          ? productOrId
          : String(productOrId._id || productOrId.id || '');
      if (!targetId) return false;
      return favorites.some((fav) => String(fav._id || fav.id) === targetId);
    },
    [favorites],
  );

  const toggleFavorite = useCallback(
    async (product) => {
      if (!isAuthenticated) {
        try {
          sessionStorage.setItem(
            'auth_notice',
            'Please sign in to add products to your favorites.',
          );
        } catch {
          // Ignore storage error
        }
        navigate('/login');
        return;
      }

      const productId = String(product?._id || product?.id || product || '');
      if (!productId || productId.length !== 24) return;

      const currentlyFav = favorites.some(
        (fav) => String(fav._id || fav.id) === productId,
      );

      // Optimistic UI update
      const previous = favorites;
      if (currentlyFav) {
        setFavorites((prev) =>
          prev.filter((fav) => String(fav._id || fav.id) !== productId),
        );
      } else if (typeof product === 'object' && product !== null) {
        setFavorites((prev) => [product, ...prev]);
      }

      try {
        const res = await favoriteService.toggleFavorite(productId);
        if (res?.data?.favorites) {
          setFavorites(res.data.favorites);
        }
      } catch (err) {
        console.warn('Favorite toggle failed:', err.message);
        setFavorites(previous);
      }
    },
    [isAuthenticated, favorites],
  );

  const value = {
    favorites,
    favoritesCount: favorites.length,
    isLoading,
    isFavorite,
    toggleFavorite,
    refreshFavorites: fetchFavorites,
  };

  return (
    <FavoriteContext.Provider value={value}>
      {children}
    </FavoriteContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoriteContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoriteProvider');
  }
  return context;
};

export default FavoriteContext;
