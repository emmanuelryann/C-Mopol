import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import authService from '../../services/authService';
import { SUPPORTED_LANGUAGES, applyGoogleTranslateLanguage } from '../../utils/googleTranslate';
import { AccountLayout } from '../account/AccountLayout';
import { AlertNotice } from '../common/AlertNotice';
import { Icons } from '../home/HomeSVGs';

const PREFERENCES_STORAGE_KEY = 'c_mopol_preferences';

const DEFAULT_PREFERENCES = {
  language: 'en-GH',
  notifications: {
    orderUpdates: true,
    priceDrops: true,
    flashDeals: false,
  },
  email: {
    stockAlerts: true,
    newsletter: false,
    unsubscribeAll: false,
  },
};

export const PreferencesPage = () => {
  const { user, setUser, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [isLoadingPrefs, setIsLoadingPrefs] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem(PREFERENCES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_PREFERENCES,
          ...parsed,
          notifications: { ...DEFAULT_PREFERENCES.notifications, ...(parsed.notifications || {}) },
          email: { ...DEFAULT_PREFERENCES.email, ...(parsed.email || {}) },
        };
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_PREFERENCES;
  });

  const [saveNotice, setSaveNotice] = useState({ type: '', text: '' });

  // Load saved preferences from MongoDB when logged in
  useEffect(() => {
    if (!isAuthenticated) return;

    let isMounted = true;
    setIsLoadingPrefs(true);
    authService
      .getPreferences()
      .then((res) => {
        if (!isMounted) return;
        const serverPrefs = res?.data?.preferences;
        if (serverPrefs) {
          const normalized = {
            ...DEFAULT_PREFERENCES,
            ...serverPrefs,
            notifications: { ...DEFAULT_PREFERENCES.notifications, ...(serverPrefs.notifications || {}) },
            email: { ...DEFAULT_PREFERENCES.email, ...(serverPrefs.email || {}) },
          };
          setPrefs(normalized);
          try {
            localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(normalized));
          } catch {
            // Ignore storage error
          }
        }
      })
      .catch(() => {
        // Fallback silently to cached preferences
      })
      .finally(() => {
        if (isMounted) setIsLoadingPrefs(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  const handleNotificationToggle = (key) => {
    setPrefs((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }));
  };

  const handleEmailOptionToggle = (key) => {
    setPrefs((prev) => {
      const nextVal = !prev.email[key];
      return {
        ...prev,
        email: {
          ...prev.email,
          [key]: nextVal,
          // Re-enabling any email option automatically clears "Unsubscribe from all emails"
          unsubscribeAll: nextVal ? false : prev.email.unsubscribeAll,
        },
      };
    });
  };

  const handleUnsubscribeAllToggle = () => {
    setPrefs((prev) => {
      const nextUnsubscribe = !prev.email.unsubscribeAll;
      return {
        ...prev,
        email: {
          stockAlerts: nextUnsubscribe ? false : prev.email.stockAlerts,
          newsletter: nextUnsubscribe ? false : prev.email.newsletter,
          unsubscribeAll: nextUnsubscribe,
        },
      };
    });
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setSaveNotice({ type: '', text: '' });

    try {
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage error
    }

    if (!isAuthenticated) {
      setSaveNotice({
        type: 'error',
        text: 'Please sign in to save your preferences to your account.',
      });
      return;
    }

    setIsSaving(true);
    try {
      const res = await authService.updatePreferences(prefs);
      const updatedPrefs = res?.data?.preferences || prefs;
      setPrefs(updatedPrefs);
      if (user && setUser) {
        setUser({ ...user, preferences: updatedPrefs });
      }
      applyGoogleTranslateLanguage(updatedPrefs.language);
      const msg = res?.message || 'Your preferences have been saved.';
      setSaveNotice({ type: 'success', text: msg });
      showToast(msg, 'success');
    } catch (err) {
      setSaveNotice({
        type: 'error',
        text: err?.message || 'Failed to save preferences. Please try again.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AccountLayout activeTab="preferences">
      {/* Page Header */}
      <div className="account-page-header">
        <div>
          <div className="account-header-kicker">ACCOUNT PREFERENCES</div>
          <h1 className="account-header-title">Preferences</h1>
          <p className="account-header-subtitle">
            Customize your language, store notifications, and email subscription settings.
          </p>
        </div>
      </div>

      {saveNotice.text && (
        <AlertNotice
          type={saveNotice.type}
          message={saveNotice.text}
          onClose={() => setSaveNotice({ type: '', text: '' })}
        />
      )}

      <form onSubmit={handleSavePreferences} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Card 1: Language & Region */}
        <section className="account-section-card">
          <div className="account-card-head">
            <div className="account-card-head-left">
              <div className="account-card-icon-badge">
                <Icons.Globe size="1.25rem" color="#F57C00" />
              </div>
              <div>
                <h2 className="account-card-title">Language &amp; Region</h2>
                <p className="account-card-desc">
                  Choose your preferred display language across C-Mopol GH.
                </p>
              </div>
            </div>
          </div>

          <div className="account-form-grid">
            <div className="account-form-field">
              <label htmlFor="pref-language" className="account-field-label">
                Display Language
              </label>
              <select
                id="pref-language"
                className="account-select-input"
                value={prefs.language}
                onChange={(e) => {
                  const nextLang = e.target.value;
                  setPrefs((p) => ({ ...p, language: nextLang }));
                  applyGoogleTranslateLanguage(nextLang);
                }}
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="account-form-field">
              <label htmlFor="pref-currency" className="account-field-label">
                Store Currency
              </label>
              <input
                id="pref-currency"
                type="text"
                className="account-text-input"
                value="GHS — Ghana Cedi (GH₵)"
                disabled
              />
            </div>
          </div>
        </section>

        {/* Card 2: Notification Preferences */}
        <section className="account-section-card">
          <div className="account-card-head">
            <div className="account-card-head-left">
              <div className="account-card-icon-badge">
                <Icons.Bell size="1.25rem" color="#F57C00" />
              </div>
              <div>
                <h2 className="account-card-title">Notification Preferences</h2>
                <p className="account-card-desc">
                  Choose which store activity alerts you want to receive.
                </p>
              </div>
            </div>
          </div>

          <div className="pref-checkbox-list">
            <label className={`pref-checkbox-row ${prefs.notifications.orderUpdates ? 'is-checked' : ''}`}>
              <input
                type="checkbox"
                className="pref-checkbox-input"
                checked={prefs.notifications.orderUpdates}
                onChange={() => handleNotificationToggle('orderUpdates')}
              />
              <div className="pref-checkbox-content">
                <span className="pref-checkbox-title">Order &amp; Delivery Updates</span>
                <span className="pref-checkbox-desc">
                  Receive real-time alerts when your order is confirmed, packed, shipped, or out for delivery.
                </span>
              </div>
            </label>

            <label className={`pref-checkbox-row ${prefs.notifications.priceDrops ? 'is-checked' : ''}`}>
              <input
                type="checkbox"
                className="pref-checkbox-input"
                checked={prefs.notifications.priceDrops}
                onChange={() => handleNotificationToggle('priceDrops')}
              />
              <div className="pref-checkbox-content">
                <span className="pref-checkbox-title">Favorites Price Drops</span>
                <span className="pref-checkbox-desc">
                  Get alerted whenever products saved in your Favorites drop in price.
                </span>
              </div>
            </label>

            <label className={`pref-checkbox-row ${prefs.notifications.flashDeals ? 'is-checked' : ''}`}>
              <input
                type="checkbox"
                className="pref-checkbox-input"
                checked={prefs.notifications.flashDeals}
                onChange={() => handleNotificationToggle('flashDeals')}
              />
              <div className="pref-checkbox-content">
                <span className="pref-checkbox-title">Flash Deals &amp; Weekend Offers</span>
                <span className="pref-checkbox-desc">
                  Be the first to know about limited-time flash discounts and special bundle offers.
                </span>
              </div>
            </label>
          </div>
        </section>

        {/* Card 3: Email Preferences */}
        <section className="account-section-card">
          <div className="account-card-head">
            <div className="account-card-head-left">
              <div className="account-card-icon-badge">
                <Icons.Mail size="1.25rem" color="#F57C00" />
              </div>
              <div>
                <h2 className="account-card-title">Email Preferences</h2>
                <p className="account-card-desc">
                  Manage the emails C-Mopol sends to your inbox.
                </p>
              </div>
            </div>
          </div>

          <div className="pref-checkbox-list">
            <label className={`pref-checkbox-row ${prefs.email.stockAlerts ? 'is-checked' : ''}`}>
              <input
                type="checkbox"
                className="pref-checkbox-input"
                checked={prefs.email.stockAlerts}
                onChange={() => handleEmailOptionToggle('stockAlerts')}
              />
              <div className="pref-checkbox-content">
                <span className="pref-checkbox-title">Stock Alerts</span>
                <span className="pref-checkbox-desc">
                  Get notified when items in your Favorites or Cart are back in stock or selling fast.
                </span>
              </div>
            </label>

            <label className={`pref-checkbox-row ${prefs.email.newsletter ? 'is-checked' : ''}`}>
              <input
                type="checkbox"
                className="pref-checkbox-input"
                checked={prefs.email.newsletter}
                onChange={() => handleEmailOptionToggle('newsletter')}
              />
              <div className="pref-checkbox-content">
                <span className="pref-checkbox-title">Newsletter</span>
                <span className="pref-checkbox-desc">
                  Receive our curated newsletter featuring new mobile accessories, charging guides, and exclusive deals.
                </span>
              </div>
            </label>

            <div style={{ height: '0.0625rem', backgroundColor: '#E2E8F0', margin: '0.25rem 0' }} />

            <label className={`pref-checkbox-row ${prefs.email.unsubscribeAll ? 'is-unsubscribe' : ''}`}>
              <input
                type="checkbox"
                className="pref-checkbox-input"
                checked={prefs.email.unsubscribeAll}
                onChange={handleUnsubscribeAllToggle}
              />
              <div className="pref-checkbox-content">
                <span className="pref-checkbox-title" style={{ color: prefs.email.unsubscribeAll ? '#991B1B' : '#0B1B33' }}>
                  Unsubscribe from all emails
                </span>
                <span className="pref-checkbox-desc">
                  Opt out of all promotional, newsletter, and stock alert emails. (Essential security and order receipts will still be sent.)
                </span>
              </div>
            </label>
          </div>
        </section>

        {/* Save Action Bar */}
        <div
          className="account-section-card"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}
        >
          <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>
            {isLoadingPrefs
              ? 'Loading your saved preferences...'
              : 'Remember to save your preferences after making changes.'}
          </span>
          <button type="submit" className="account-btn-primary" disabled={isSaving || isLoadingPrefs}>
            {isSaving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>
    </AccountLayout>
  );
};

export default PreferencesPage;
