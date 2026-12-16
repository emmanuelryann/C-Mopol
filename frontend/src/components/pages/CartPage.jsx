import React, { useState, useEffect } from 'react';
import { Link, navigate } from '@reach/router';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import addressService from '../../services/addressService';
import paymentService from '../../services/paymentService';
import { formatPrice } from '../../utils/formatPrice';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { TrustFeaturesBar } from '../home/TrustFeaturesBar';
import { HomeFooter } from '../home/HomeFooter';
import { MobileNavDrawer } from '../home/MobileNavDrawer';
import { Icons } from '../home/HomeSVGs';

const DEFAULT_ADDRESS_OPTIONS = [
  { id: 'default-accra', label: 'Accra, Greater Accra', value: 'Accra, Greater Accra' },
  { id: 'default-kumasi', label: 'Kumasi, Ashanti Region', value: 'Kumasi, Ashanti Region' },
  { id: 'default-tema', label: 'Tema, Greater Accra', value: 'Tema, Greater Accra' },
  { id: 'default-takoradi', label: 'Takoradi, Western Region', value: 'Takoradi, Western Region' },
  { id: 'default-tamale', label: 'Tamale, Northern Region', value: 'Tamale, Northern Region' },
];

export const CartPage = () => {
  const { showToast } = useToast();
  const {
    items,
    itemCount,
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
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const { user, isAuthenticated, openAuthModal } = useAuth();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState('');
  const [confirmClearCart, setConfirmClearCart] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('mobile_money');

  const [addressOptions, setAddressOptions] = useState(DEFAULT_ADDRESS_OPTIONS);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [addressError, setAddressError] = useState('');
  const [newAddressForm, setNewAddressForm] = useState({
    label: 'home',
    fullName: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: 'Greater Accra',
    postalCode: '00233',
  });

  // Pre-fill name and phone from logged-in user profile
  useEffect(() => {
    if (user) {
      setNewAddressForm((prev) => ({
        ...prev,
        fullName: prev.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  // Load saved addresses from MongoDB when logged in
  useEffect(() => {
    if (!isAuthenticated) {
      setAddressOptions(DEFAULT_ADDRESS_OPTIONS);
      return;
    }

    let isMounted = true;
    addressService
      .getAddresses()
      .then((res) => {
        if (!isMounted) return;
        const saved = res?.data?.addresses || [];
        if (saved.length > 0) {
          const formatted = saved.map((addr) => ({
            id: addr._id,
            label: `${addr.label ? `[${addr.label.toUpperCase()}] ` : ''}${addr.addressLine1}, ${addr.city} (${addr.state})`,
            value: addr._id,
          }));
          setAddressOptions(formatted);
          const defaultAddr = saved.find((a) => a.isDefault) || saved[0];
          if (defaultAddr) {
            setDeliveryAddress(defaultAddr._id);
          }
        } else {
          setAddressOptions(DEFAULT_ADDRESS_OPTIONS);
        }
      })
      .catch(() => {
        // Keep default fallback options on error
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, setDeliveryAddress]);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    applyCoupon(couponCode);
  };

  const handleProceedToCheckout = async () => {
    if (items.length === 0 || isCheckingOut) return;

    if (!isAuthenticated) {
      openAuthModal('login', 'Please sign in to proceed to checkout.');
      return;
    }

    if (!user?.isEmailVerified) {
      showToast('Please verify your email address before proceeding to checkout.', 'error', 4000);
      navigate('/profile');
      return;
    }

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(String(deliveryAddress || ''));
    if (deliveryMethod === 'delivery' && !isObjectId) {
      setAddressError('Please add your full delivery address (street, city, region, and phone) before checkout.');
      setShowAddressModal(true);
      return;
    }

    setIsCheckingOut(true);
    setCheckoutNotice('');

    try {
      const checkoutPayload =
        deliveryMethod === 'pickup'
          ? {
              paymentMethod,
              shippingAddress: {
                fullName: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'C-Mopol Customer',
                phone: user?.phone || '+233548225284',
                addressLine1: 'Store Pickup — Kwame Nkrumah Interchange, Ring Road Central',
                city: 'Accra',
                state: 'Greater Accra',
                postalCode: '00233',
                country: 'Ghana',
              },
              notes: 'Customer store pickup',
            }
          : {
              addressId: deliveryAddress,
              paymentMethod,
            };

      const orderRes = await paymentService.checkoutOrder(checkoutPayload);
      const createdOrder = orderRes?.data?.order;

      await clearCart();

      if (paymentMethod === 'cash_on_delivery') {
        showToast('Order placed successfully! Pay cash on delivery.', 'success', 4000);
        navigate('/orders');
        return;
      }

      const callbackUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/checkout/payment/callback`
          : undefined;

      const initRes = await paymentService.initializePayment({
        orderId: createdOrder._id,
        callbackUrl,
      });

      const authUrl = initRes?.data?.payment?.authorizationUrl;
      if (!authUrl) {
        throw new Error('Could not obtain Paystack checkout link. Please pay from My Orders.');
      }

      if (typeof window !== 'undefined') {
        window.location.assign(authUrl);
      }
    } catch (err) {
      showToast(err?.message || 'Checkout failed. Please try again.', 'error', 4000);
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleAddNewAddress = async (e) => {
    e.preventDefault();
    setAddressError('');

    const { label, fullName, phone, addressLine1, city, state, postalCode } = newAddressForm;
    if (!addressLine1.trim() || !city.trim() || !state.trim()) {
      setAddressError('Please fill in street/area, city, and region.');
      return;
    }

    if (isAuthenticated) {
      if (!fullName.trim() || !phone.trim()) {
        setAddressError('Full name and phone number are required.');
        return;
      }
      setIsSavingAddress(true);
      try {
        const res = await addressService.createAddress({
          label,
          fullName: fullName.trim(),
          phone: phone.trim(),
          addressLine1: addressLine1.trim(),
          city: city.trim(),
          state: state.trim(),
          postalCode: postalCode.trim() || '00233',
          country: 'Ghana',
          isDefault: true,
        });

        const created = res?.data?.address;
        if (created) {
          const optionLabel = `${created.label ? `[${created.label.toUpperCase()}] ` : ''}${created.addressLine1}, ${created.city} (${created.state})`;
          const newOpt = { id: created._id, label: optionLabel, value: created._id };
          setAddressOptions((prev) => {
            const withoutDefaults = prev.filter((opt) => !String(opt.id).startsWith('default-'));
            return [newOpt, ...withoutDefaults];
          });
          setDeliveryAddress(created._id);
        }
        setNewAddressForm((prev) => ({ ...prev, addressLine1: '', city: '' }));
        setShowAddressModal(false);
      } catch (err) {
        setAddressError(err.message || 'Could not save address. Please check your details.');
      } finally {
        setIsSavingAddress(false);
      }
    } else {
      const displayLabel = `${addressLine1.trim()}, ${city.trim()}, ${state.trim()}`;
      const guestOpt = { id: `guest-${Date.now()}`, label: displayLabel, value: displayLabel };
      setAddressOptions((prev) => [guestOpt, ...prev]);
      setDeliveryAddress(displayLabel);
      setNewAddressForm((prev) => ({ ...prev, addressLine1: '', city: '' }));
      setShowAddressModal(false);
    }
  };

  return (
    <div className="cart-page-root">
      {/* 1. Top Utility Header Bar */}
      <TopUtilityBar />

      {/* Sticky Header Group: Nav Bar & Category Bar stick together at top */}
      <div className="sticky-header-container">
        {/* 2. Main Brand Header with Search & Cart Badge */}
        <MainHeader onToggleMobileNav={() => setIsMobileNavOpen(true)} />

        {/* 3. Category Navigation Bar */}
        <CategoriesNav />
      </div>

      {/* 4. Main Body Content Shell */}
      <main className="cart-page-main">
        <div className="cart-page-container">
          {/* Header Row: "Your Cart (X items)" & Actions */}
          <div className="cart-header-row">
            <div className="cart-title-group">
              <h1 className="cart-main-heading">Your Cart</h1>
              <span className="cart-items-count-text">
                ({itemCount} {itemCount === 1 ? 'item' : 'items'})
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              {items.length > 0 && (
                confirmClearCart ? (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => {
                        clearCart();
                        setConfirmClearCart(false);
                      }}
                      style={{
                        backgroundColor: '#DC2626',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '0.375rem',
                        padding: '0.375rem 0.75rem',
                        fontSize: '0.8125rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Yes, Clear Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearCart(false)}
                      style={{
                        backgroundColor: '#F1F5F9',
                        color: '#334155',
                        border: 'none',
                        borderRadius: '0.375rem',
                        padding: '0.375rem 0.75rem',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearCart(true)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.375rem',
                      backgroundColor: '#FEF2F2',
                      color: '#DC2626',
                      border: '0.0625rem solid #FECACA',
                      borderRadius: '0.375rem',
                      padding: '0.375rem 0.75rem',
                      fontSize: '0.8125rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Icons.Trash size="0.9375rem" color="#DC2626" />
                    <span>Clear Cart</span>
                  </button>
                )
              )}
              <Link to="/" className="cart-continue-shopping-link">
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* Checkout Notification Banner if active */}
          {checkoutNotice && (
            <div
              style={{
                backgroundColor: '#ECFDF5',
                color: '#065F46',
                border: '0.0625rem solid #A7F3D0',
                borderRadius: '0.375rem',
                padding: '0.75rem 1rem',
                fontSize: '0.875rem',
                fontWeight: 600,
              }}
            >
              {checkoutNotice}
            </div>
          )}

          {/* 2-Column Cart Layout */}
          <div className="cart-layout-grid">
            {/* Left Column: Cart Items Table Card & Coupon Code */}
            <div className="cart-items-column">
              {items.length === 0 ? (
                <div className="cart-items-card">
                  <div className="cart-empty-state">
                    <div className="empty-cart-icon-wrap">
                      <Icons.Cart size="2.5rem" color="#94A3B8" />
                    </div>
                    <h2 className="empty-cart-title">Your Cart is Empty</h2>
                    <p className="empty-cart-desc">
                      Looks like you haven't added any tech accessories to your cart yet. Explore our best sellers and special deals!
                    </p>
                    <Link to="/" className="empty-cart-shop-btn">
                      Start Shopping
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="cart-items-card">
                  {/* Table Header Row */}
                  <div className="cart-table-head">
                    <span className="th-product">Product</span>
                    <span className="th-price">Price</span>
                    <span className="th-quantity">Quantity</span>
                    <span className="th-total">Total</span>
                  </div>

                  {/* Cart Item Rows */}
                  {items.map((item) => {
                    const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 1);
                    const isPreOrder = (item.status || '').toLowerCase().includes('pre-order');

                    return (
                      <div key={item.id} className="cart-item-row">
                        {/* Product Info Cell */}
                        <div className="cart-product-cell">
                          <div className="cart-product-thumb-wrap">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="cart-product-thumb-img"
                              loading="lazy"
                            />
                          </div>
                          <div className="cart-product-meta">
                            <Link
                              to={`/product/${item.slug || item.productId || 'oraimo-freepods-4'}`}
                              className="cart-product-name"
                            >
                              {item.name}
                            </Link>
                            <span className="cart-product-variant">{item.variant || 'White'}</span>
                            <span className={`cart-status-badge ${isPreOrder ? 'pre-order' : 'in-stock'}`}>
                              {item.status || 'In Stock'}
                            </span>
                          </div>
                        </div>

                        {/* Price Cell */}
                        <div className="cart-price-cell">
                          <span>GH₵ {formatPrice(item.price)}</span>
                        </div>

                        {/* Quantity Stepper Cell */}
                        <div className="cart-quantity-cell">
                          <div className="cart-quantity-stepper">
                            <button
                              type="button"
                              className="stepper-btn"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              aria-label={`Decrease quantity of ${item.name}`}
                            >
                              –
                            </button>
                            <span className="stepper-val">{item.quantity}</span>
                            <button
                              type="button"
                              className="stepper-btn"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Total Cell with Remove Button */}
                        <div className="cart-total-cell">
                          <span className="cart-line-total-amount">GH₵ {formatPrice(lineTotal)}</span>
                          <button
                            type="button"
                            className="cart-item-remove-btn"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name} from cart`}
                            title="Remove item"
                          >
                            <Icons.Trash size="1.0625rem" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Coupon Code Input Form */}
              <div className="cart-coupon-card">
                <form className="cart-coupon-form" onSubmit={handleApplyCoupon}>
                  <input
                    type="text"
                    className="cart-coupon-input"
                    placeholder="Apply coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    aria-label="Coupon code input"
                  />
                  <button type="submit" className="cart-coupon-apply-btn">
                    Apply
                  </button>
                </form>

                {appliedCoupon && (
                  <div className="coupon-feedback-message success">
                    <span className="coupon-applied-pill">
                      Coupon "{appliedCoupon.code}" applied (-GH₵ {formatPrice(discountAmount)})
                      <button
                        type="button"
                        className="coupon-remove-btn"
                        onClick={removeCoupon}
                        aria-label="Remove coupon"
                      >
                        ×
                      </button>
                    </span>
                  </div>
                )}

                {couponError && (
                  <div className="coupon-feedback-message error">{couponError}</div>
                )}
              </div>
            </div>

            {/* Right Column: Order Summary Card */}
            <div className="cart-summary-column">
              <div className="order-summary-card">
                <h2 className="summary-heading">Order Summary</h2>

                <div className="summary-rows-group">
                  {/* Subtotal */}
                  <div className="summary-row">
                    <span className="summary-row-label">
                      Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                    </span>
                    <span className="summary-row-val">GH₵ {formatPrice(subtotal)}</span>
                  </div>

                  {/* Delivery Fee: totally disappears when user switches to pickup */}
                  {deliveryMethod === 'delivery' && (
                    <div className="summary-row">
                      <div className="summary-row-label">
                        <span>Delivery Fee</span>
                        <span className="summary-subtext">(Nationwide Delivery)</span>
                      </div>
                      <span className="summary-row-val">GH₵ {formatPrice(deliveryFee)}</span>
                    </div>
                  )}

                  {/* Discount if applied */}
                  {discountAmount > 0 && (
                    <div className="summary-row" style={{ color: '#059669' }}>
                      <span className="summary-row-label" style={{ color: '#059669' }}>
                        Discount ({appliedCoupon?.code})
                      </span>
                      <span className="summary-row-val" style={{ color: '#059669' }}>
                        -GH₵ {formatPrice(discountAmount)}
                      </span>
                    </div>
                  )}
                </div>

                <hr className="summary-divider" />

                {/* Total */}
                <div className="summary-total-row">
                  <span className="summary-total-label">Total</span>
                  <span className="summary-total-val">GH₵ {formatPrice(total)}</span>
                </div>

                {/* Delivery or Pickup Toggle */}
                <div className="delivery-pickup-section">
                  <h3 className="delivery-section-title">Delivery or Pickup</h3>
                  <div className="delivery-toggle-grid">
                    <button
                      type="button"
                      className={`delivery-method-btn ${deliveryMethod === 'delivery' ? 'active' : ''}`}
                      onClick={() => setDeliveryMethod('delivery')}
                    >
                      <Icons.Truck
                        size="1.125rem"
                        color={deliveryMethod === 'delivery' ? '#F57C00' : '#64748B'}
                      />
                      <span>Delivery</span>
                    </button>
                    <button
                      type="button"
                      className={`delivery-method-btn ${deliveryMethod === 'pickup' ? 'active' : ''}`}
                      onClick={() => setDeliveryMethod('pickup')}
                    >
                      <Icons.Store
                        size="1.125rem"
                        color={deliveryMethod === 'pickup' ? '#F57C00' : '#64748B'}
                      />
                      <span>Pickup</span>
                    </button>
                  </div>
                </div>

                {/* Delivery Address Dropdown & Add Link (hidden when Pickup is selected) */}
                {deliveryMethod === 'delivery' && (
                  <div className="delivery-address-section">
                    <div className="address-header-row">
                      <h3 className="address-section-title">Delivery Address</h3>
                      <button
                        type="button"
                        className="address-add-link"
                        onClick={() => {
                          setAddressError('');
                          setShowAddressModal(true);
                        }}
                      >
                        Add a new address
                      </button>
                    </div>

                    <div className="address-select-wrap">
                      <select
                        className="address-select-input"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        aria-label="Select delivery address"
                      >
                        {addressOptions.map((opt) => (
                          <option key={opt.id} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <div className="address-select-arrow">
                        <Icons.ChevronDown size="0.875rem" />
                      </div>
                    </div>

                    <div className="delivery-time-note">
                      <Icons.Clock size="0.875rem" color="#64748B" />
                      <span>Delivery time: 1-3 business days</span>
                    </div>
                  </div>
                )}

                {/* Payment Method Selector */}
                <div className="delivery-address-section" style={{ marginTop: '0.75rem' }}>
                  <div className="address-header-row">
                    <h3 className="address-section-title">Payment Method</h3>
                  </div>
                  <div className="address-select-wrap">
                    <select
                      className="address-select-input"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      aria-label="Select payment method"
                    >
                      <option value="mobile_money">MTN MoMo / Mobile Money (Paystack)</option>
                      <option value="card">Visa / Mastercard (Paystack)</option>
                      <option value="bank_transfer">Bank Transfer (Paystack)</option>
                      <option value="cash_on_delivery">Cash on Delivery</option>
                    </select>
                    <div className="address-select-arrow">
                      <Icons.ChevronDown size="0.875rem" />
                    </div>
                  </div>
                </div>

                {/* Proceed to Checkout CTA Button */}
                <button
                  type="button"
                  className="btn-proceed-checkout"
                  onClick={handleProceedToCheckout}
                  disabled={items.length === 0 || isCheckingOut}
                >
                  <Icons.Lock size="1.0625rem" color="#FFFFFF" />
                  <span>{isCheckingOut ? 'Processing...' : 'Proceed to Checkout'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 5. Trust Features Bar (Positioned exactly as on Homepage) */}
          <div className="cart-trust-section">
            <TrustFeaturesBar />
          </div>
        </div>
      </main>

      {/* 6. Matching Site Footer */}
      <HomeFooter />

      {/* Mobile Slide-Out Drawer */}
      <MobileNavDrawer
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />

      {/* Modal for Adding New Address */}
      {showAddressModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(11, 27, 51, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
          onClick={() => setShowAddressModal(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '0.5rem',
              padding: '1.5rem',
              width: 'min(94%, 30rem)',
              boxShadow: '0 0.5rem 1.5rem rgba(0, 0, 0, 0.15)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#0B1B33', marginBottom: '0.75rem' }}>
              Add Delivery Address
            </h3>

            {addressError && (
              <div
                style={{
                  backgroundColor: '#FEF2F2',
                  color: '#B91C1C',
                  border: '0.0625rem solid #FECACA',
                  borderRadius: '0.375rem',
                  padding: '0.5rem 0.75rem',
                  fontSize: '0.8125rem',
                  marginBottom: '0.75rem',
                }}
              >
                {addressError}
              </div>
            )}

            <form onSubmit={handleAddNewAddress} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {isAuthenticated && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem' }}>
                  <input
                    type="text"
                    placeholder="Recipient Full Name"
                    value={newAddressForm.fullName}
                    onChange={(e) => setNewAddressForm((prev) => ({ ...prev, fullName: e.target.value }))}
                    style={{
                      width: '100%',
                      border: '0.0625rem solid #CBD5E1',
                      borderRadius: '0.375rem',
                      padding: '0.5625rem 0.75rem',
                      fontSize: '0.875rem',
                      outline: 'none',
                    }}
                    required
                  />
                  <input
                    type="tel"
                    placeholder="Phone (e.g. +233 598 225 284)"
                    value={newAddressForm.phone}
                    onChange={(e) => setNewAddressForm((prev) => ({ ...prev, phone: e.target.value }))}
                    style={{
                      width: '100%',
                      border: '0.0625rem solid #CBD5E1',
                      borderRadius: '0.375rem',
                      padding: '0.5625rem 0.75rem',
                      fontSize: '0.875rem',
                      outline: 'none',
                    }}
                    required
                  />
                </div>
              )}

              <input
                type="text"
                placeholder="Street / Landmark / Area (e.g. 14 Lagos Ave, East Legon)"
                value={newAddressForm.addressLine1}
                onChange={(e) => setNewAddressForm((prev) => ({ ...prev, addressLine1: e.target.value }))}
                style={{
                  width: '100%',
                  border: '0.0625rem solid #CBD5E1',
                  borderRadius: '0.375rem',
                  padding: '0.5625rem 0.75rem',
                  fontSize: '0.875rem',
                  outline: 'none',
                }}
                autoFocus
                required
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem' }}>
                <input
                  type="text"
                  placeholder="City / Town (e.g. Accra)"
                  value={newAddressForm.city}
                  onChange={(e) => setNewAddressForm((prev) => ({ ...prev, city: e.target.value }))}
                  style={{
                    width: '100%',
                    border: '0.0625rem solid #CBD5E1',
                    borderRadius: '0.375rem',
                    padding: '0.5625rem 0.75rem',
                    fontSize: '0.875rem',
                    outline: 'none',
                  }}
                  required
                />
                <input
                  type="text"
                  placeholder="Region (e.g. Greater Accra)"
                  value={newAddressForm.state}
                  onChange={(e) => setNewAddressForm((prev) => ({ ...prev, state: e.target.value }))}
                  style={{
                    width: '100%',
                    border: '0.0625rem solid #CBD5E1',
                    borderRadius: '0.375rem',
                    padding: '0.5625rem 0.75rem',
                    fontSize: '0.875rem',
                    outline: 'none',
                  }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem' }}>
                <select
                  value={newAddressForm.label}
                  onChange={(e) => setNewAddressForm((prev) => ({ ...prev, label: e.target.value }))}
                  style={{
                    width: '100%',
                    border: '0.0625rem solid #CBD5E1',
                    borderRadius: '0.375rem',
                    padding: '0.5625rem 0.75rem',
                    fontSize: '0.875rem',
                    outline: 'none',
                    backgroundColor: '#FFFFFF',
                  }}
                  aria-label="Address label"
                >
                  <option value="home">Home</option>
                  <option value="work">Work</option>
                  <option value="other">Other</option>
                </select>
                <input
                  type="text"
                  placeholder="GhanaPost GPS / Postal Code"
                  value={newAddressForm.postalCode}
                  onChange={(e) => setNewAddressForm((prev) => ({ ...prev, postalCode: e.target.value }))}
                  style={{
                    width: '100%',
                    border: '0.0625rem solid #CBD5E1',
                    borderRadius: '0.375rem',
                    padding: '0.5625rem 0.75rem',
                    fontSize: '0.875rem',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  style={{
                    backgroundColor: '#F1F5F9',
                    border: 'none',
                    borderRadius: '0.375rem',
                    padding: '0.5rem 1rem',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingAddress}
                  style={{
                    backgroundColor: '#F57C00',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '0.375rem',
                    padding: '0.5rem 1rem',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    cursor: isSavingAddress ? 'not-allowed' : 'pointer',
                    opacity: isSavingAddress ? 0.7 : 1,
                  }}
                >
                  {isSavingAddress ? 'Saving...' : 'Save Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
