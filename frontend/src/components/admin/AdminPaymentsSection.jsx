import React, { useState, useEffect, useCallback } from 'react';
import adminService from '../../services/adminService';
import { formatPrice } from '../../utils/formatPrice';
import { AlertNotice } from '../common/AlertNotice';

export const AdminPaymentsSection = () => {
  const [summary, setSummary] = useState({ totalAmount: 0, completedAmount: 0 });
  const [payments, setPayments] = useState([]);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState({ type: '', text: '' });

  const loadPayments = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getPayments({
        page,
        limit: 15,
        paymentStatus: paymentStatusFilter || undefined,
        paymentMethod: methodFilter || undefined,
      });
      setSummary(res?.data?.summary || { totalAmount: 0, completedAmount: 0 });
      setPayments(res?.data?.payments || []);
      setPagination(res?.data?.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Failed to load payment records.' });
    } finally {
      setIsLoading(false);
    }
  }, [page, paymentStatusFilter, methodFilter]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleMarkPayment = async (orderId, nextStatus) => {
    try {
      await adminService.updateOrderPaymentStatus(orderId, nextStatus);
      setNotice({ type: 'success', text: `Payment updated to "${nextStatus}".` });
      loadPayments();
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Payment update failed.' });
    }
  };

  return (
    <>
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Filtered Volume</span>
          <span className="admin-kpi-value">GH₵ {formatPrice(summary.totalAmount || 0)}</span>
          <span className="admin-kpi-sub">Across matching orders</span>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Collected Revenue</span>
          <span className="admin-kpi-value" style={{ color: '#047857' }}>
            GH₵ {formatPrice(summary.completedAmount || 0)}
          </span>
          <span className="admin-kpi-sub">Confirmed completed payments</span>
        </div>
      </div>

      <div className="admin-panel-card">
        {notice.text && (
          <div style={{ marginBottom: '1rem' }}>
            <AlertNotice type={notice.type} message={notice.text} onClose={() => setNotice({ type: '', text: '' })} />
          </div>
        )}

        <div className="admin-toolbar-row">
          <div className="admin-toolbar-filters">
            <select
              className="admin-select-sm"
              value={paymentStatusFilter}
              onChange={(e) => {
                setPage(1);
                setPaymentStatusFilter(e.target.value);
              }}
            >
              <option value="">All Payment Statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
            <select
              className="admin-select-sm"
              value={methodFilter}
              onChange={(e) => {
                setPage(1);
                setMethodFilter(e.target.value);
              }}
            >
              <option value="">All Methods</option>
              <option value="mobile_money">Mobile Money</option>
              <option value="card">Card</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cash_on_delivery">Cash on Delivery</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
            Loading payment records...
          </div>
        ) : payments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
            No payment records found.
          </div>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Paid At</th>
                    <th>Quick Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p._id}>
                      <td style={{ fontWeight: 700 }}>{p.orderNumber}</td>
                      <td>
                        <div>{p.user ? `${p.user.firstName} ${p.user.lastName}` : 'Customer'}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{p.user?.email}</div>
                      </td>
                      <td style={{ fontWeight: 700 }}>GH₵ {formatPrice(p.totalAmount)}</td>
                      <td style={{ textTransform: 'capitalize' }}>{(p.paymentMethod || '').replace(/_/g, ' ')}</td>
                      <td>
                        <span className={`admin-pill ${p.paymentStatus === 'completed' ? 'pill-green' : p.paymentStatus === 'refunded' ? 'pill-gray' : p.paymentStatus === 'failed' ? 'pill-red' : 'pill-orange'}`}>
                          {p.paymentStatus}
                        </span>
                      </td>
                      <td>{p.paidAt ? new Date(p.paidAt).toLocaleString() : '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {p.paymentStatus === 'pending' && ['cash_on_delivery', 'bank_transfer'].includes(p.paymentMethod) && (
                            <button
                              type="button"
                              className="admin-btn-orange"
                              onClick={() => handleMarkPayment(p._id, 'completed')}
                              style={{ padding: '0.3125rem 0.625rem', fontSize: '0.75rem' }}
                            >
                              Mark Paid
                            </button>
                          )}
                          {p.paymentStatus === 'completed' && (
                            <button
                              type="button"
                              className="admin-btn-danger-sm"
                              onClick={() => handleMarkPayment(p._id, 'refunded')}
                            >
                              Refund
                            </button>
                          )}
                        </div>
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
                  onClick={() => setPage((pg) => Math.max(1, pg - 1))}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="admin-btn-ghost"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((pg) => pg + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default AdminPaymentsSection;
