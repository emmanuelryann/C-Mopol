import React, { useState, useEffect } from 'react';
import { Link } from '@reach/router';
import { useAuth } from '../../context/AuthContext';
import { request } from '../../services/api';
import { formatPrice } from '../../utils/formatPrice';
import { AccountLayout } from '../account/AccountLayout';
import { Icons } from '../home/HomeSVGs';

const STATUS_TABS = [
  { key: 'all', label: 'All Orders' },
  { key: 'pending', label: 'Pending' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

export const OrdersPage = () => {
  const { isAuthenticated, openAuthModal } = useAuth();
  const [activeStatus, setActiveStatus] = useState('all');
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setOrders([]);
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    const statusParam = activeStatus !== 'all' ? `?status=${encodeURIComponent(activeStatus)}` : '';
    request(`/api/v1/orders${statusParam}`, { method: 'GET' })
      .then((res) => {
        if (!isMounted) return;
        setOrders(res?.data?.orders || []);
      })
      .catch(() => {
        if (!isMounted) return;
        setOrders([]);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, activeStatus]);

  const fallbackImg =
    'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=200&q=80';

  return (
    <AccountLayout activeTab="orders">
      <div className="account-page-header">
        <div>
          <div className="account-header-kicker">ORDER HISTORY</div>
          <h1 className="account-header-title">My Orders</h1>
          <p className="account-header-subtitle">
            Track your active shipments, view order details, and review past purchases.
          </p>
        </div>

        <Link to="/" className="account-btn-primary">
          Continue Shopping
        </Link>
      </div>

      {/* Filter Pills */}
      <div className="orders-filter-tabs" role="tablist" aria-label="Filter orders by status">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeStatus === tab.key}
            className={`order-filter-tab ${activeStatus === tab.key ? 'active' : ''}`}
            onClick={() => setActiveStatus(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders Content */}
      {!isAuthenticated ? (
        <div className="account-section-card" style={{ textAlign: 'center', padding: 'clamp(2rem, 4vw, 3.5rem)' }}>
          <div style={{ display: 'inline-flex', marginBottom: '0.75rem' }}>
            <Icons.Package size="2.5rem" color="#F57C00" />
          </div>
          <h2 className="account-card-title" style={{ marginBottom: '0.5rem' }}>
            Sign In to View Your Orders
          </h2>
          <p className="account-card-desc" style={{ maxWidth: '28rem', margin: '0 auto 1.5rem auto' }}>
            Sign in to check delivery status, order receipts, and past transactions.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="account-btn-primary"
          >
            Sign In
          </button>
        </div>
      ) : isLoading ? (
        <div className="account-section-card" style={{ textAlign: 'center', padding: '3rem 1.5rem', color: '#64748B' }}>
          Loading your orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="account-section-card" style={{ textAlign: 'center', padding: 'clamp(2rem, 4vw, 3.5rem)' }}>
          <div style={{ display: 'inline-flex', marginBottom: '0.75rem' }}>
            <Icons.Package size="2.75rem" color="#94A3B8" />
          </div>
          <h2 className="account-card-title" style={{ marginBottom: '0.5rem' }}>
            {activeStatus === 'all' ? 'No Orders Placed Yet' : `No ${activeStatus} orders`}
          </h2>
          <p className="account-card-desc" style={{ maxWidth: '30rem', margin: '0 auto 1.5rem auto' }}>
            {activeStatus === 'all'
              ? 'Once you place an order, you can track its shipping progress and view receipts right here.'
              : 'Try selecting another status filter or explore our latest tech accessories.'}
          </p>
          <Link to="/" className="account-btn-primary">
            Keep Shopping
          </Link>
        </div>
      ) : (
        <div className="orders-list-stack">
          {orders.map((order) => (
            <article key={order._id} className="order-history-card">
              <div className="order-card-topbar">
                <div className="order-meta-group">
                  <div className="order-meta-item">
                    <span className="order-meta-label">Order Number</span>
                    <span className="order-meta-value">{order.orderNumber || order._id}</span>
                  </div>
                  <div className="order-meta-item">
                    <span className="order-meta-label">Date Placed</span>
                    <span className="order-meta-value">
                      {new Date(order.createdAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="order-meta-item">
                    <span className="order-meta-label">Total</span>
                    <span className="order-meta-value">GH₵ {formatPrice(order.totalAmount || 0)}</span>
                  </div>
                </div>

                <span className={`order-status-pill status-${order.status || 'pending'}`}>
                  {order.status || 'pending'}
                </span>
              </div>

              <div className="order-card-items">
                {(order.items || []).map((item, idx) => (
                  <div key={idx} className="order-item-row">
                    <div className="order-item-left">
                      <img
                        src={item.image || fallbackImg}
                        alt={item.name}
                        className="order-item-thumb"
                      />
                      <div>
                        <div className="order-item-name">{item.name}</div>
                        <div className="order-item-qty">Qty: {item.quantity}</div>
                      </div>
                    </div>
                    <span className="order-item-price">
                      GH₵ {formatPrice((Number(item.price) || 0) * (Number(item.quantity) || 1))}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </AccountLayout>
  );
};

export default OrdersPage;
