import React, { useState, useEffect, useCallback } from 'react';
import adminService from '../../services/adminService';
import { AlertNotice } from '../common/AlertNotice';

const CATEGORY_LABELS = {
  admin: 'Admin Activity',
  auth: 'Account Sign-Ins',
  security: 'Security Alerts',
  payment: 'Payments',
  system: 'System Alerts',
};

const ACTION_LABELS = {
  ADMIN_LOGIN: 'Admin Signed In',
  ADMIN_POST: 'Created Store Record',
  ADMIN_PATCH: 'Updated Store Record',
  ADMIN_PUT: 'Updated Store Record',
  ADMIN_DELETE: 'Removed Store Record',
  LOGIN_FAILED: 'Failed Sign-In Attempt',
  ACCOUNT_LOCKED: 'Account Temporarily Locked',
  LOGIN_BLOCKED_LOCKED_ACCOUNT: 'Blocked Locked Account Sign-In',
  LOGIN_BLOCKED_INACTIVE: 'Blocked Inactive Account Sign-In',
  PASSWORD_CHANGED: 'Password Changed',
  PASSWORD_RESET: 'Password Reset',
  ACCOUNT_DELETED: 'Account Permanently Deleted',
  PAYMENT_WEBHOOK_FAILED: 'Payment Failed',
  PAYMENT_WEBHOOK_MISMATCH: 'Payment Amount Mismatch',
  CSRF_ORIGIN_BLOCKED: 'Blocked Suspicious Cross-Site Request',
  CSRF_MISSING_ORIGIN: 'Blocked Request Missing Origin',
  SERVER_ERROR: 'Unexpected System Error',
};

const formatDetails = (log) => {
  const parts = [];
  if (log.path) {
    parts.push(`${log.method ? `${log.method} ` : ''}${log.path}`);
  }
  const meta = log.metadata || {};
  if (meta.failedAttempts) {
    parts.push(`Failed attempts: ${meta.failedAttempts}`);
  }
  if (meta.lockDurationMinutes) {
    parts.push(`Locked for ${meta.lockDurationMinutes} mins`);
  }
  if (meta.reason) {
    parts.push(String(meta.reason).replace(/_/g, ' '));
  }
  if (meta.reference) {
    parts.push(`Ref: ${meta.reference}`);
  }
  if (Array.isArray(meta.bodyKeys) && meta.bodyKeys.length > 0) {
    parts.push(`Fields: ${meta.bodyKeys.join(', ')}`);
  }
  if (meta.message && parts.length === 0) {
    parts.push(meta.message);
  }
  return parts.join(' • ') || '—';
};

export const AdminAuditLogsSection = () => {
  const [logs, setLogs] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await adminService.getAuditLogs({
        page,
        limit: 20,
        category: categoryFilter || undefined,
        status: statusFilter || undefined,
      });
      setLogs(res?.data?.logs || []);
      setPagination(res?.data?.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to load activity logs right now.');
    } finally {
      setIsLoading(false);
    }
  }, [page, categoryFilter, statusFilter]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const currentPage = pagination.page || 1;
  const totalPages = Math.max(1, pagination.totalPages || 1);

  return (
    <div className="admin-panel-card">
      {errorMsg && (
        <div style={{ marginBottom: '1rem' }}>
          <AlertNotice type="error" message={errorMsg} onClose={() => setErrorMsg('')} />
        </div>
      )}

      <div className="admin-toolbar-row">
        <div className="admin-toolbar-filters">
          <select
            className="admin-select-sm"
            value={categoryFilter}
            onChange={(e) => {
              setPage(1);
              setCategoryFilter(e.target.value);
            }}
            aria-label="Filter by log category"
          >
            <option value="">All Categories</option>
            <option value="admin">Admin Activity</option>
            <option value="auth">Account Sign-Ins</option>
            <option value="security">Security Alerts</option>
            <option value="payment">Payments</option>
            <option value="system">System Alerts</option>
          </select>

          <select
            className="admin-select-sm"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            aria-label="Filter by event status"
          >
            <option value="">All Outcomes</option>
            <option value="success">Success</option>
            <option value="warning">Warning</option>
            <option value="failure">Blocked / Failed</option>
          </select>
        </div>

        <button
          type="button"
          className="admin-btn-ghost"
          onClick={loadLogs}
          disabled={isLoading}
        >
          {isLoading ? 'Refreshing...' : 'Refresh Logs'}
        </button>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
          Loading security and activity logs...
        </div>
      ) : logs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
          No activity logs match the selected filters yet.
        </div>
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Category</th>
                  <th>Event</th>
                  <th>Outcome</th>
                  <th>Account</th>
                  <th>IP Address</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => {
                  const statusClass =
                    log.status === 'success'
                      ? 'pill-green'
                      : log.status === 'warning'
                        ? 'pill-orange'
                        : 'pill-red';

                  return (
                    <tr key={log._id}>
                      <td style={{ whiteSpace: 'nowrap', fontSize: '0.75rem', color: '#475569' }}>
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td>
                        <span className="admin-pill pill-gray">
                          {CATEGORY_LABELS[log.category] || log.category}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, color: '#0B1B33' }}>
                        {ACTION_LABELS[log.action] || log.action}
                      </td>
                      <td>
                        <span className={`admin-pill ${statusClass}`}>
                          {log.status === 'failure' ? 'Blocked / Failed' : log.status}
                        </span>
                      </td>
                      <td>
                        {log.actor ? (
                          <div>
                            <div style={{ fontWeight: 600 }}>
                              {log.actor.firstName} {log.actor.lastName}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                              {log.actor.email}
                            </div>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>
                            {log.actorEmail || 'Visitor'}
                          </span>
                        )}
                      </td>
                      <td style={{ fontSize: '0.75rem', color: '#475569' }}>
                        {log.ipAddress || 'Unknown'}
                      </td>
                      <td style={{ fontSize: '0.75rem', color: '#475569', maxWidth: '22rem' }}>
                        {formatDetails(log)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="admin-pagination-row">
            <span>
              Page {currentPage} of {totalPages} ({pagination.total} total)
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="admin-btn-ghost"
                disabled={currentPage <= 1}
                onClick={() => setPage((pg) => Math.max(1, pg - 1))}
              >
                Previous
              </button>
              <button
                type="button"
                className="admin-btn-ghost"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((pg) => pg + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminAuditLogsSection;
