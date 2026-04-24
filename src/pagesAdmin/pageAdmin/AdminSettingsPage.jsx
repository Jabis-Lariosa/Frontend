// src/pagesAdmin/pageAdmin/AdminSettingsPage.jsx
import React, { useState, useEffect } from 'react';
import { getMyProfile, updateMyProfile, changePassword } from '../../services/admin';
import { getStoredUser, saveSession, getStoredToken, getStoredRefreshToken } from '../../services/auth';

function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState('account');
  const [theme, setTheme]         = useState('light');

  // Account form
  const [fullName, setFullName]   = useState('');
  const [email, setEmail]         = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving]   = useState(false);
  const [profileMsg, setProfileMsg]         = useState({ type: '', text: '' });

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword]         = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving]   = useState(false);
  const [passwordMsg, setPasswordMsg]         = useState({ type: '', text: '' });

  // ─── Theme ───────────────────────────────────────────────────
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') setTheme(saved);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  // ─── Load profile ────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      setProfileLoading(true);
      try {
        const { profile } = await getMyProfile();
        setFullName(profile.full_name || '');
        setEmail(profile.email || '');
      } catch (err) {
        // Fall back to cached user in localStorage
        const cached = getStoredUser();
        if (cached) {
          setFullName(cached.full_name || '');
          setEmail(cached.email || '');
        }
        setProfileMsg({ type: 'error', text: err.message || 'Failed to load profile.' });
      } finally {
        setProfileLoading(false);
      }
    }
    load();
  }, []);

  // ─── Save profile ────────────────────────────────────────────
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });
    setProfileSaving(true);

    try {
      const { profile } = await updateMyProfile({ fullName, email });
      // Update localStorage cache
      saveSession(getStoredToken(), getStoredRefreshToken(), profile);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message || 'Failed to save profile.' });
    } finally {
      setProfileSaving(false);
    }
  };

  // ─── Change password ──────────────────────────────────────────
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg({ type: '', text: '' });

    if (newPassword !== confirmNewPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }

    setPasswordSaving(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setPasswordMsg({ type: 'success', text: 'Password changed successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.message || 'Failed to change password.' });
    } finally {
      setPasswordSaving(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────────
  return (
    <div className="p-4 sm:p-6 min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">System Settings</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Manage super admin account and system-wide preferences
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 mb-5">
        <div className="flex gap-1 p-1.5 overflow-x-auto">
          {[
            { key: 'account',    label: 'Account',    icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
            { key: 'appearance', label: 'Appearance', icon: 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01' },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition ${
                activeTab === tab.key
                  ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
              </svg>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Card */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">

        {/* ── Account Tab ── */}
        {activeTab === 'account' && (
          <div>
            {profileLoading ? (
              <div className="flex items-center gap-3 py-8 text-gray-500 dark:text-gray-400">
                <svg className="animate-spin h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Loading profile...
              </div>
            ) : (
              <>
                {/* Profile section */}
                <section className="mb-8">
                  <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-1">Super Admin Account</h2>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-5">Update your name and email address</p>

                  {profileMsg.text && (
                    <div className={`mb-4 p-3 rounded-lg text-sm border ${
                      profileMsg.type === 'success'
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400'
                        : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
                    }`}>
                      {profileMsg.text}
                    </div>
                  )}

                  <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                      <input type="text" value={fullName} onChange={e => setFullName(e.target.value)}
                        disabled={profileSaving}
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-70" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                      <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                        disabled={profileSaving}
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-70" />
                    </div>
                    <div className="flex justify-end pt-2">
                      <SaveButton loading={profileSaving} label="Save Profile" />
                    </div>
                  </form>
                </section>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">Change Password</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-5">Enter your current password to set a new one</p>

                  {passwordMsg.text && (
                    <div className={`mb-4 p-3 rounded-lg text-sm border ${
                      passwordMsg.type === 'success'
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400'
                        : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
                    }`}>
                      {passwordMsg.text}
                    </div>
                  )}

                  <form onSubmit={handleChangePassword} className="space-y-3 max-w-lg">
                    {[
                      { label: 'Current Password', value: currentPassword, setter: setCurrentPassword },
                      { label: 'New Password',     value: newPassword,     setter: setNewPassword },
                      { label: 'Confirm New Password', value: confirmNewPassword, setter: setConfirmNewPassword },
                    ].map(({ label, value, setter }) => (
                      <div key={label}>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
                        <input type="password" value={value} onChange={e => setter(e.target.value)}
                          required disabled={passwordSaving}
                          className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-70" />
                      </div>
                    ))}
                    <div className="flex justify-end pt-2">
                      <SaveButton loading={passwordSaving} label="Change Password" />
                    </div>
                  </form>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Appearance Tab ── */}
        {activeTab === 'appearance' && (
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Appearance</h2>
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-5">
              Choose between light and dark mode for the admin panel
            </p>

            <div className="space-y-6 max-w-lg">
              <div>
                <h3 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wider">Theme</h3>
                <div className="space-y-2">
                  {[
                    { value: 'light', label: 'Light Mode' },
                    { value: 'dark',  label: 'Dark Mode' },
                  ].map(opt => (
                    <label key={opt.value} className="flex items-center gap-3 cursor-pointer">
                      <input type="radio" name="theme" value={opt.value} checked={theme === opt.value}
                        onChange={e => setTheme(e.target.value)}
                        className="w-4 h-4 text-blue-500 focus:ring-blue-500" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{opt.label}</span>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Changes apply instantly and are saved to your browser.
                </p>
              </div>

              <div>
                <h3 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wider">Preview</h3>
                <div className="bg-gray-100 dark:bg-gray-700 rounded-md p-4 space-y-3">
                  <div className="h-6 bg-gradient-to-r from-blue-400 to-blue-600 rounded" />
                  <div className="h-6 bg-white dark:bg-gray-800 rounded shadow-sm" />
                  <div className="h-6 bg-blue-50 dark:bg-gray-900 rounded" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SaveButton({ loading, label }) {
  return (
    <button type="submit" disabled={loading}
      className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-sm font-medium px-5 py-2 rounded-md transition flex items-center gap-2">
      {loading ? (
        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
        </svg>
      )}
      {loading ? 'Saving...' : label}
    </button>
  );
}

export default AdminSettingsPage;