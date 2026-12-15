import React, { useState, useEffect } from 'react';
import { Link, navigate } from '@reach/router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import authService from '../../services/authService';
import addressService from '../../services/addressService';
import { AccountLayout } from '../account/AccountLayout';
import { InputField } from '../common/InputField';
import { Button } from '../common/Button';
import { AlertNotice } from '../common/AlertNotice';
import { Icons } from '../home/HomeSVGs';
import { ShieldCheckIcon, MonitorIcon, UserIcon, MailIcon } from '../common/Icons';

export const ProfilePage = () => {
  const { user, setUser, isAuthenticated, logout, openAuthModal, markEmailVerified } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  // ── 1. Editable Profile Info State (Connected to PATCH /api/v1/auth/profile) ──
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isPasswordExpanded, setIsPasswordExpanded] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [justChangedEmail, setJustChangedEmail] = useState(false);
  const [emailVerifyCooldown, setEmailVerifyCooldown] = useState(0);
  const [isResendingVerify, setIsResendingVerify] = useState(false);
  const [isProfileVerifyModalOpen, setIsProfileVerifyModalOpen] = useState(false);
  const [profileOtpCode, setProfileOtpCode] = useState('');
  const [isVerifyingProfileEmail, setIsVerifyingProfileEmail] = useState(false);
  const [profileVerifyError, setProfileVerifyError] = useState('');
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [profileNotice, setProfileNotice] = useState({ type: '', text: '' });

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

  useEffect(() => {
    if (emailVerifyCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setEmailVerifyCooldown((prev) => {
        if (prev <= 1) {
          setProfileNotice((notice) =>
            notice.type === 'error' && notice.text?.toLowerCase().includes('countdown')
              ? { type: '', text: '' }
              : notice,
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [emailVerifyCooldown]);

  const formatCooldown = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  const handleResendEmailVerification = async () => {
    if (!user?.email || emailVerifyCooldown > 0 || isResendingVerify) return;
    setIsResendingVerify(true);
    setProfileNotice({ type: '', text: '' });
    try {
      const res = await authService.resendVerification(user.email);
      setJustChangedEmail(true);
      setEmailVerifyCooldown(120);
      setProfileOtpCode('');
      setProfileVerifyError('');
      setIsProfileVerifyModalOpen(true);
      const msg = res?.message || 'Verification email sent. Please check your inbox.';
      setProfileNotice({ type: 'success', text: msg });
    } catch (err) {
      if (err?.data?.remainingSeconds) {
        setJustChangedEmail(true);
        setEmailVerifyCooldown(err.data.remainingSeconds);
      }
      setProfileNotice({
        type: 'error',
        text: err?.message || 'Could not send verification email.',
      });
    } finally {
      setIsResendingVerify(false);
    }
  };

  const handleProfileVerifySubmit = async (e) => {
    e.preventDefault();
    const cleaned = profileOtpCode.trim().toUpperCase();
    if (cleaned.length < 6) {
      setProfileVerifyError('Please enter the 6-character verification code.');
      return;
    }

    setIsVerifyingProfileEmail(true);
    setProfileVerifyError('');
    try {
      await authService.verifyEmail({
        email: user?.email,
        code: cleaned,
      });
      if (markEmailVerified) markEmailVerified();
      setIsProfileVerifyModalOpen(false);
      setProfileOtpCode('');
      setJustChangedEmail(false);
      setEmailVerifyCooldown(0);
      setProfileNotice({
        type: 'success',
        text: 'Your new email address has been verified.',
      });
    } catch (err) {
      setProfileVerifyError(err?.message || 'Invalid or expired verification code.');
    } finally {
      setIsVerifyingProfileEmail(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.firstName.trim() || !profileForm.lastName.trim()) {
      setProfileNotice({ type: 'error', text: 'First name and last name cannot be empty.' });
      return;
    }
    if (!profileForm.email.trim() || !/\S+@\S+\.\S+/.test(profileForm.email.trim())) {
      setProfileNotice({ type: 'error', text: 'Please enter a valid email address.' });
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

      setIsEditingProfile(false);
      if (res?.verificationSent) {
        setJustChangedEmail(true);
        setEmailVerifyCooldown(120);
        setProfileOtpCode('');
        setProfileVerifyError('');
        setIsProfileVerifyModalOpen(true);
      }
      const msg = res?.message || 'Profile information updated successfully.';
      setProfileNotice({
        type: 'success',
        text: msg,
      });
      showToast(msg, 'success');
    } catch (err) {
      setProfileNotice({
        type: 'error',
        text: err?.message || 'Could not update profile information.',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  // ── 2. Saved Addresses (Connected to /api/v1/addresses) ──────────────────────
  const [addresses, setAddresses] = useState([]);
  const [isAddressesLoading, setIsAddressesLoading] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);

  const loadAddresses = async () => {
    if (!isAuthenticated) {
      setAddresses([]);
      return;
    }
    setIsAddressesLoading(true);
    try {
      const res = await addressService.getAddresses();
      setAddresses(res?.data?.addresses || []);
    } catch {
      setAddresses([]);
    } finally {
      setIsAddressesLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, [isAuthenticated]);

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addressNotice, setAddressNotice] = useState({ type: '', text: '' });
  const [newAddress, setNewAddress] = useState({
    label: 'home',
    fullName: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: 'Greater Accra',
    postalCode: '00233',
    isDefault: true,
  });

  useEffect(() => {
    if (user) {
      setNewAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  const handleAddAddressSubmit = async (e) => {
    e.preventDefault();
    if (!newAddress.fullName.trim() || !newAddress.phone.trim() || !newAddress.addressLine1.trim() || !newAddress.city.trim()) {
      setAddressNotice({ type: 'error', text: 'Please fill in full name, phone, street/area, and city.' });
      return;
    }

    setIsSavingAddress(true);
    try {
      await addressService.createAddress({
        label: newAddress.label,
        fullName: newAddress.fullName.trim(),
        phone: newAddress.phone.trim(),
        addressLine1: newAddress.addressLine1.trim(),
        city: newAddress.city.trim(),
        state: newAddress.state.trim() || 'Greater Accra',
        postalCode: newAddress.postalCode.trim() || '00233',
        country: 'Ghana',
        isDefault: addresses.length === 0 || Boolean(newAddress.isDefault),
      });

      await loadAddresses();
      setNewAddress((prev) => ({ ...prev, addressLine1: '', city: '', isDefault: false }));
      setShowAddAddress(false);
      setAddressNotice({ type: 'success', text: 'Delivery address added successfully.' });
    } catch (err) {
      setAddressNotice({ type: 'error', text: err?.message || 'Failed to add address.' });
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleSetDefaultAddress = async (targetId) => {
    try {
      await addressService.updateAddress(targetId, { isDefault: true });
      await loadAddresses();
      setAddressNotice({ type: 'success', text: 'Default delivery address updated.' });
    } catch (err) {
      setAddressNotice({ type: 'error', text: err?.message || 'Could not update default address.' });
    }
  };

  const handleDeleteAddress = async (targetId) => {
    try {
      await addressService.deleteAddress(targetId);
      await loadAddresses();
      setAddressNotice({ type: 'success', text: 'Delivery address removed.' });
    } catch (err) {
      setAddressNotice({ type: 'error', text: err?.message || 'Could not remove address.' });
    }
  };

  // ── 3. Security & Active Sessions (Moved here from SecurityPage) ──────
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordStatus, setPasswordStatus] = useState({ type: '', text: '' });
  const [sessionStatus, setSessionStatus] = useState({ type: '', text: '' });

  const {
    data: sessionsData,
    isLoading: isSessionsLoading,
    error: sessionsError,
  } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => authService.getSessions(),
    enabled: isAuthenticated,
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data) => authService.changePassword(data),
    onSuccess: async () => {
      await logout();
      navigate('/', { replace: true });
      openAuthModal(
        'login',
        'Password changed successfully! You have been logged out. Please sign in with your new password.',
      );
    },
    onError: (err) => {
      setPasswordStatus({
        type: 'error',
        text: err?.message || 'Failed to change password.',
      });
    },
  });

  const revokeSessionMutation = useMutation({
    mutationFn: (sessionId) => authService.revokeSession(sessionId),
    onSuccess: (res) => {
      setSessionStatus({
        type: 'success',
        text: res?.message || 'Session revoked successfully.',
      });
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
    onError: (err) => {
      setSessionStatus({
        type: 'error',
        text: err?.message || 'Failed to revoke session.',
      });
    },
  });

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (!passwordData.currentPassword) {
      setPasswordStatus({ type: 'error', text: 'Current password is required.' });
      return;
    }
    if (passwordData.newPassword.length < 8) {
      setPasswordStatus({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }
    if (!/[A-Z]/.test(passwordData.newPassword)) {
      setPasswordStatus({ type: 'error', text: 'New password must contain at least one uppercase letter (A-Z).' });
      return;
    }
    if (!/[0-9]/.test(passwordData.newPassword)) {
      setPasswordStatus({ type: 'error', text: 'New password must contain at least one number (0-9).' });
      return;
    }
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(passwordData.newPassword)) {
      setPasswordStatus({ type: 'error', text: 'New password must contain at least one special symbol.' });
      return;
    }
    if (passwordData.currentPassword === passwordData.newPassword) {
      setPasswordStatus({ type: 'error', text: 'New password cannot be the same as your current password.' });
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordStatus({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    changePasswordMutation.mutate({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword,
      confirmPassword: passwordData.confirmPassword,
    });
  };

  // ── 4. Delete Account Modal State (Connected to DELETE /api/v1/auth/account) ──
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteNotice, setDeleteNotice] = useState('');

  const handleConfirmDeleteAccount = async (e) => {
    e.preventDefault();
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') return;
    setIsDeletingAccount(true);
    try {
      await authService.deleteAccount();
      setShowDeleteModal(false);
      setDeleteConfirmText('');
      if (setUser) setUser(null);
      navigate('/', { replace: true });
    } catch (err) {
      setShowDeleteModal(false);
      setDeleteNotice(err?.message || 'Failed to delete account. Please try again.');
    } finally {
      setIsDeletingAccount(false);
    }
  };

  return (
    <AccountLayout activeTab="profile">
      {/* Page Header */}
      <div className="account-page-header">
        <div>
          <div className="account-header-kicker">ACCOUNT PROFILE</div>
          <h1 className="account-header-title">
            Welcome, <span className="notranslate" translate="no">{user?.firstName ? user.firstName : 'Customer'}</span>
          </h1>
          <p className="account-header-subtitle">
            Manage your personal details, delivery addresses, password, and active device sessions.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap' }}>
          <span
            className={`detail-status-pill ${user?.isEmailVerified ? 'verified' : 'unverified'}`}
          >
            {user?.isEmailVerified ? 'Verified Email' : 'Email Unverified'}
          </span>
          {!user?.isEmailVerified && isAuthenticated && !justChangedEmail && (
            <button
              type="button"
              className="account-btn-secondary"
              onClick={handleResendEmailVerification}
              disabled={isResendingVerify}
            >
              <MailIcon size="0.9375rem" />
              <span>{isResendingVerify ? 'Sending...' : 'Verify Email'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Section 1: Personal Information (Editable) */}
      <section className="account-section-card">
        <div className="account-card-head">
          <div className="account-card-head-left">
            <div className="account-card-icon-badge">
              <UserIcon size="1.25rem" />
            </div>
            <div>
              <h2 className="account-card-title">Personal Information</h2>
              <p className="account-card-desc">
                Update your name and contact phone number used for orders and delivery dispatch.
              </p>
            </div>
          </div>

          {!isEditingProfile && (
            <button
              type="button"
              className="account-btn-secondary"
              onClick={() => {
                setProfileNotice({ type: '', text: '' });
                setIsEditingProfile(true);
              }}
            >
              Edit Profile
            </button>
          )}
        </div>

        {profileNotice.text && (
          <div style={{ marginBottom: '1rem' }}>
            <AlertNotice
              type={profileNotice.type}
              message={profileNotice.text}
              autoDismiss={false}
              onClose={() => setProfileNotice({ type: '', text: '' })}
            />
          </div>
        )}

        <form onSubmit={handleSaveProfile}>
          <div className="account-form-grid">
            <div className="account-form-field">
              <label htmlFor="prof-firstName" className="account-field-label">First Name</label>
              <input
                id="prof-firstName"
                type="text"
                className="account-text-input"
                value={profileForm.firstName}
                onChange={(e) => setProfileForm((p) => ({ ...p, firstName: e.target.value }))}
                disabled={!isEditingProfile}
                required
              />
            </div>

            <div className="account-form-field">
              <label htmlFor="prof-lastName" className="account-field-label">Last Name</label>
              <input
                id="prof-lastName"
                type="text"
                className="account-text-input"
                value={profileForm.lastName}
                onChange={(e) => setProfileForm((p) => ({ ...p, lastName: e.target.value }))}
                disabled={!isEditingProfile}
                required
              />
            </div>

            <div className="account-form-field">
              <label htmlFor="prof-email" className="account-field-label">Email Address</label>
              <input
                id="prof-email"
                type="email"
                className="account-text-input"
                value={isEditingProfile ? profileForm.email : (user?.email || '')}
                onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                disabled={!isEditingProfile}
                required
              />
              {isEditingProfile && (
                <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                  Changing your email will immediately send a verification code (valid for 10 minutes).
                </span>
              )}
              {!user?.isEmailVerified && (justChangedEmail || emailVerifyCooldown > 0) && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    flexWrap: 'wrap',
                    marginTop: '0.375rem',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', color: '#475569', fontWeight: 600 }}>
                    {emailVerifyCooldown > 0
                      ? `Resend available in ${formatCooldown(emailVerifyCooldown)}`
                      : 'Did not receive the code?'}
                  </span>
                  <button
                    type="button"
                    className="account-btn-secondary"
                    style={{ padding: '0.3125rem 0.625rem', fontSize: '0.75rem' }}
                    disabled={emailVerifyCooldown > 0 || isResendingVerify}
                    onClick={handleResendEmailVerification}
                  >
                    {isResendingVerify ? 'Sending...' : 'Resend Verification Email'}
                  </button>
                </div>
              )}
            </div>

            <div className="account-form-field">
              <label htmlFor="prof-phone" className="account-field-label">Phone Number</label>
              <input
                id="prof-phone"
                type="tel"
                className="account-text-input"
                placeholder="e.g. +233 598 225 284"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                disabled={!isEditingProfile}
              />
            </div>
          </div>

          {isEditingProfile && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button
                type="button"
                className="account-btn-secondary"
                onClick={() => {
                  setIsEditingProfile(false);
                  setProfileForm({
                    firstName: user?.firstName || '',
                    lastName: user?.lastName || '',
                    email: user?.email || '',
                    phone: user?.phone || '',
                  });
                }}
              >
                Cancel
              </button>
              <button type="submit" className="account-btn-primary" disabled={isSavingProfile}>
                {isSavingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </form>
      </section>

      {/* Section 2: Delivery Addresses */}
      <section className="account-section-card">
        <div className="account-card-head">
          <div className="account-card-head-left">
            <div className="account-card-icon-badge">
              <Icons.PickupPin size="1.25rem" color="#F57C00" />
            </div>
            <div>
              <h2 className="account-card-title">Delivery Addresses</h2>
              <p className="account-card-desc">
                Add your preferred Ghanaian delivery addresses and choose a default address for checkout.
              </p>
            </div>
          </div>

          {!showAddAddress && (
            <button
              type="button"
              className="account-btn-primary"
              onClick={() => {
                setAddressNotice({ type: '', text: '' });
                setShowAddAddress(true);
              }}
            >
              Add New Address
            </button>
          )}
        </div>

        {addressNotice.text && (
          <div style={{ marginBottom: '1rem' }}>
            <AlertNotice
              type={addressNotice.type}
              message={addressNotice.text}
              onClose={() => setAddressNotice({ type: '', text: '' })}
            />
          </div>
        )}

        {showAddAddress && (
          <form
            onSubmit={handleAddAddressSubmit}
            style={{
              backgroundColor: '#F8FAFC',
              border: '0.0625rem solid #E2E8F0',
              borderRadius: '0.625rem',
              padding: '1.25rem',
              marginBottom: '1.25rem',
            }}
          >
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#0B1B33', margin: '0 0 1rem 0' }}>
              New Delivery Address
            </h3>
            <div className="account-form-grid">
              <div className="account-form-field">
                <label className="account-field-label">Recipient Full Name</label>
                <input
                  type="text"
                  className="account-text-input"
                  value={newAddress.fullName}
                  onChange={(e) => setNewAddress((p) => ({ ...p, fullName: e.target.value }))}
                  required
                />
              </div>

              <div className="account-form-field">
                <label className="account-field-label">Phone Number</label>
                <input
                  type="tel"
                  className="account-text-input"
                  placeholder="+233 598 225 284"
                  value={newAddress.phone}
                  onChange={(e) => setNewAddress((p) => ({ ...p, phone: e.target.value }))}
                  required
                />
              </div>

              <div className="account-form-field full-span">
                <label className="account-field-label">Street Address / Area / Landmark</label>
                <input
                  type="text"
                  className="account-text-input"
                  placeholder="e.g. 14 Lagos Avenue, East Legon"
                  value={newAddress.addressLine1}
                  onChange={(e) => setNewAddress((p) => ({ ...p, addressLine1: e.target.value }))}
                  required
                />
              </div>

              <div className="account-form-field">
                <label className="account-field-label">City / Town</label>
                <input
                  type="text"
                  className="account-text-input"
                  placeholder="e.g. Accra"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
                  required
                />
              </div>

              <div className="account-form-field">
                <label className="account-field-label">Region</label>
                <input
                  type="text"
                  className="account-text-input"
                  placeholder="e.g. Greater Accra"
                  value={newAddress.state}
                  onChange={(e) => setNewAddress((p) => ({ ...p, state: e.target.value }))}
                  required
                />
              </div>

              <div className="account-form-field">
                <label className="account-field-label">Address Label</label>
                <select
                  className="account-select-input"
                  value={newAddress.label}
                  onChange={(e) => setNewAddress((p) => ({ ...p, label: e.target.value }))}
                >
                  <option value="home">Home</option>
                  <option value="work">Work</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="account-form-field">
                <label className="account-field-label">GhanaPost GPS / Postal Code</label>
                <input
                  type="text"
                  className="account-text-input"
                  placeholder="e.g. GA-183-9204"
                  value={newAddress.postalCode}
                  onChange={(e) => setNewAddress((p) => ({ ...p, postalCode: e.target.value }))}
                />
              </div>
            </div>

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginTop: '1rem',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: '#334155',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={newAddress.isDefault}
                onChange={(e) => setNewAddress((p) => ({ ...p, isDefault: e.target.checked }))}
                style={{ accentColor: '#F57C00', width: '1rem', height: '1rem' }}
              />
              <span>Set as my default delivery address</span>
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
              <button
                type="button"
                className="account-btn-secondary"
                onClick={() => setShowAddAddress(false)}
              >
                Cancel
              </button>
              <button type="submit" className="account-btn-primary" disabled={isSavingAddress}>
                {isSavingAddress ? 'Saving...' : 'Save Address'}
              </button>
            </div>
          </form>
        )}

        {isAddressesLoading ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 1rem', color: '#64748B', fontSize: '0.875rem' }}>
            Loading saved addresses...
          </div>
        ) : addresses.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '1.75rem 1rem',
              backgroundColor: '#F8FAFC',
              borderRadius: '0.5rem',
              border: '0.0625rem dashed #CBD5E1',
              color: '#64748B',
              fontSize: '0.875rem',
            }}
          >
            No delivery addresses saved yet. Click <strong>Add New Address</strong> to add one.
          </div>
        ) : (
          <div className="address-cards-grid">
            {addresses.map((addr) => {
              const addrId = addr._id || addr.id;
              return (
                <div
                  key={addrId}
                  className={`address-item-card ${addr.isDefault ? 'is-default' : ''}`}
                >
                  <div className="address-card-badges">
                    <span className="address-type-pill">{addr.label}</span>
                    {addr.isDefault && <span className="address-default-pill">Default</span>}
                  </div>
                  <div className="address-card-name">{addr.fullName}</div>
                  <div className="address-card-lines">
                    <div>{addr.addressLine1}</div>
                    <div>
                      {addr.city}, {addr.state}
                    </div>
                    <div>
                      {addr.postalCode} • {addr.country}
                    </div>
                    <div style={{ marginTop: '0.25rem', fontWeight: 600, color: '#0B1B33' }}>
                      {addr.phone}
                    </div>
                  </div>

                  <div className="address-card-actions">
                    {!addr.isDefault ? (
                      <button
                        type="button"
                        className="address-set-default-btn"
                        onClick={() => handleSetDefaultAddress(addrId)}
                      >
                        Set as Default
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 700 }}>
                        ✓ Primary Address
                      </span>
                    )}

                    <button
                      type="button"
                      className="address-delete-btn"
                      onClick={() => handleDeleteAddress(addrId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Security & Active Device Sessions (Exclusively inside Profile Page) */}
      <section className="account-section-card">
        <div className="account-card-head">
          <div className="account-card-head-left">
            <div className="account-card-icon-badge">
              <ShieldCheckIcon size="1.25rem" />
            </div>
            <div>
              <h2 className="account-card-title">Security &amp; Active Device Sessions</h2>
              <p className="account-card-desc">
                Update your password and manage devices currently signed into your account (2 devices max).
              </p>
            </div>
          </div>
        </div>

        <div className="profile-security-grid">
          {/* Collapsible Change Password Accordion */}
          <div className="password-accordion-card">
            <button
              type="button"
              className="password-accordion-trigger"
              onClick={() => setIsPasswordExpanded((prev) => !prev)}
              aria-expanded={isPasswordExpanded}
              aria-controls="change-password-accordion-panel"
            >
              <div className="password-accordion-trigger-left">
                <span className="password-accordion-lock-badge" aria-hidden="true">
                  <svg
                    width="1.125rem"
                    height="1.125rem"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#0B1B33"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <div className="password-accordion-text">
                  <h3 className="password-accordion-title">Change Password</h3>
                  <p className="password-accordion-sub">Update your account password</p>
                </div>
              </div>
              <span
                className={`password-accordion-chevron ${isPasswordExpanded ? 'is-expanded' : ''}`}
                aria-hidden="true"
              >
                <Icons.ChevronDown size="1rem" color="#475569" />
              </span>
            </button>

            <div
              id="change-password-accordion-panel"
              className={`password-accordion-body ${isPasswordExpanded ? 'is-open' : ''}`}
            >
              <div className="password-accordion-inner">
                {passwordStatus.text && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <AlertNotice
                      type={passwordStatus.type}
                      message={passwordStatus.text}
                      onClose={() => setPasswordStatus({ type: '', text: '' })}
                    />
                  </div>
                )}

                <form onSubmit={handlePasswordSubmit} className="security-form">
                  <InputField
                    id="currentPassword"
                    name="currentPassword"
                    type="password"
                    label="Current Password"
                    placeholder="Enter current password"
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({ ...prev, currentPassword: e.target.value }))
                    }
                    required
                  />

                  <InputField
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    label="New Password"
                    placeholder="Min 8 chars, uppercase, number & symbol"
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({ ...prev, newPassword: e.target.value }))
                    }
                    required
                    helperText="Must contain at least 8 characters, an uppercase letter, a number, and a symbol"
                  />

                  <InputField
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    label="Confirm New Password"
                    placeholder="Repeat new password"
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({ ...prev, confirmPassword: e.target.value }))
                    }
                    required
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={changePasswordMutation.isPending}
                    disabled={!isAuthenticated}
                  >
                    {isAuthenticated ? 'Update Password' : 'Sign in to Change Password'}
                  </Button>
                </form>
              </div>
            </div>
          </div>

          {/* Active Sessions List */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <MonitorIcon size="1.0625rem" />
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#0B1B33', margin: 0 }}>
                Active Device Sessions
              </h3>
            </div>

            {sessionStatus.text && (
              <div style={{ marginBottom: '0.75rem' }}>
                <AlertNotice
                  type={sessionStatus.type}
                  message={sessionStatus.text}
                  onClose={() => setSessionStatus({ type: '', text: '' })}
                />
              </div>
            )}

            {isSessionsLoading ? (
              <div className="security-sessions-loading">Loading active sessions...</div>
            ) : sessionsError ? (
              <div className="security-sessions-empty">
                Please{' '}
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#F57C00',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: 0,
                    textDecoration: 'underline',
                  }}
                >
                  sign in
                </button>{' '}
                to view active sessions.
              </div>
            ) : sessionsData?.sessions?.length ? (
              <div className="security-sessions-list">
                {sessionsData.sessions.map((sess) => (
                  <div key={sess._id} className="session-item-row">
                    <div className="session-item-info">
                      <div className="session-device-name">
                        {sess.userAgent?.includes('Mac')
                          ? 'Apple Mac'
                          : sess.userAgent?.includes('Windows')
                          ? 'Windows PC'
                          : sess.userAgent?.includes('iPhone')
                          ? 'iPhone'
                          : sess.userAgent?.includes('Android')
                          ? 'Android Device'
                          : 'Web Browser'}
                        {sess.isCurrent && <span className="session-current-tag">This Device</span>}
                      </div>
                      <div className="session-meta-info">
                        <span>IP: {sess.ipAddress}</span>
                        <span>•</span>
                        <span>Last active: {new Date(sess.lastActiveAt).toLocaleString()}</span>
                      </div>
                    </div>

                    {!sess.isCurrent && (
                      <Button
                        type="button"
                        variant="outline"
                        fullWidth={false}
                        isLoading={revokeSessionMutation.isPending}
                        onClick={() => revokeSessionMutation.mutate(sess._id)}
                        className="session-revoke-btn"
                      >
                        Revoke
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="security-sessions-empty">
                No remote sessions active. You are securely logged in on this browser.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 4: Danger Zone — Delete Account (Backend pending) */}
      <section className="account-danger-card">
        <div>
          <h2 className="danger-zone-title">Delete Account</h2>
          <p className="danger-zone-desc">
            Permanently delete your C-Mopol account, saved addresses, favorites, and profile data. This action cannot be undone.
          </p>
          {deleteNotice && (
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.8125rem', fontWeight: 700, color: '#991B1B' }}>
              {deleteNotice}
            </p>
          )}
        </div>

        <button
          type="button"
          className="account-btn-danger"
          onClick={() => {
            setDeleteConfirmText('');
            setShowDeleteModal(true);
          }}
        >
          <Icons.Trash size="1rem" color="#FFFFFF" />
          <span>Delete Account</span>
        </button>
      </section>

      {/* Confirmation Modal for Delete Account */}
      {showDeleteModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(11, 27, 51, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
          onClick={() => setShowDeleteModal(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              width: 'min(94%, 28rem)',
              boxShadow: '0 0.75rem 2rem rgba(0, 0, 0, 0.2)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#991B1B', margin: '0 0 0.5rem 0' }}>
              Confirm Account Deletion
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#475569', margin: '0 0 1rem 0', lineHeight: 1.5 }}>
              Deleting your account will permanently erase your profile, favorites, and saved preferences. Type <strong>DELETE</strong> below to confirm.
            </p>
            <form onSubmit={handleConfirmDeleteAccount}>
              <input
                type="text"
                className="account-text-input"
                placeholder="Type DELETE to confirm"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                autoFocus
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.625rem', marginTop: '1rem' }}>
                <button
                  type="button"
                  className="account-btn-secondary"
                  onClick={() => setShowDeleteModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="account-btn-danger"
                  disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE' || isDeletingAccount}
                  style={{
                    opacity: deleteConfirmText.trim().toUpperCase() !== 'DELETE' || isDeletingAccount ? 0.5 : 1,
                    cursor: deleteConfirmText.trim().toUpperCase() !== 'DELETE' || isDeletingAccount ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isDeletingAccount ? 'Deleting...' : 'Permanently Delete'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dedicated Modal for Verifying Newly Changed Profile Email */}
      {isProfileVerifyModalOpen && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Verify new email address"
          onClick={() => setIsProfileVerifyModalOpen(false)}
        >
          <div
            className="admin-modal-card"
            style={{ width: 'min(94vw, 26rem)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-head">
              <h3 className="admin-modal-title">Verify Your New Email</h3>
              <button
                type="button"
                onClick={() => setIsProfileVerifyModalOpen(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#475569' }}
                aria-label="Close verification modal"
              >
                <Icons.Close size="1.25rem" />
              </button>
            </div>

            <p style={{ fontSize: '0.875rem', color: '#475569', margin: '0 0 1rem 0', lineHeight: 1.5 }}>
              Enter the 6-character verification code sent to <strong style={{ color: '#0B1B33' }}>{user?.email}</strong>.
            </p>

            {profileVerifyError && (
              <div style={{ marginBottom: '0.875rem' }}>
                <AlertNotice
                  type="error"
                  message={profileVerifyError}
                  onClose={() => setProfileVerifyError('')}
                />
              </div>
            )}

            <form onSubmit={handleProfileVerifySubmit}>
              <input
                type="text"
                className="account-text-input"
                maxLength={6}
                placeholder="Enter code"
                value={profileOtpCode}
                onChange={(e) => {
                  setProfileOtpCode(e.target.value.toUpperCase());
                  if (profileVerifyError) setProfileVerifyError('');
                }}
                style={{ textAlign: 'center', letterSpacing: '0.35rem', fontWeight: 700 }}
                autoFocus
                required
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.625rem', marginTop: '1rem' }}>
                <button
                  type="button"
                  className="account-btn-secondary"
                  onClick={() => setIsProfileVerifyModalOpen(false)}
                  disabled={isVerifyingProfileEmail}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="account-btn-primary"
                  disabled={isVerifyingProfileEmail || profileOtpCode.trim().length < 6}
                >
                  {isVerifyingProfileEmail ? 'Verifying...' : 'Verify Code'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AccountLayout>
  );
};

export default ProfilePage;
