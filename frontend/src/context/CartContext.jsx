import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';
import cartService from '../services/cartService';

const CartContext = createContext(null);

// Default initial items matching the user's screenshot
const DEFAULT_CART_ITEMS = [
  {
    id: 'item-anker-30w',
    productId: 'anker-30w-charger',
    name: 'Anker 30W Charger',
    variant: 'White',
    status: 'Pre-order',
    price: 150,
    quantity: 1,
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=400&q=80',
    slug: 'anker-30w-charger',
  },
  {
    id: 'item-freepods-4',
    productId: 'oraimo-freepods-4',
    name: 'Oraimo FreePods 4',
    variant: 'Black',
    status: 'In Stock',
    price: 320,
    quantity: 1,
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=400&q=80',
    slug: 'oraimo-freepods-4',
  },
  {
    id: 'item-usbc-cable',
    productId: 'usb-c-cable-1m',
    name: 'USB-C Cable (1m)',
    variant: 'White',
    status: 'In Stock',
    price: 45,
    quantity: 1,
    image: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?auto=format&fit=crop&w=400&q=80',
    slug: 'usb-c-cable-1m-fast-charging',
  },
];

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  // Load cart from localStorage or fallback to initial screenshot items
  const [items, setItems] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('c_mopol_cart');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      }
    } catch {
      // Fallback to default
    }
    return DEFAULT_CART_ITEMS;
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

  // Sync with backend if user is authenticated
  const syncWithBackend = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setIsLoading(true);
      const res = await cartService.getCart();
      if (res && res.data && res.data.cart && Array.isArray(res.data.cart.items)) {
        if (res.data.cart.items.length > 0) {
          // Map backend items to frontend format
          const backendItems = res.data.cart.items.map((i) => {
            const p = i.product || {};
            return {
              id: p._id || p.id || String(Math.random()),
              productId: p._id || p.id,
              name: p.name || 'Product',
              variant: i.variant || 'Standard',
              status: p.stock > 0 ? 'In Stock' : 'Pre-order',
              price: Number(p.price || 0),
              quantity: Number(i.quantity || 1),
              image: (p.images && p.images[0]) || 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=400&q=80',
              slug: p.slug || p._id || '',
            };
          });
          setItems(backendItems);
        }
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

        // Add new item
        const newItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          productId: pId,
          name: product.name || 'Product',
          variant: variantName,
          status: product.stockStatus || 'In Stock',
          price: Number(product.price) || 0,
          quantity: quantity,
          image:
            product.image ||
            (product.gallery && product.gallery[0] && product.gallery[0].url) ||
            (product.images && product.images[0]) ||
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

      setItems((prevItems) =>
        prevItems.map((item) => (item.id === itemId || item.productId === itemId ? { ...item, quantity: newQuantity } : item))
      );

      if (isAuthenticated) {
        try {
          await cartService.updateItem(itemId, newQuantity);
        } catch (err) {
          console.warn('Backend updateItem fallback:', err.message);
        }
      }
    },
    [isAuthenticated]
  );

  // Remove Item from Cart
  const removeFromCart = useCallback(
    async (itemId) => {
      setItems((prevItems) => prevItems.filter((item) => item.id !== itemId && item.productId !== itemId));

      if (isAuthenticated) {
        try {
          await cartService.removeItem(itemId);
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
