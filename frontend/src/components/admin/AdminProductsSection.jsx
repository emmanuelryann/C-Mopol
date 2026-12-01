import React, { useState, useEffect, useCallback } from 'react';
import adminService from '../../services/adminService';
import { formatPrice } from '../../utils/formatPrice';
import { AlertNotice } from '../common/AlertNotice';
import { Icons } from '../home/HomeSVGs';

const slugify = (str) =>
  String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const AdminProductsSection = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState({ type: '', text: '' });

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [page, setPage] = useState(1);

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    compareAtPrice: '',
    category: '',
    stock: '0',
    sku: '',
    isPreOrder: false,
    images: [],
  });

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getProducts({
        page,
        limit: 12,
        search: search.trim() || undefined,
        category: categoryFilter || undefined,
        active: activeFilter || undefined,
      });
      setProducts(res?.data?.products || []);
      setPagination(res?.data?.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Failed to load products.' });
    } finally {
      setIsLoading(false);
    }
  }, [page, search, categoryFilter, activeFilter]);

  useEffect(() => {
    adminService
      .getCategories({ active: 'true' })
      .then((res) => setCategories(res?.data?.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormError('');
    setForm({
      name: '',
      slug: '',
      description: '',
      price: '',
      compareAtPrice: '',
      category: categories[0]?._id || '',
      stock: '10',
      sku: '',
      isPreOrder: false,
      images: [],
    });
    setModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingProduct(prod);
    setFormError('');
    setForm({
      name: prod.name || '',
      slug: prod.slug || '',
      description: prod.description || '',
      price: String(prod.price ?? ''),
      compareAtPrice: prod.compareAtPrice ? String(prod.compareAtPrice) : '',
      category: prod.category?._id || prod.category || '',
      stock: String(prod.stock ?? 0),
      sku: prod.sku || '',
      isPreOrder: Boolean(prod.isPreOrder),
      images: Array.isArray(prod.images) ? [...prod.images] : [],
    });
    setModalOpen(true);
  };

  const handleImageFilesChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingImages(true);
    setFormError('');
    try {
      const res = await adminService.uploadImages(files);
      const uploadedUrls = res?.data?.images || [];
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls].slice(0, 6),
      }));
    } catch (err) {
      setFormError(err?.message || 'Photo upload failed. Please check the file format and try again.');
    } finally {
      setIsUploadingImages(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = async (urlToRemove) => {
    if (editingProduct) {
      try {
        await adminService.deleteProductImages(editingProduct._id, [urlToRemove]);
      } catch {
        // Still remove from form list even if external cleanup fails
      }
    }
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((url) => url !== urlToRemove),
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.name.trim() || !form.slug.trim() || !form.description.trim() || !form.category) {
      setFormError('Product name, web URL name, description, and category are required.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim().toLowerCase(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category,
      stock: parseInt(form.stock, 10) || 0,
      isPreOrder: Boolean(form.isPreOrder),
      images: form.images,
    };

    if (form.compareAtPrice !== '' && !isNaN(Number(form.compareAtPrice))) {
      payload.compareAtPrice = Number(form.compareAtPrice);
    } else if (editingProduct) {
      payload.compareAtPrice = null;
    }

    if (form.sku.trim()) {
      payload.sku = form.sku.trim();
    }

    setIsSubmitting(true);
    try {
      if (editingProduct) {
        await adminService.updateProduct(editingProduct._id, payload);
        setNotice({ type: 'success', text: `Product "${payload.name}" updated successfully.` });
      } else {
        await adminService.createProduct(payload);
        setNotice({ type: 'success', text: `Product "${payload.name}" created successfully.` });
      }
      setModalOpen(false);
      loadProducts();
    } catch (err) {
      setFormError(err?.message || 'Could not save product.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleArchiveToggle = async (prod) => {
    try {
      if (prod.isActive) {
        await adminService.archiveProduct(prod._id);
        setNotice({ type: 'success', text: `"${prod.name}" archived.` });
      } else {
        await adminService.restoreProduct(prod._id);
        setNotice({ type: 'success', text: `"${prod.name}" restored.` });
      }
      loadProducts();
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Action failed.' });
    }
  };

  const fallbackImg =
    'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=120&q=80';

  return (
    <div className="admin-panel-card">
      {notice.text && (
        <div style={{ marginBottom: '1rem' }}>
          <AlertNotice
            type={notice.type}
            message={notice.text}
            onClose={() => setNotice({ type: '', text: '' })}
          />
        </div>
      )}

      <div className="admin-toolbar-row">
        <div className="admin-toolbar-filters">
          <input
            type="search"
            className="admin-input-sm"
            placeholder="Search name, description, SKU..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            style={{ minWidth: '14rem' }}
          />
          <select
            className="admin-select-sm"
            value={categoryFilter}
            onChange={(e) => {
              setPage(1);
              setCategoryFilter(e.target.value);
            }}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          <select
            className="admin-select-sm"
            value={activeFilter}
            onChange={(e) => {
              setPage(1);
              setActiveFilter(e.target.value);
            }}
          >
            <option value="">All Statuses</option>
            <option value="true">Active Only</option>
            <option value="false">Archived Only</option>
          </select>
        </div>

        <button type="button" className="admin-btn-orange" onClick={openCreateModal}>
          + Add New Product
        </button>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
          Loading products...
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
          No products matched your filters.
        </div>
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img
                          src={(prod.images && prod.images[0]) || fallbackImg}
                          alt={prod.name}
                          className="admin-thumb-sm"
                        />
                        <div>
                          <div style={{ fontWeight: 700 }}>{prod.name}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                            {prod.sku ? `SKU: ${prod.sku}` : prod.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{prod.category?.name || 'Uncategorized'}</td>
                    <td>
                      <div style={{ fontWeight: 700 }}>GH₵ {formatPrice(prod.price)}</div>
                      {prod.compareAtPrice && (
                        <div style={{ fontSize: '0.75rem', color: '#94A3B8', textDecoration: 'line-through' }}>
                          GH₵ {formatPrice(prod.compareAtPrice)}
                        </div>
                      )}
                    </td>
                    <td>
                      <span
                        className={`admin-pill ${
                          prod.stock === 0
                            ? 'pill-red'
                            : prod.stock <= 10
                              ? 'pill-orange'
                              : 'pill-green'
                        }`}
                      >
                        {prod.stock} units
                      </span>
                    </td>
                    <td>
                      <span className={`admin-pill ${prod.isActive ? 'pill-green' : 'pill-gray'}`}>
                        {prod.isActive ? 'Active' : 'Archived'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="admin-btn-ghost"
                          onClick={() => openEditModal(prod)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={prod.isActive ? 'admin-btn-danger-sm' : 'admin-btn-ghost'}
                          onClick={() => handleArchiveToggle(prod)}
                        >
                          {prod.isActive ? 'Archive' : 'Restore'}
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

      {/* Create / Edit Product Modal */}
      {modalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <h3 className="admin-modal-title">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#475569' }}
                aria-label="Close modal"
              >
                <Icons.Close size="1.25rem" />
              </button>
            </div>

            {formError && (
              <div style={{ marginBottom: '0.875rem' }}>
                <AlertNotice type="error" message={formError} onClose={() => setFormError('')} />
              </div>
            )}

            <form onSubmit={handleFormSubmit}>
              <div className="admin-form-grid">
                <div className="account-form-field">
                  <label className="account-field-label">Product Name *</label>
                  <input
                    type="text"
                    className="account-text-input"
                    value={form.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        name: val,
                        slug: editingProduct ? prev.slug : slugify(val),
                      }));
                    }}
                    required
                  />
                </div>

                <div className="account-form-field">
                  <label className="account-field-label">Web URL Name *</label>
                  <input
                    type="text"
                    className="account-text-input"
                    value={form.slug}
                    onChange={(e) => setForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
                    required
                  />
                </div>

                <div className="account-form-field">
                  <label className="account-field-label">Category *</label>
                  <select
                    className="account-select-input"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="account-form-field">
                  <label className="account-field-label">SKU (Optional)</label>
                  <input
                    type="text"
                    className="account-text-input"
                    placeholder="e.g. ORA-PB-20K"
                    value={form.sku}
                    onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                  />
                </div>

                <div className="account-form-field">
                  <label className="account-field-label">Selling Price (GH₵) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="account-text-input"
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    required
                  />
                </div>

                <div className="account-form-field">
                  <label className="account-field-label">Compare-at Price (GH₵)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="account-text-input"
                    placeholder="Must be > selling price"
                    value={form.compareAtPrice}
                    onChange={(e) => setForm((p) => ({ ...p, compareAtPrice: e.target.value }))}
                  />
                </div>

                <div className="account-form-field">
                  <label className="account-field-label">Stock Quantity *</label>
                  <input
                    type="number"
                    min="0"
                    className="account-text-input"
                    value={form.stock}
                    onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                    required
                  />
                </div>

                <div className="account-form-field" style={{ justifyContent: 'flex-end' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={form.isPreOrder}
                      onChange={(e) => setForm((p) => ({ ...p, isPreOrder: e.target.checked }))}
                      style={{ accentColor: '#F57C00', width: '1rem', height: '1rem' }}
                    />
                    <span>Available for Pre-Order</span>
                  </label>
                </div>

                <div className="account-form-field admin-form-full">
                  <label className="account-field-label">Description *</label>
                  <textarea
                    rows={3}
                    className="account-text-input"
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    required
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div className="account-form-field admin-form-full">
                  <label className="account-field-label">
                    Product Images (Upload up to 6 photos)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageFilesChange}
                    disabled={isUploadingImages || form.images.length >= 6}
                    style={{ fontSize: '0.8125rem' }}
                  />
                  {isUploadingImages && (
                    <span style={{ fontSize: '0.75rem', color: '#F57C00', fontWeight: 700 }}>
                      Uploading product photos...
                    </span>
                  )}

                  {form.images.length > 0 && (
                    <div className="admin-image-preview-grid">
                      {form.images.map((url, idx) => (
                        <div key={idx} className="admin-image-preview-box">
                          <img src={url} alt={`Upload ${idx + 1}`} />
                          <button
                            type="button"
                            className="admin-image-remove-x"
                            onClick={() => handleRemoveImage(url)}
                            aria-label="Remove image"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.625rem', marginTop: '1.25rem' }}>
                <button
                  type="button"
                  className="admin-btn-ghost"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn-orange"
                  disabled={isSubmitting || isUploadingImages}
                >
                  {isSubmitting ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsSection;
