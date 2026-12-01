import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import { formatPrice } from '../../utils/formatPrice';
import { AlertNotice } from '../common/AlertNotice';

export const AdminOverviewSection = ({ onNavigateTab }) => {
  const [stats, setStats] = useState(null);
  const [sessionStats, setSessionStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [dashRes, sessRes] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getSessionStats().catch(() => null),
      ]);
      setStats(dashRes?.data || null);
      setSessionStats(sessRes?.data || null);
    } catch (err) {
      setError(err?.message || 'Failed to load dashboard overview.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="admin-panel-card" style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748B' }}>
        Loading store analytics...
      </div>
    );
  }

  if (error) {
    return <AlertNotice type="error" message={error} />;
  }

  const breakdown = stats?.orders?.statusBreakdown || {};

  return (
    <>
      {/* KPI Row */}
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Completed Revenue</span>
          <span className="admin-kpi-value">GH₵ {formatPrice(stats?.revenue?.total || 0)}</span>
          <span className="admin-kpi-sub">
            Avg Order: GH₵ {formatPrice(stats?.revenue?.averageOrderValue || 0)}
          </span>
        </div>

        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Total Orders</span>
          <span className="admin-kpi-value">{stats?.orders?.total || 0}</span>
          <span className="admin-kpi-sub">
            Pending: {breakdown.pending || 0} • Processing: {breakdown.processing || 0}
          </span>
        </div>

        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Products Catalog</span>
          <span className="admin-kpi-value">{stats?.products?.active || 0} Active</span>
          <span className="admin-kpi-sub">
            {stats?.products?.archived || 0} archived • {stats?.categories?.total || 0} categories
          </span>
        </div>

        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Inventory Alerts</span>
          <span className="admin-kpi-value" style={{ color: (stats?.inventory?.outOfStock || 0) > 0 ? '#DC2626' : '#0B1B33' }}>
            {stats?.inventory?.outOfStock || 0} Out of Stock
          </span>
          <span className="admin-kpi-sub">
            {stats?.inventory?.lowStock || 0} low stock items (≤ 10 units)
          </span>
        </div>

        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Registered Users</span>
          <span className="admin-kpi-value">{stats?.users?.total || 0}</span>
          <span className="admin-kpi-sub">
            Active sessions: {sessionStats?.totalActiveSessions || 0} ({sessionStats?.uniqueLoggedInUsers || 0} users)
          </span>
        </div>
      </div>

      {/* Quick Actions & Status Breakdown */}
      <div className="admin-panel-card">
        <div className="admin-toolbar-row" style={{ marginBottom: '0.75rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#0B1B33', margin: 0 }}>
            Order Fulfillment Breakdown
          </h2>
          <button type="button" className="admin-btn-ghost" onClick={loadData}>
            Refresh Stats
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem' }}>
          {['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'failed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => onNavigateTab('orders')}
              className="admin-pill pill-gray"
              style={{ cursor: 'pointer', padding: '0.375rem 0.875rem', fontSize: '0.75rem', border: '0.0625rem solid #CBD5E1' }}
            >
              {st}: <strong style={{ marginLeft: '0.25rem' }}>{breakdown[st] || 0}</strong>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="admin-panel-card">
        <div className="admin-toolbar-row">
          <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#0B1B33', margin: 0 }}>
            Recent Orders
          </h2>
          <button
            type="button"
            className="admin-btn-navy"
            onClick={() => onNavigateTab('orders')}
          >
            Manage All Orders →
          </button>
        </div>

        {!stats?.recentOrders || stats.recentOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#64748B', fontSize: '0.875rem' }}>
            No orders placed yet.
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td style={{ fontWeight: 700 }}>{order.orderNumber}</td>
                    <td>
                      <div>{order.user ? `${order.user.firstName} ${order.user.lastName}` : 'Deleted User'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{order.user?.email}</div>
                    </td>
                    <td style={{ fontWeight: 700 }}>GH₵ {formatPrice(order.totalAmount)}</td>
                    <td>
                      <span className={`admin-pill ${order.paymentStatus === 'completed' ? 'pill-green' : order.paymentStatus === 'failed' ? 'pill-red' : 'pill-orange'}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`admin-pill ${order.status === 'delivered' ? 'pill-green' : order.status === 'cancelled' || order.status === 'failed' ? 'pill-red' : 'pill-blue'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminOverviewSection;
