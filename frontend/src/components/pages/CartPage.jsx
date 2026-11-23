import React, { useState } from 'react';
import { Link, navigate } from '@reach/router';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { TrustFeaturesBar } from '../home/TrustFeaturesBar';
import { HomeFooter } from '../home/HomeFooter';
import { MobileNavDrawer } from '../home/MobileNavDrawer';
import { Icons } from '../home/HomeSVGs';

export const CartPage = () => {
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
  } = useCart();

  const { isAuthenticated } = useAuth();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState('');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddressInput, setNewAddressInput] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    applyCoupon(couponCode);
  };

  const handleProceedToCheckout = () => {
    if (items.length === 0) return;
    setCheckoutNotice('Proceeding to checkout...');
    setTimeout(() => {
      // If user is authenticated, simulate checkout navigation or notification
      setCheckoutNotice('Order placed successfully! Connecting to Paystack payment gateway...');
    }, 800);
  };

  const handleAddNewAddress = (e) => {
    e.preventDefault();
    if (!newAddressInput.trim()) return;
    setDeliveryAddress(newAddressInput.trim());
    setNewAddressInput('');
    setShowAddressModal(false);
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
          {/* Header Row: "Your Cart (X items)" & "Continue Shopping" */}
          <div className="cart-header-row">
            <div className="cart-title-group">
              <h1 className="cart-main-heading">Your Cart</h1>
              <span className="cart-items-count-text">
                ({itemCount} {itemCount === 1 ? 'item' : 'items'})
              </span>
            </div>
            <Link to="/" className="cart-continue-shopping-link">
              Continue Shopping
            </Link>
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
                          <span>GH₵ {item.price}</span>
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
                          <span className="cart-line-total-amount">GH₵ {lineTotal}</span>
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
                      Coupon "{appliedCoupon.code}" applied (-GH₵ {discountAmount})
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
                    <span className="summary-row-val">GH₵ {subtotal}</span>
                  </div>

                  {/* Delivery Fee: totally disappears when user switches to pickup */}
                  {deliveryMethod === 'delivery' && (
                    <div className="summary-row">
                      <div className="summary-row-label">
                        <span>Delivery Fee</span>
                        <span className="summary-subtext">(Nationwide Delivery)</span>
                      </div>
                      <span className="summary-row-val">GH₵ {deliveryFee}</span>
                    </div>
                  )}

                  {/* Discount if applied */}
                  {discountAmount > 0 && (
                    <div className="summary-row" style={{ color: '#059669' }}>
                      <span className="summary-row-label" style={{ color: '#059669' }}>
                        Discount ({appliedCoupon?.code})
                      </span>
                      <span className="summary-row-val" style={{ color: '#059669' }}>
                        -GH₵ {discountAmount}
                      </span>
                    </div>
                  )}
                </div>

                <hr className="summary-divider" />

                {/* Total */}
                <div className="summary-total-row">
                  <span className="summary-total-label">Total</span>
                  <span className="summary-total-val">GH₵ {total}</span>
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

                {/* Delivery Address Dropdown & Add Link */}
                <div className="delivery-address-section">
                  <div className="address-header-row">
                    <h3 className="address-section-title">Delivery Address</h3>
                    <button
                      type="button"
                      className="address-add-link"
                      onClick={() => setShowAddressModal(true)}
                    >
                      Add a new address
                    </button>
                  </div>

                  <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Add a new address</span>

                  <div className="address-select-wrap">
                    <select
                      className="address-select-input"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      aria-label="Select delivery address"
                    >
                      <option value="Accra, Greater Accra">Accra, Greater Accra</option>
                      <option value="Kumasi, Ashanti Region">Kumasi, Ashanti Region</option>
                      <option value="Tema, Greater Accra">Tema, Greater Accra</option>
                      <option value="Takoradi, Western Region">Takoradi, Western Region</option>
                      <option value="Tamale, Northern Region">Tamale, Northern Region</option>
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

                {/* Proceed to Checkout CTA Button */}
                <button
                  type="button"
                  className="btn-proceed-checkout"
                  onClick={handleProceedToCheckout}
                  disabled={items.length === 0}
                >
                  <Icons.Lock size="1.0625rem" color="#FFFFFF" />
                  <span>Proceed to Checkout</span>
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
              width: 'min(94%, 28rem)',
              boxShadow: '0 0.5rem 1.5rem rgba(0, 0, 0, 0.15)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#0B1B33', marginBottom: '1rem' }}>
              Add Delivery Address
            </h3>
            <form onSubmit={handleAddNewAddress}>
              <input
                type="text"
                placeholder="e.g. East Legon, Accra"
                value={newAddressInput}
                onChange={(e) => setNewAddressInput(e.target.value)}
                style={{
                  width: '100%',
                  border: '0.0625rem solid #CBD5E1',
                  borderRadius: '0.375rem',
                  padding: '0.625rem 0.75rem',
                  fontSize: '0.875rem',
                  marginBottom: '1rem',
                  outline: 'none',
                }}
                autoFocus
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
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
                  style={{
                    backgroundColor: '#F57C00',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '0.375rem',
                    padding: '0.5rem 1rem',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Save Address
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
