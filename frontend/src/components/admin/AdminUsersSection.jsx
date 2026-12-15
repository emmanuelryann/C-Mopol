import React, { useState, useEffect, useCallback } from 'react';
import adminService from '../../services/adminService';
import { formatPrice } from '../../utils/formatPrice';
import { AlertNotice } from '../common/AlertNotice';
import { Icons } from '../home/HomeSVGs';
import { useToast } from '../../context/ToastContext';

export const AdminUsersSection = ({ currentAdminId, currentAdminRole }) => {
  const { showToast } = useToast();
  const isSuperAdmin = currentAdminRole === 'super_admin';

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState({ type: '', text: '' });

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  // User Detail / Sessions Modal
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetail, setUserDetail] = useState(null);
  const [userAddresses, setUserAddresses] = useState([]);
  const [userOrderStats, setUserOrderStats] = useState(null);
  const [isStatsLoading, setIsStatsLoading] = useState(false);
  const [userSessions, setUserSessions] = useState([]);
  const [editProfile, setEditProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [editRole, setEditRole] = useState('customer');
  const [editStatus, setEditStatus] = useState('active');
  const [isModalBusy, setIsModalBusy] = useState(false);
  const [confirmDeleteUser, setConfirmDeleteUser] = useState(false);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getUsers({
        page,
        limit: 15,
        search: search.trim() || undefined,
        role: roleFilter || undefined,
        status: statusFilter || undefined,
      });
      setUsers(res?.data?.users || []);
      setPagination(res?.data?.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Failed to load users.' });
    } finally {
      setIsLoading(false);
    }
  }, [page, search, roleFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const openUserInspector = async (u) => {
    setSelectedUser(u);
    setUserDetail(u);
    setUserAddresses([]);
    setEditProfile({
      firstName: u.firstName || '',
      lastName: u.lastName || '',
      email: u.email || '',
      phone: u.phone || '',
    });
    setEditRole(u.role || 'customer');
    setEditStatus(u.status === 'suspended' ? 'suspended' : 'active');
    setConfirmDeleteUser(false);
    setUserOrderStats(null);
    setUserSessions([]);
    setIsStatsLoading(true);
    try {
      const [detailRes, sessRes] = await Promise.all([
        adminService.getUser(u._id),
        adminService.getUserSessions(u._id),
      ]);
      if (detailRes?.data?.user) {
        const fetched = detailRes.data.user;
        setUserDetail(fetched);
        setEditProfile({
          firstName: fetched.firstName || '',
          lastName: fetched.lastName || '',
          email: fetched.email || '',
          phone: fetched.phone || '',
        });
      }
      setUserAddresses(detailRes?.data?.addresses || []);
      setUserOrderStats(detailRes?.data?.orderStats || { totalOrders: 0, totalSpent: 0 });
      setUserSessions(sessRes?.data?.sessions || []);
    } catch {
      setUserOrderStats({ totalOrders: 0, totalSpent: 0 });
    } finally {
      setIsStatsLoading(false);
    }
  };

  const handleSaveUserUpdate = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;

    const isSelf = String(selectedUser._id) === String(currentAdminId);
    const canEditProfile = isSuperAdmin || (!isSelf && selectedUser.role === 'customer');
    const canEditRoleStatus = !isSelf && (isSuperAdmin || selectedUser.role === 'customer');

    const payload = {};
    if (canEditProfile) {
      if (!editProfile.firstName.trim() || !editProfile.lastName.trim() || !editProfile.email.trim()) {
        setNotice({ type: 'error', text: 'First name, last name, and email are required.' });
        return;
      }
      payload.firstName = editProfile.firstName.trim();
      payload.lastName = editProfile.lastName.trim();
      payload.email = editProfile.email.trim().toLowerCase();
      payload.phone = editProfile.phone.trim();
    }

    if (canEditRoleStatus) {
      payload.role = editRole;
      payload.status = editStatus;
    }

    if (Object.keys(payload).length === 0) return;

    setIsModalBusy(true);
    try {
      await adminService.updateUser(selectedUser._id, payload);
      const msg = `User ${payload.email || selectedUser.email} updated.`;
      setNotice({ type: 'success', text: msg });
      showToast(msg, 'success');
      setSelectedUser(null);
      loadUsers();
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Could not update user.' });
    } finally {
      setIsModalBusy(false);
    }
  };

  const handleRevokeAllSessions = async () => {
    if (!selectedUser) return;
    setIsModalBusy(true);
    try {
      const res = await adminService.revokeUserSessions(selectedUser._id);
      const msg = res?.message || 'All sessions revoked.';
      setNotice({ type: 'success', text: msg });
      showToast(msg, 'success');
      setUserSessions([]);
      setSelectedUser(null);
      loadUsers();
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Could not revoke sessions.' });
    } finally {
      setIsModalBusy(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    setIsModalBusy(true);
    try {
      const res = await adminService.deleteUser(selectedUser._id);
      const msg = res?.message || `User ${selectedUser.email} deleted.`;
      setNotice({ type: 'success', text: msg });
      showToast(msg, 'success');
      setSelectedUser(null);
      setConfirmDeleteUser(false);
      loadUsers();
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Could not delete user.' });
    } finally {
      setIsModalBusy(false);
    }
  };

  const isSelf = selectedUser && String(selectedUser._id) === String(currentAdminId);
  const canEditProfile =
    selectedUser && (isSuperAdmin || (!isSelf && selectedUser.role === 'customer'));
  const canEditRoleStatus =
    selectedUser && !isSelf && (isSuperAdmin || selectedUser.role === 'customer');
  const canDelete =
    selectedUser && !isSelf && (isSuperAdmin || selectedUser.role === 'customer');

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
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            style={{ minWidth: '14rem' }}
          />
          <select
            className="admin-select-sm"
            value={roleFilter}
            onChange={(e) => {
              setPage(1);
              setRoleFilter(e.target.value);
            }}
          >
            <option value="">All Roles</option>
            <option value="customer">Customer</option>
            <option value="admin">Admin</option>
            {isSuperAdmin && <option value="super_admin">Super Admin</option>}
          </select>
          <select
            className="admin-select-sm"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
          Loading users...
        </div>
      ) : users.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
          No users matched your filters.
        </div>
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Email Verified</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{u.firstName} {u.lastName}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{u.email}</div>
                    </td>
                    <td>
                      <span className={`admin-pill ${u.role === 'customer' ? 'pill-gray' : 'pill-blue'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span className={`admin-pill ${u.status === 'active' ? 'pill-green' : 'pill-orange'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td>{u.isEmailVerified ? 'Verified' : 'Unverified'}</td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn-navy"
                        onClick={() => openUserInspector(u)}
                        style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}
                      >
                        Inspect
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

      {selectedUser && (
        <div className="admin-modal-backdrop" onClick={() => setSelectedUser(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <div>
                <h3 className="admin-modal-title">{selectedUser.firstName} {selectedUser.lastName}</h3>
                <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{selectedUser.email}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#475569' }}
                aria-label="Close modal"
              >
                <Icons.Close size="1.25rem" />
              </button>
            </div>

            {/* Order Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ backgroundColor: '#F8FAFC', borderRadius: '0.5rem', padding: '0.75rem' }}>
                <div style={{ fontSize: '0.6875rem', color: '#64748B', fontWeight: 700 }}>TOTAL ORDERS</div>
                {isStatsLoading || !userOrderStats ? (
                  <div className="admin-stat-skeleton" aria-label="Loading total orders" />
                ) : (
                  <div style={{ fontSize: '1.125rem', fontWeight: 800 }}>{userOrderStats.totalOrders}</div>
                )}
              </div>
              <div style={{ backgroundColor: '#F8FAFC', borderRadius: '0.5rem', padding: '0.75rem' }}>
                <div style={{ fontSize: '0.6875rem', color: '#64748B', fontWeight: 700 }}>TOTAL SPENT</div>
                {isStatsLoading || !userOrderStats ? (
                  <div className="admin-stat-skeleton" aria-label="Loading total spent" />
                ) : (
                  <div style={{ fontSize: '1.125rem', fontWeight: 800 }}>GH₵ {formatPrice(userOrderStats.totalSpent)}</div>
                )}
              </div>
            </div>

            {/* Metadata Summary */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '0.5rem 1rem',
                backgroundColor: '#F8FAFC',
                borderRadius: '0.5rem',
                padding: '0.75rem',
                marginBottom: '1rem',
                fontSize: '0.75rem',
              }}
            >
              <div>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Email Status: </span>
                <strong style={{ color: userDetail?.isEmailVerified ? '#047857' : '#C2410C' }}>
                  {userDetail?.isEmailVerified ? 'Verified' : 'Unverified'}
                </strong>
              </div>
              <div>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Language: </span>
                <strong style={{ color: '#0B1B33' }}>{userDetail?.preferences?.language || 'en-GH'}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Joined: </span>
                <strong style={{ color: '#0B1B33' }}>
                  {userDetail?.createdAt ? new Date(userDetail.createdAt).toLocaleString() : '—'}
                </strong>
              </div>
              <div>
                <span style={{ color: '#64748B', fontWeight: 600 }}>Last Login: </span>
                <strong style={{ color: '#0B1B33' }}>
                  {userDetail?.lastLogin ? new Date(userDetail.lastLogin).toLocaleString() : 'Never'}
                </strong>
              </div>
            </div>

            {/* Full Personal Info + Role & Status Form */}
            <form onSubmit={handleSaveUserUpdate}>
              <div className="admin-form-grid" style={{ marginBottom: '1rem' }}>
                <div className="account-form-field">
                  <label className="account-field-label">First Name</label>
                  <input
                    type="text"
                    className="account-text-input"
                    value={editProfile.firstName}
                    onChange={(e) => setEditProfile((p) => ({ ...p, firstName: e.target.value }))}
                    disabled={!canEditProfile}
                    required
                  />
                </div>

                <div className="account-form-field">
                  <label className="account-field-label">Last Name</label>
                  <input
                    type="text"
                    className="account-text-input"
                    value={editProfile.lastName}
                    onChange={(e) => setEditProfile((p) => ({ ...p, lastName: e.target.value }))}
                    disabled={!canEditProfile}
                    required
                  />
                </div>

                <div className="account-form-field">
                  <label className="account-field-label">Email Address</label>
                  <input
                    type="email"
                    className="account-text-input"
                    value={editProfile.email}
                    onChange={(e) => setEditProfile((p) => ({ ...p, email: e.target.value }))}
                    disabled={!canEditProfile}
                    required
                  />
                </div>

                <div className="account-form-field">
                  <label className="account-field-label">Phone Number</label>
                  <input
                    type="tel"
                    className="account-text-input"
                    placeholder="None provided"
                    value={editProfile.phone}
                    onChange={(e) => setEditProfile((p) => ({ ...p, phone: e.target.value }))}
                    disabled={!canEditProfile}
                  />
                </div>

                {canEditRoleStatus && (
                  <>
                    <div className="account-form-field">
                      <label className="account-field-label">Role</label>
                      <select
                        className="account-select-input"
                        value={editRole}
                        onChange={(e) => setEditRole(e.target.value)}
                      >
                        <option value="customer">Customer</option>
                        {isSuperAdmin && <option value="admin">Admin</option>}
                        {isSuperAdmin && <option value="super_admin">Super Admin</option>}
                      </select>
                    </div>

                    <div className="account-form-field">
                      <label className="account-field-label">Account Status</label>
                      <select
                        className="account-select-input"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                      >
                        <option value="active">Active</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </div>
                  </>
                )}

                {!canEditProfile && (
                  <div className="admin-form-full" style={{ fontSize: '0.8125rem', color: '#64748B', padding: '0.75rem', backgroundColor: '#F8FAFC', borderRadius: '0.5rem' }}>
                    {isSelf
                      ? 'Regular admins cannot edit their own account details.'
                      : 'Only super admins can edit another administrator’s account.'}
                  </div>
                )}

                {(canEditProfile || canDelete) && (
                  <div className="admin-form-full" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {canDelete ? (
                      confirmDeleteUser ? (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                          <button
                            type="button"
                            className="admin-btn-danger-sm"
                            disabled={isModalBusy}
                            onClick={handleDeleteUser}
                          >
                            Confirm Permanent Delete
                          </button>
                          <button
                            type="button"
                            className="admin-btn-ghost"
                            disabled={isModalBusy}
                            onClick={() => setConfirmDeleteUser(false)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="admin-btn-danger-sm"
                          disabled={isModalBusy}
                          onClick={() => setConfirmDeleteUser(true)}
                        >
                          Delete User
                        </button>
                      )
                    ) : <span />}

                    {canEditProfile && (
                      <button
                        type="submit"
                        className="admin-btn-orange"
                        disabled={isModalBusy}
                      >
                        {isModalBusy ? 'Saving...' : 'Save Changes'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </form>

            {/* Saved Delivery Addresses */}
            <div style={{ borderTop: '0.0625rem solid #E2E8F0', paddingTop: '1rem', marginBottom: '1rem' }}>
              <strong style={{ fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                Saved Addresses ({userAddresses.length})
              </strong>
              {userAddresses.length === 0 ? (
                <div style={{ fontSize: '0.8125rem', color: '#64748B' }}>No saved delivery addresses.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {userAddresses.map((addr) => (
                    <div
                      key={addr._id}
                      style={{
                        padding: '0.625rem 0.75rem',
                        border: '0.0625rem solid #E2E8F0',
                        borderRadius: '0.375rem',
                        fontSize: '0.75rem',
                      }}
                    >
                      <div style={{ fontWeight: 700, color: '#0B1B33' }}>
                        {addr.fullName} {addr.isDefault ? '(Default)' : ''} • {addr.label?.toUpperCase()}
                      </div>
                      <div style={{ color: '#475569' }}>
                        {addr.addressLine1}, {addr.city}, {addr.state} ({addr.phone})
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Sessions */}
            <div style={{ borderTop: '0.0625rem solid #E2E8F0', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '0.875rem' }}>Active Sessions ({userSessions.length})</strong>
                {userSessions.length > 0 && canEditRoleStatus && (
                  <button
                    type="button"
                    className="admin-btn-danger-sm"
                    disabled={isModalBusy}
                    onClick={handleRevokeAllSessions}
                  >
                    Force Logout All Devices
                  </button>
                )}
              </div>

              {userSessions.length === 0 ? (
                <div style={{ fontSize: '0.8125rem', color: '#64748B' }}>No active device sessions.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {userSessions.map((s) => (
                    <div
                      key={s._id}
                      style={{
                        padding: '0.625rem 0.75rem',
                        border: '0.0625rem solid #E2E8F0',
                        borderRadius: '0.375rem',
                        fontSize: '0.75rem',
                      }}
                    >
                      <div style={{ fontWeight: 700, color: '#0B1B33' }}>{s.userAgent || 'Browser Session'}</div>
                      <div style={{ color: '#64748B' }}>
                        IP: {s.ipAddress} • Last active: {new Date(s.lastActiveAt).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersSection;
