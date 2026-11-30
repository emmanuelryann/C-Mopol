import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAuth } from './AuthContext';
import cartService from '../services/cartService';

const CartContext = createContext(null);

const GUEST_CART_KEY = 'c_mopol_guest_cart';
const LEGACY_CART_KEY = 'c_mopol_cart';

const mapBackendCartItems = (rawItems) => {
  return rawItems.map((i) => {
    const p = i.product || {};
    return {
      id: p._id || p.id || String(Math.random()),
      productId: p._id || p.id,
      name: p.name || 'Product',
      variant: i.variant || 'Standard',
      status: p.isPreOrder ? 'Pre-order' : (p.stock > 0 ? 'In Stock' : 'Pre-order'),
      price: Number(p.price || 0),
      quantity: Number(i.quantity || 1),
      image:
        (p.images && p.images[0]) ||
        'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=400&q=80',
      slug: p.slug || p._id || '',
    };
  });
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const isSyncingRef = useRef(false);
  const wasAuthenticatedRef = useRef(isAuthenticated);

  // Load guest cart ONLY from dedicated guest storage key
  const [items, setItems] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        // Clear legacy key that caused duplicate sync additions
        localStorage.removeItem(LEGACY_CART_KEY);
        const saved = localStorage.getItem(GUEST_CART_KEY);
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

  // Always keep a ref to latest items for synchronous duplicate checks
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const [deliveryMethod, setDeliveryMethod] = useState('delivery'); // 'delivery' | 'pickup'
  const [deliveryAddress, setDeliveryAddress] = useState('Accra, Greater Accra');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  // Persist to localStorage ONLY for unauthenticated guest shoppers
  useEffect(() => {
    if (isAuthenticated) return;
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
      }
    } catch {
      // Storage error ignored
    }
  }, [items, isAuthenticated]);

  // Sync with backend when authenticated (with safe one-time guest migration)
  const syncWithBackend = useCallback(async () => {
    if (!isAuthenticated || isSyncingRef.current) return;
    isSyncingRef.current = true;

    try {
      setIsLoading(true);

      // 1. Pop guest cart items immediately BEFORE network calls so migration never runs twice
      let guestItems = [];
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(GUEST_CART_KEY);
        localStorage.removeItem(GUEST_CART_KEY);
        localStorage.removeItem(LEGACY_CART_KEY);
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
              guestItems = parsed;
            }
          } catch {
            guestItems = [];
          }
        }
      }

      // 2. Fetch existing backend cart first
      let res = await cartService.getCart();
      const existingBackendIds = new Set(
        (res?.data?.cart?.items || []).map((i) => String(i.product?._id || i.product?.id || '')),
      );

      // 3. Migrate ONLY guest items that are NOT already in the backend cart
      let migratedAny = false;
      for (const it of guestItems) {
        const pId = String(it.productId || it.id || '');
        if (pId.length === 24 && !existingBackendIds.has(pId)) {
          try {
            await cartService.addItem(pId, Number(it.quantity) || 1);
            existingBackendIds.add(pId);
            migratedAny = true;
          } catch {
            // Ignore stock or unavailable warnings during migration
          }
        }
      }

      // 4. Refresh cart if guest items were migrated
      if (migratedAny) {
        res = await cartService.getCart();
      }

      if (res?.data?.cart && Array.isArray(res.data.cart.items)) {
        setItems(mapBackendCartItems(res.data.cart.items));
      }
    } catch (err) {
      console.warn('Backend cart sync note:', err.message);
    } finally {
      setIsLoading(false);
      isSyncingRef.current = false;
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      wasAuthenticatedRef.current = true;
      syncWithBackend();
    } else if (wasAuthenticatedRef.current) {
      // User just logged out -> reset active cart items cleanly
      wasAuthenticatedRef.current = false;
      setItems([]);
      try {
        if (typeof window !== 'undefined') {
          localStorage.removeItem(GUEST_CART_KEY);
          localStorage.removeItem(LEGACY_CART_KEY);
        }
      } catch {
        // Ignore storage error
      }
    }
  }, [isAuthenticated, syncWithBackend]);

  // Derived metrics: cart badge strictly equals number of distinct products in cart
  const cartCount = items.length;
  const totalQuantity = useMemo(() => {
    return items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  }, [items]);

  const subtotal = useMemo(() => {
    return items.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
      0,
    );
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

  // Check if a product is already in the cart
  const isInCart = useCallback(
    (productOrId) => {
      if (!productOrId) return false;
      if (typeof productOrId === 'string') {
        return items.some(
          (i) =>
            String(i.productId) === productOrId ||
            String(i.id) === productOrId ||
            String(i.slug) === productOrId,
        );
      }
      const pId = String(productOrId._id || productOrId.id || '');
      const slug = String(productOrId.slug || '');
      return items.some(
        (i) =>
          (pId && (String(i.productId) === pId || String(i.id) === pId)) ||
          (slug && String(i.slug) === slug),
      );
    },
    [items],
  );

  // Add Item to Cart (blocked if product already exists in cart)
  const addToCart = useCallback(
    async (product, quantity = 1, selectedVariant = null) => {
      const pId = String(product._id || product.id || product.slug || '');
      if (!pId) return;

      // Prevent adding a product twice to avoid duplicating or auto-incrementing from product cards
      const alreadyExists = itemsRef.current.some(
        (i) =>
          String(i.productId) === pId ||
          String(i.id) === pId ||
          (product.slug && String(i.slug) === String(product.slug)),
      );
      if (alreadyExists) {
        return;
      }

      const variantName = selectedVariant
        ? typeof selectedVariant === 'string'
          ? selectedVariant
          : selectedVariant.name || 'Standard'
        : 'Standard';

      const isPreOrder = Boolean(product.isPreOrder);
      const itemStatus = isPreOrder
        ? 'Pre-order'
        : product.stock > 0 || product.stockStatus === 'In stock'
          ? 'In Stock'
          : 'Pre-order';

      const newItem = {
        id: pId,
        productId: pId,
        name: product.name || 'Product',
        variant: variantName,
        status: itemStatus,
        price: Number(product.price) || 0,
        quantity: Number(quantity) || 1,
        image:
          product.image ||
          (product.images && product.images[0]) ||
          (product.gallery && product.gallery[0] && product.gallery[0].url) ||
          'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=400&q=80',
        slug: product.slug || pId,
      };

      setItems((prevItems) => {
        if (prevItems.some((i) => String(i.productId) === pId || String(i.id) === pId)) {
          return prevItems;
        }
        return [...prevItems, newItem];
      });

      // Sync addition to backend if authenticated
      if (isAuthenticated && pId.length === 24) {
        try {
          await cartService.addItem(pId, Number(quantity) || 1);
        } catch (err) {
          console.warn('Backend addItem fallback:', err.message);
        }
      }
    },
    [isAuthenticated],
  );

  // Remove Item from Cart
  const removeFromCart = useCallback(
    async (itemId) => {
      const target = itemsRef.current.find(
        (item) => String(item.id) === String(itemId) || String(item.productId) === String(itemId),
      );
      const targetProductId = String(target?.productId || itemId);

      setItems((prevItems) =>
        prevItems.filter(
          (item) =>
            String(item.id) !== String(itemId) && String(item.productId) !== String(itemId),
        ),
      );

      if (isAuthenticated && targetProductId.length === 24) {
        try {
          await cartService.removeItem(targetProductId);
        } catch (err) {
          console.warn('Backend removeItem fallback:', err.message);
        }
      }
    },
    [isAuthenticated],
  );

  // Update Item Quantity (strictly sets exact quantity via PATCH, never compounds)
  const updateQuantity = useCallback(
    async (itemId, newQuantity) => {
      const qty = Math.max(1, Number(newQuantity) || 1);
      if (Number(newQuantity) <= 0) {
        removeFromCart(itemId);
        return;
      }

      const target = itemsRef.current.find(
        (item) => String(item.id) === String(itemId) || String(item.productId) === String(itemId),
      );
      const targetProductId = String(target?.productId || itemId);

      setItems((prevItems) =>
        prevItems.map((item) =>
          String(item.id) === String(itemId) || String(item.productId) === String(itemId)
            ? { ...item, quantity: qty }
            : item,
        ),
      );

      if (isAuthenticated && targetProductId.length === 24) {
        try {
          await cartService.updateItem(targetProductId, qty);
        } catch (err) {
          console.warn('Backend updateItem fallback:', err.message);
        }
      }
    },
    [isAuthenticated, removeFromCart],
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
  const applyCoupon = useCallback((code) => {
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
  }, []);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponError('');
  }, []);

  const value = {
    items,
    cartCount,
    itemCount: cartCount,
    totalQuantity,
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
    isInCart,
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
