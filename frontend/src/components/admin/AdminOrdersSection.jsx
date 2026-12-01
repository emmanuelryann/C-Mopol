import React, { useState, useEffect, useCallback } from 'react';
import adminService from '../../services/adminService';
import { formatPrice } from '../../utils/formatPrice';
import { AlertNotice } from '../common/AlertNotice';
import { Icons } from '../home/HomeSVGs';

const STATUS_TRANSITIONS = {
  pending: ['processing', 'cancelled', 'failed'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
  failed: [],
};

const PAYMENT_TRANSITIONS = {
  pending: ['completed', 'failed'],
  failed: ['pending', 'completed'],
  completed: ['refunded'],
  refunded: [],
};

export const AdminOrdersSection = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState({ type: '', text: '' });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [page, setPage] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [newPaymentStatus, setNewPaymentStatus] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getOrders({
        page,
        limit: 15,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        paymentStatus: paymentFilter || undefined,
      });
      setOrders(res?.data?.orders || []);
      setPagination(res?.data?.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Failed to load orders.' });
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter, paymentFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const openOrderModal = (order) => {
    setSelectedOrder(order);
    const allowedFulfillment = STATUS_TRANSITIONS[order.status] || [];
    setNewStatus(allowedFulfillment[0] || '');
    setCancelReason('');
    const allowedPay = PAYMENT_TRANSITIONS[order.paymentStatus] || [];
    setNewPaymentStatus(allowedPay[0] || '');
  };

  const handleUpdateOrderStatus = async () => {
    if (!selectedOrder || !newStatus) return;
    setIsUpdating(true);
    try {
      const payload = { status: newStatus };
      if (newStatus === 'cancelled' && cancelReason.trim()) {
        payload.cancellationReason = cancelReason.trim();
      }
      const res = await adminService.updateOrderStatus(selectedOrder._id, payload);
      const updated = res?.data?.order;
      setNotice({ type: 'success', text: `Order ${selectedOrder.orderNumber} marked "${newStatus}".` });
      if (updated) {
        openOrderModal({ ...selectedOrder, ...updated });
      }
      loadOrders();
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Failed to update order status.' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdatePaymentStatus = async () => {
    if (!selectedOrder || !newPaymentStatus) return;
    setIsUpdating(true);
    try {
      const res = await adminService.updateOrderPaymentStatus(selectedOrder._id, newPaymentStatus);
      const updated = res?.data?.order;
      setNotice({ type: 'success', text: `Payment updated to "${newPaymentStatus}".` });
      if (updated) {
        openOrderModal({ ...selectedOrder, ...updated });
      }
      loadOrders();
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Failed to update payment status.' });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="admin-panel-card">
      {notice.text && (
        <div style={{ marginBottom: '1rem' }}>
          <AlertNotice type={notice.type} message={notice.text} onClose={() => setNotice({ type: '', text: '' })} />
        </div>
      )}

      <div className="admin-toolbar-row">
        <div className="admin-toolbar-filters">
          <input
            type="search"
            className="admin-input-sm"
            placeholder="Search order # (e.g. CMPL-...)"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            style={{ minWidth: '14rem' }}
          />
          <select
            className="admin-select-sm"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
          >
            <option value="">All Fulfillment Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="failed">Failed</option>
          </select>
          <select
            className="admin-select-sm"
            value={paymentFilter}
            onChange={(e) => {
              setPage(1);
              setPaymentFilter(e.target.value);
            }}
          >
            <option value="">All Payment Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
          No orders found matching these filters.
        </div>
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Fulfillment</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td style={{ fontWeight: 700 }}>{order.orderNumber}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {order.user ? `${order.user.firstName} ${order.user.lastName}` : order.shippingAddress?.fullName || 'Customer'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{order.user?.email}</div>
                    </td>
                    <td>{(order.items || []).length} item(s)</td>
                    <td style={{ fontWeight: 700 }}>GH₵ {formatPrice(order.totalAmount)}</td>
                    <td>
                      <span className={`admin-pill ${order.paymentStatus === 'completed' ? 'pill-green' : order.paymentStatus === 'refunded' ? 'pill-gray' : order.paymentStatus === 'failed' ? 'pill-red' : 'pill-orange'}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`admin-pill ${order.status === 'delivered' ? 'pill-green' : order.status === 'cancelled' || order.status === 'failed' ? 'pill-red' : 'pill-blue'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn-navy"
                        onClick={() => openOrderModal(order)}
                        style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin-pagination-row">
            <span>
              Page {pagination.page} of {pagination.totalPages || 1} ({pagination.total} total)
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="admin-btn-ghost"
                disabled={!pagination.hasPrevPage}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <button
                type="button"
                className="admin-btn-ghost"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {/* Order Inspector & Fulfillment Modal */}
      {selectedOrder && (
        <div className="admin-modal-backdrop" onClick={() => setSelectedOrder(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <div>
                <h3 className="admin-modal-title">Order {selectedOrder.orderNumber}</h3>
                <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                  Placed {new Date(selectedOrder.createdAt).toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#475569' }}
                aria-label="Close modal"
              >
                <Icons.Close size="1.25rem" />
              </button>
            </div>

            {/* Shipping Info */}
            <div style={{ backgroundColor: '#F8FAFC', borderRadius: '0.5rem', padding: '0.875rem', marginBottom: '1rem', fontSize: '0.8125rem' }}>
              <div style={{ fontWeight: 700, marginBottom: '0.25rem', color: '#0B1B33' }}>Shipping &amp; Contact</div>
              <div>{selectedOrder.shippingAddress?.fullName} • {selectedOrder.shippingAddress?.phone}</div>
              <div style={{ color: '#475569' }}>
                {selectedOrder.shippingAddress?.addressLine1}, {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} ({selectedOrder.shippingAddress?.country})
              </div>
              <div style={{ marginTop: '0.25rem', color: '#64748B' }}>
                Method: <strong>{selectedOrder.paymentMethod}</strong>
              </div>
            </div>

            {/* Items List */}
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 700, marginBottom: '0.5rem' }}>Items</div>
              {(selectedOrder.items || []).map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0',
                    borderBottom: '0.0625rem solid #F1F5F9',
                    fontSize: '0.8125rem',
                  }}
                >
                  <span>{item.name} × {item.quantity}</span>
                  <strong>GH₵ {formatPrice((item.price || 0) * (item.quantity || 1))}</strong>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.625rem', fontSize: '0.9375rem', fontWeight: 800 }}>
                <span>Total Amount</span>
                <span>GH₵ {formatPrice(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            {/* Fulfillment Transition Controls */}
            <div style={{ borderTop: '0.0625rem solid #E2E8F0', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div>
                <div style={{ fontSize: '0.8125rem', fontWeight: 700, marginBottom: '0.375rem' }}>
                  Update Fulfillment Status (Current: {selectedOrder.status})
                </div>
                {(STATUS_TRANSITIONS[selectedOrder.status] || []).length === 0 ? (
                  <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                    Order is in terminal state ({selectedOrder.status}).
                  </span>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <select
                      className="admin-select-sm"
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                    >
                      {(STATUS_TRANSITIONS[selectedOrder.status] || []).map((st) => (
                        <option key={st} value={st}>
                          Move to {st}
                        </option>
                      ))}
                    </select>
                    {newStatus === 'cancelled' && (
                      <input
                        type="text"
                        className="admin-input-sm"
                        placeholder="Cancellation reason..."
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                      />
                    )}
                    <button
                      type="button"
                      className="admin-btn-orange"
                      disabled={isUpdating}
                      onClick={handleUpdateOrderStatus}
                    >
                      Save Status
                    </button>
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: '0.8125rem', fontWeight: 700, marginBottom: '0.375rem' }}>
                  Update Payment Status (Current: {selectedOrder.paymentStatus})
                </div>
                {(PAYMENT_TRANSITIONS[selectedOrder.paymentStatus] || []).length === 0 ? (
                  <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                    No further payment transitions available.
                  </span>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <select
                      className="admin-select-sm"
                      value={newPaymentStatus}
                      onChange={(e) => setNewPaymentStatus(e.target.value)}
                    >
                      {(PAYMENT_TRANSITIONS[selectedOrder.paymentStatus] || []).map((pst) => (
                        <option key={pst} value={pst}>
                          Mark {pst}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="admin-btn-navy"
                      disabled={isUpdating}
                      onClick={handleUpdatePaymentStatus}
                    >
                      Update Payment
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersSection;
