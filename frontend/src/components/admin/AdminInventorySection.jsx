import React, { useState, useEffect, useCallback } from 'react';
import adminService from '../../services/adminService';
import { formatPrice } from '../../utils/formatPrice';
import { AlertNotice } from '../common/AlertNotice';

export const AdminInventorySection = () => {
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [stockFilter, setStockFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [stockEdits, setStockEdits] = useState({});
  const [savingId, setSavingId] = useState('');

  const loadInventory = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getInventory({
        page,
        limit: 15,
        stockFilter: stockFilter || undefined,
      });
      setSummary(res?.data?.summary || null);
      const list = res?.data?.products || [];
      setProducts(list);
      const initialEdits = {};
      list.forEach((p) => {
        initialEdits[p._id] = String(p.stock ?? 0);
      });
      setStockEdits(initialEdits);
      setPagination(res?.data?.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Failed to load inventory.' });
    } finally {
      setIsLoading(false);
    }
  }, [page, stockFilter]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const handleQuickStockSave = async (prodId, prodName) => {
    const qty = parseInt(stockEdits[prodId], 10);
    if (isNaN(qty) || qty < 0) {
      setNotice({ type: 'error', text: 'Stock must be a non-negative whole number.' });
      return;
    }
    setSavingId(prodId);
    try {
      await adminService.updateProduct(prodId, { stock: qty });
      setNotice({ type: 'success', text: `Updated "${prodName}" stock to ${qty} units.` });
      loadInventory();
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Failed to update stock.' });
    } finally {
      setSavingId('');
    }
  };

  return (
    <>
      {summary && (
        <div className="admin-kpi-grid">
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Active Products</span>
            <span className="admin-kpi-value">{summary.totalProducts}</span>
            <span className="admin-kpi-sub">{summary.totalStock} total units in stock</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Inventory Valuation</span>
            <span className="admin-kpi-value">GH₵ {formatPrice(summary.inventoryValue || 0)}</span>
            <span className="admin-kpi-sub">Total retail stock value</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Low Stock Items</span>
            <span className="admin-kpi-value" style={{ color: '#C2410C' }}>{summary.lowStock}</span>
            <span className="admin-kpi-sub">1 to 10 units remaining</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Out of Stock</span>
            <span className="admin-kpi-value" style={{ color: '#DC2626' }}>{summary.outOfStock}</span>
            <span className="admin-kpi-sub">Requires immediate restocking</span>
          </div>
        </div>
      )}

      <div className="admin-panel-card">
        {notice.text && (
          <div style={{ marginBottom: '1rem' }}>
            <AlertNotice type={notice.type} message={notice.text} onClose={() => setNotice({ type: '', text: '' })} />
          </div>
        )}

        <div className="admin-toolbar-row">
          <div className="admin-toolbar-filters admin-inventory-filters">
            {[
              { key: '', label: 'All Stock' },
              { key: 'out', label: 'Out of Stock' },
              { key: 'low', label: 'Low Stock (≤ 10)' },
              { key: 'healthy', label: 'Healthy (> 10)' },
            ].map((tab) => (
              <button
                key={tab.key || 'all'}
                type="button"
                className={stockFilter === tab.key ? 'admin-btn-navy' : 'admin-btn-ghost'}
                onClick={() => {
                  setPage(1);
                  setStockFilter(tab.key);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
            Loading inventory...
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
            No inventory items in this bucket.
          </div>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Current Stock</th>
                    <th>Quick Restock</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod) => (
                    <tr key={prod._id}>
                      <td style={{ fontWeight: 700 }}>{prod.name}</td>
                      <td>{prod.sku || '—'}</td>
                      <td>{prod.category?.name || '—'}</td>
                      <td>GH₵ {formatPrice(prod.price)}</td>
                      <td>
                        <span
                          className={`admin-pill ${
                            prod.stock === 0 ? 'pill-red' : prod.stock <= 10 ? 'pill-orange' : 'pill-green'
                          }`}
                        >
                          {prod.stock} units
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <input
                            type="number"
                            min="0"
                            className="admin-input-sm"
                            style={{ width: '5rem' }}
                            value={stockEdits[prod._id] ?? String(prod.stock)}
                            onChange={(e) =>
                              setStockEdits((prev) => ({ ...prev, [prod._id]: e.target.value }))
                            }
                          />
                          <button
                            type="button"
                            className="admin-btn-orange"
                            disabled={savingId === prod._id}
                            onClick={() => handleQuickStockSave(prod._id, prod.name)}
                            style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}
                          >
                            {savingId === prod._id ? 'Saving...' : 'Save'}
                          </button>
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
      </div>
    </>
  );
};

export default AdminInventorySection;
