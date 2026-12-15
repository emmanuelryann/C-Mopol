import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import authService from '../../services/authService';
import { AlertNotice } from '../common/AlertNotice';
import { InputField } from '../common/InputField';
import { Button } from '../common/Button';

export const AdminAccountSection = () => {
  const { user, setUser, logout } = useAuth();
  const { showToast } = useToast();
  const isSuperAdmin = user?.role === 'super_admin';

  // Profile State (editable only by super_admin)
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState({ type: '', text: '' });

  // Change Password State (available to both admin and super_admin)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    setProfileNotice({ type: '', text: '' });

    if (!profileForm.firstName.trim() || !profileForm.lastName.trim() || !profileForm.email.trim()) {
      setProfileNotice({ type: 'error', text: 'First name, last name, and email are required.' });
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await authService.updateProfile({
        firstName: profileForm.firstName.trim(),
        lastName: profileForm.lastName.trim(),
        email: profileForm.email.trim().toLowerCase(),
        phone: profileForm.phone.trim(),
      });
      if (res?.user && setUser) {
        setUser(res.user);
      }
      const msg = res?.message || 'Super admin profile updated.';
      setProfileNotice({ type: 'success', text: msg });
      showToast(msg, 'success');
    } catch (err) {
      setProfileNotice({ type: 'error', text: err?.message || 'Could not update profile.' });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordNotice({ type: '', text: '' });

    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      setPasswordNotice({ type: 'error', text: 'All password fields are required.' });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordNotice({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });
      showToast(res?.message || 'Password changed. Please sign in again.', 'success');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      await logout();
    } catch (err) {
      setPasswordNotice({ type: 'error', text: err?.message || 'Failed to update password.' });
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Profile Info Card */}
      <section className="admin-panel-card">
        <div className="admin-toolbar-row" style={{ marginBottom: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.0625rem', fontWeight: 800, color: '#0B1B33', margin: 0 }}>
              Administrator Profile
            </h2>
            <p style={{ fontSize: '0.8125rem', color: '#64748B', margin: '0.25rem 0 0 0' }}>
              {isSuperAdmin
                ? 'As a Super Admin, you can update your own profile information here.'
                : 'Regular admins cannot edit their own profile information. Contact a super admin for changes.'}
            </p>
          </div>
          <span className="admin-role-chip">
            {isSuperAdmin ? 'SUPER ADMIN' : 'ADMIN'}
          </span>
        </div>

        {profileNotice.text && (
          <div style={{ marginBottom: '1rem' }}>
            <AlertNotice
              type={profileNotice.type}
              message={profileNotice.text}
              onClose={() => setProfileNotice({ type: '', text: '' })}
            />
          </div>
        )}

        <form onSubmit={handleProfileSave}>
          <div className="admin-form-grid">
            <div className="account-form-field">
              <label className="account-field-label">First Name</label>
              <input
                type="text"
                className="account-text-input"
                value={profileForm.firstName}
                onChange={(e) => setProfileForm((p) => ({ ...p, firstName: e.target.value }))}
                disabled={!isSuperAdmin}
                required
              />
            </div>

            <div className="account-form-field">
              <label className="account-field-label">Last Name</label>
              <input
                type="text"
                className="account-text-input"
                value={profileForm.lastName}
                onChange={(e) => setProfileForm((p) => ({ ...p, lastName: e.target.value }))}
                disabled={!isSuperAdmin}
                required
              />
            </div>

            <div className="account-form-field">
              <label className="account-field-label">Email Address</label>
              <input
                type="email"
                className="account-text-input"
                value={profileForm.email}
                onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                disabled={!isSuperAdmin}
                required
              />
            </div>

            <div className="account-form-field">
              <label className="account-field-label">Phone Number</label>
              <input
                type="tel"
                className="account-text-input"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                disabled={!isSuperAdmin}
              />
            </div>
          </div>

          {isSuperAdmin && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button type="submit" className="admin-btn-orange" disabled={isSavingProfile}>
                {isSavingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          )}
        </form>
      </section>

      {/* Change Password Card */}
      <section className="admin-panel-card">
        <h2 style={{ fontSize: '1.0625rem', fontWeight: 800, color: '#0B1B33', margin: '0 0 0.25rem 0' }}>
          Change Password
        </h2>
        <p style={{ fontSize: '0.8125rem', color: '#64748B', margin: '0 0 1.25rem 0' }}>
          Update your administrator password. Changing your password signs you out across all devices.
        </p>

        {passwordNotice.text && (
          <div style={{ marginBottom: '1rem' }}>
            <AlertNotice
              type={passwordNotice.type}
              message={passwordNotice.text}
              onClose={() => setPasswordNotice({ type: '', text: '' })}
            />
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="security-form" style={{ maxWidth: '30rem' }}>
          <InputField
            id="adminCurrentPassword"
            name="currentPassword"
            type="password"
            label="Current Password"
            placeholder="Enter current password"
            value={passwordForm.currentPassword}
            onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
            required
          />

          <InputField
            id="adminNewPassword"
            name="newPassword"
            type="password"
            label="New Password"
            placeholder="Min 8 chars, uppercase, number & symbol"
            value={passwordForm.newPassword}
            onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
            required
            helperText="Must contain at least 8 characters, an uppercase letter, a number, and a symbol"
          />

          <InputField
            id="adminConfirmPassword"
            name="confirmPassword"
            type="password"
            label="Confirm New Password"
            placeholder="Repeat new password"
            value={passwordForm.confirmPassword}
            onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
            required
          />

          <Button type="submit" variant="primary" isLoading={isChangingPassword}>
            Update Password
          </Button>
        </form>
      </section>
    </div>
  );
};

export default AdminAccountSection;
