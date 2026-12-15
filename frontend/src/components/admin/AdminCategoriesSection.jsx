import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import { AlertNotice } from '../common/AlertNotice';
import { Icons } from '../home/HomeSVGs';

const slugify = (str) =>
  String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const AdminCategoriesSection = ({ isSuperAdmin = false }) => {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [activeFilter, setActiveFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    parent: '',
    isActive: true,
  });

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getCategories({ active: activeFilter || undefined });
      setCategories(res?.data?.categories || []);
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Failed to load categories.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, [activeFilter]);

  const openCreateModal = () => {
    setEditingCat(null);
    setFormError('');
    setForm({ name: '', slug: '', description: '', parent: '', isActive: true });
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCat(cat);
    setFormError('');
    setForm({
      name: cat.name || '',
      slug: cat.slug || '',
      description: cat.description || '',
      parent: cat.parent?._id || cat.parent || '',
      isActive: Boolean(cat.isActive),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.slug.trim()) {
      setFormError('Category name and web URL name are required.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim().toLowerCase(),
      description: form.description.trim(),
      parent: form.parent || null,
      isActive: Boolean(form.isActive),
    };

    setIsSubmitting(true);
    try {
      if (editingCat) {
        await adminService.updateCategory(editingCat._id, payload);
        setNotice({ type: 'success', text: `Category "${payload.name}" updated.` });
      } else {
        await adminService.createCategory(payload);
        setNotice({ type: 'success', text: `Category "${payload.name}" created.` });
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      setFormError(err?.message || 'Could not save category.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (cat) => {
    try {
      if (cat.isActive) {
        await adminService.updateCategory(cat._id, { isActive: false });
        setNotice({ type: 'success', text: `"${cat.name}" deactivated.` });
      } else {
        await adminService.restoreCategory(cat._id);
        setNotice({ type: 'success', text: `"${cat.name}" restored.` });
      }
      loadCategories();
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Failed to update category status.' });
    }
  };

  const handleDelete = async (cat) => {
    try {
      await adminService.deleteCategory(cat._id);
      setNotice({ type: 'success', text: `Category "${cat.name}" permanently deleted.` });
      loadCategories();
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Cannot delete category.' });
    }
  };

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
          <select
            className="admin-select-sm"
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="true">Active Only</option>
            <option value="false">Inactive Only</option>
          </select>
        </div>

        <div className="admin-toolbar-action-wrap">
          <button type="button" className="admin-btn-orange" onClick={openCreateModal}>
            Add Category
          </button>
        </div>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
          Loading categories...
        </div>
      ) : categories.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
          No categories found.
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Web Link</th>
                <th>Parent</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat._id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{cat.name}</div>
                    {cat.description && (
                      <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{cat.description}</div>
                    )}
                  </td>
                  <td>{cat.slug}</td>
                  <td>{cat.parent?.name || 'Root'}</td>
                  <td>
                    <span className={`admin-pill ${cat.isActive ? 'pill-green' : 'pill-gray'}`}>
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <button type="button" className="admin-btn-ghost" onClick={() => openEditModal(cat)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn-ghost"
                        onClick={() => handleToggleActive(cat)}
                      >
                        {cat.isActive ? 'Deactivate' : 'Restore'}
                      </button>
                      {isSuperAdmin && (
                        <button
                          type="button"
                          className="admin-btn-danger-sm"
                          onClick={() => handleDelete(cat)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <h3 className="admin-modal-title">
                {editingCat ? 'Edit Category' : 'Add Category'}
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

            <form onSubmit={handleSubmit}>
              <div className="admin-form-grid">
                <div className="account-form-field">
                  <label className="account-field-label">Category Name *</label>
                  <input
                    type="text"
                    className="account-text-input"
                    value={form.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        name: val,
                        slug: editingCat ? prev.slug : slugify(val),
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
                  <label className="account-field-label">Parent Category</label>
                  <select
                    className="account-select-input"
                    value={form.parent}
                    onChange={(e) => setForm((p) => ({ ...p, parent: e.target.value }))}
                  >
                    <option value="">None (Root Category)</option>
                    {categories
                      .filter((c) => !editingCat || c._id !== editingCat._id)
                      .map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="account-form-field" style={{ justifyContent: 'flex-end' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                      style={{ accentColor: '#F57C00', width: '1rem', height: '1rem' }}
                    />
                    <span>Active in Storefront</span>
                  </label>
                </div>

                <div className="account-form-field admin-form-full">
                  <label className="account-field-label">Description</label>
                  <textarea
                    rows={3}
                    className="account-text-input"
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.625rem', marginTop: '1.25rem' }}>
                <button type="button" className="admin-btn-ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-orange" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : editingCat ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategoriesSection;
