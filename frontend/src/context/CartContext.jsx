import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAuth } from './AuthContext';
import cartService from '../services/cartService';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const hasMigratedRef = useRef(false);

  // Load cart from localStorage or start empty (no default mock items)
  const [items, setItems] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('c_mopol_cart');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        }
      }
    } catch {
      // Fallback to empty cart
    }
    return [];
  });

  const [deliveryMethod, setDeliveryMethod] = useState('delivery'); // 'delivery' | 'pickup'
  const [deliveryAddress, setDeliveryAddress] = useState('Accra, Greater Accra');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  // Save to localStorage whenever items change
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('c_mopol_cart', JSON.stringify(items));
      }
    } catch {
      // Storage error ignored
    }
  }, [items]);

  // Sync with backend if user is authenticated (with seamless guest cart migration)
  const syncWithBackend = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setIsLoading(true);

      // 1. If migrating from a guest session, upload local guest items to the backend cart
      if (!hasMigratedRef.current) {
        hasMigratedRef.current = true;
        const saved = typeof window !== 'undefined' ? localStorage.getItem('c_mopol_cart') : null;
        if (saved) {
          try {
            const guestItems = JSON.parse(saved);
            if (Array.isArray(guestItems) && guestItems.length > 0) {
              for (const it of guestItems) {
                const pId = it.productId || it.id;
                if (pId && typeof pId === 'string' && pId.length === 24) {
                  try {
                    await cartService.addItem(pId, Number(it.quantity) || 1);
                  } catch (e) {
                    // Ignore item already in cart or stock warning
                  }
                }
              }
            }
          } catch (parseErr) {
            console.warn('Local cart migration parsing error:', parseErr.message);
          }
        }
      }

      // 2. Retrieve the authoritative cart from the backend
      const res = await cartService.getCart();
      if (res && res.data && res.data.cart && Array.isArray(res.data.cart.items)) {
        // Map backend items to frontend format
        const backendItems = res.data.cart.items.map((i) => {
          const p = i.product || {};
          return {
            id: p._id || p.id || String(Math.random()),
            productId: p._id || p.id,
            name: p.name || 'Product',
            variant: i.variant || 'Standard',
            status: p.isPreOrder ? 'Pre-order' : (p.stock > 0 ? 'In Stock' : 'Pre-order'),
            price: Number(p.price || 0),
            quantity: Number(i.quantity || 1),
            image: (p.images && p.images[0]) || 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=400&q=80',
            slug: p.slug || p._id || '',
          };
        });
        setItems(backendItems);
      }
    } catch (err) {
      // Backend error - local cart remains functional
      console.warn('Backend cart sync note:', err.message);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      syncWithBackend();
    } else {
      hasMigratedRef.current = false;
    }
  }, [isAuthenticated, syncWithBackend]);

  // Derived metrics
  const itemCount = useMemo(() => {
    return items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  }, [items]);

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);
  }, [items]);

  const deliveryFee = useMemo(() => {
    if (deliveryMethod === 'pickup') return 0;
    return items.length > 0 ? 25 : 0;
  }, [deliveryMethod, items.length]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === 'percentage') {
      return Math.round((subtotal * appliedCoupon.value) / 100);
    }
    return Math.min(appliedCoupon.value, subtotal);
  }, [appliedCoupon, subtotal]);

  const total = useMemo(() => {
    return Math.max(0, subtotal - discountAmount + deliveryFee);
  }, [subtotal, discountAmount, deliveryFee]);

  // Add Item to Cart
  const addToCart = useCallback(
    async (product, quantity = 1, selectedVariant = null) => {
      const pId = product.id || product._id || product.slug;
      const variantName = selectedVariant
        ? (typeof selectedVariant === 'string' ? selectedVariant : selectedVariant.name || 'Default')
        : 'White';

      setItems((prevItems) => {
        const existingIdx = prevItems.findIndex(
          (i) => (i.productId === pId || i.id === pId) && (!selectedVariant || i.variant === variantName)
        );

        if (existingIdx > -1) {
          const updated = [...prevItems];
          updated[existingIdx] = {
            ...updated[existingIdx],
            quantity: updated[existingIdx].quantity + quantity,
          };
          return updated;
        }

        const isPreOrder = Boolean(product.isPreOrder);
        const itemStatus = isPreOrder ? 'Pre-order' : (product.stock > 0 || product.stockStatus === 'In stock' ? 'In Stock' : 'Pre-order');

        // Add new item
        const newItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          productId: pId,
          name: product.name || 'Product',
          variant: variantName,
          status: itemStatus,
          price: Number(product.price) || 0,
          quantity: quantity,
          image:
            product.image ||
            (product.images && product.images[0]) ||
            (product.gallery && product.gallery[0] && product.gallery[0].url) ||
            'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=400&q=80',
          slug: product.slug || pId,
        };
        return [...prevItems, newItem];
      });

      // Attempt backend sync if authenticated
      if (isAuthenticated && (product._id || (typeof pId === 'string' && pId.length === 24))) {
        try {
          await cartService.addItem(product._id || pId, quantity);
        } catch (err) {
          console.warn('Backend addItem fallback:', err.message);
        }
      }
    },
    [isAuthenticated]
  );

  // Update Item Quantity
  const updateQuantity = useCallback(
    async (itemId, newQuantity) => {
      if (newQuantity <= 0) {
        removeFromCart(itemId);
        return;
      }

      let targetProductId = itemId;
      setItems((prevItems) => {
        const found = prevItems.find((item) => item.id === itemId || item.productId === itemId);
        if (found && found.productId) {
          targetProductId = found.productId;
        }
        return prevItems.map((item) =>
          item.id === itemId || item.productId === itemId ? { ...item, quantity: newQuantity } : item
        );
      });

      if (isAuthenticated && targetProductId) {
        try {
          await cartService.updateItem(targetProductId, newQuantity);
        } catch (err) {
          console.warn('Backend updateItem fallback:', err.message);
        }
      }
    },
    [isAuthenticated, removeFromCart]
  );

  // Remove Item from Cart
  const removeFromCart = useCallback(
    async (itemId) => {
      let targetProductId = itemId;
      setItems((prevItems) => {
        const found = prevItems.find((item) => item.id === itemId || item.productId === itemId);
        if (found && found.productId) {
          targetProductId = found.productId;
        }
        return prevItems.filter((item) => item.id !== itemId && item.productId !== itemId);
      });

      if (isAuthenticated && targetProductId) {
        try {
          await cartService.removeItem(targetProductId);
        } catch (err) {
          console.warn('Backend removeItem fallback:', err.message);
        }
      }
    },
    [isAuthenticated]
  );

  // Clear Entire Cart
  const clearCart = useCallback(async () => {
    setItems([]);
    if (isAuthenticated) {
      try {
        await cartService.clearCart();
      } catch (err) {
        console.warn('Backend clearCart fallback:', err.message);
      }
    }
  }, [isAuthenticated]);

  // Apply Coupon
  const applyCoupon = useCallback(
    (code) => {
      setCouponError('');
      if (!code || !code.trim()) {
        setCouponError('Please enter a coupon code.');
        return false;
      }
      const cleanCode = code.trim().toUpperCase();
      if (cleanCode === 'CMOPOL10' || cleanCode === 'DISCOUNT10') {
        setAppliedCoupon({ code: cleanCode, type: 'percentage', value: 10 });
        setCouponCode('');
        return true;
      } else if (cleanCode === 'SAVE20') {
        setAppliedCoupon({ code: cleanCode, type: 'fixed', value: 20 });
        setCouponCode('');
        return true;
      } else {
        setCouponError('Invalid or expired coupon code.');
        return false;
      }
    },
    []
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponError('');
  }, []);

  const value = {
    items,
    cartCount: itemCount,
    subtotal,
    deliveryFee,
    discountAmount,
    total,
    deliveryMethod,
    setDeliveryMethod,
    deliveryAddress,
    setDeliveryAddress,
    couponCode,
    setCouponCode,
    appliedCoupon,
    couponError,
    applyCoupon,
    removeCoupon,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    isLoading,
    syncWithBackend,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;
