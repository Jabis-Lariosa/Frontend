// src/pages/components/Header.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStoredUser, logout } from '../services/auth';

const mockNotifications = [
  { id: 1, message: 'Cultural Night 2026 proposal submitted.', time: '2 min ago', read: false, category: 'proposal' },
  { id: 2, message: 'Basketball Tournament needs your approval.', time: '15 min ago', read: false, category: 'approval' },
  { id: 3, message: 'New organization "IT Society" registered.', time: '1 hr ago', read: false, category: 'organization' },
  { id: 4, message: 'Poetry Slam Night was declined.', time: '2 hrs ago', read: true, category: 'declined' },
  { id: 5, message: 'Book Launch & Signing approved.', time: '3 hrs ago', read: true, category: 'approved' },
  { id: 6, message: 'Science Fair 2026 proposal submitted.', time: '4 hrs ago', read: true, category: 'proposal' },
  { id: 7, message: 'Chess Club event needs your approval.', time: '5 hrs ago', read: true, category: 'approval' },
  { id: 8, message: 'Music Festival registration closed.', time: '6 hrs ago', read: true, category: 'organization' },
  { id: 9, message: 'Debate Competition was approved.', time: '1 day ago', read: true, category: 'approved' },
  { id: 10, message: 'Environmental Awareness Week declined.', time: '1 day ago', read: true, category: 'declined' },
  { id: 11, message: 'New organization "Robotics Club" registered.', time: '2 days ago', read: true, category: 'organization' },
  { id: 12, message: 'Film Festival proposal submitted.', time: '2 days ago', read: true, category: 'proposal' },
];

// Category icon map
const CategoryIcon = ({ category, size = 'sm' }) => {
  const cls = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  const icons = {
    proposal: (
      <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    approval: (
      <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
    organization: (
      <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    approved: (
      <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    declined: (
      <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  };
  return icons[category] || icons.proposal;
};

const categoryColors = {
  proposal:     'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400',
  approval:     'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-600 dark:text-yellow-400',
  organization: 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400',
  approved:     'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400',
  declined:     'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400',
};

function Header({ toggleSidebar }) {
  const currentUser = getStoredUser();
  const [isProfileOpen, setIsProfileOpen]   = useState(false);
  const [isBellOpen, setIsBellOpen]         = useState(false);
  const [isAllNotifsOpen, setIsAllNotifsOpen] = useState(false);
  const [notifications, setNotifications]   = useState(mockNotifications);
  const [filterTab, setFilterTab]           = useState('all'); // 'all' | 'unread'
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;
  const badgeLabel  = unreadCount > 9 ? '9+' : unreadCount > 0 ? String(unreadCount) : null;

  const handleMarkAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  const handleMarkRead = (id) =>
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

  const handleLogout = async () => {
    setIsProfileOpen(false);
    try {
      await logout();
    } catch {
      // Ignore logout API failures and still send the user back to login.
    }
    navigate('/login');
  };

  const handleSettingsClick = () => {
    setIsProfileOpen(false);
    navigate(currentUser?.role === 'administrator' ? '/admin/settings' : '/settings');
  };

  const handleOverlayClick = () => {
    setIsProfileOpen(false);
    setIsBellOpen(false);
  };

  const openAllNotifications = () => {
    setIsBellOpen(false);
    setFilterTab('all');
    setIsAllNotifsOpen(true);
  };

  const filteredNotifs =
    filterTab === 'unread'
      ? notifications.filter((n) => !n.read)
      : notifications;

  // ── Shared notification list used inside dropdown ──────────────────────────
  const NotificationList = ({ mobile = false }) => (
    <>
      <div className={`flex items-center justify-between border-b border-gray-100 dark:border-gray-700 ${mobile ? 'px-3 py-2' : 'px-4 py-3'}`}>
        <div className="flex items-center gap-1.5">
          <span className={`font-semibold text-gray-900 dark:text-white ${mobile ? 'text-xs' : 'text-sm'}`}>
            Notifications
          </span>
          {unreadCount > 0 && (
            <span className={`px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-semibold rounded-full ${mobile ? 'text-[10px]' : 'text-xs'}`}>
              {unreadCount} new
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className={`text-blue-600 dark:text-blue-400 hover:underline font-medium ${mobile ? 'text-[10px]' : 'text-xs'}`}
            >
              Mark all read
            </button>
          )}
          {mobile && (
            <button
              onClick={() => setIsBellOpen(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-base leading-none"
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div className={`overflow-y-auto divide-y divide-gray-50 dark:divide-gray-700/50 ${mobile ? 'max-h-48' : 'max-h-72'}`}>
        {notifications.slice(0, 5).map((n) => (
          <button
            key={n.id}
            onClick={() => handleMarkRead(n.id)}
            className={`w-full text-left flex items-start gap-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/40
              ${mobile ? 'px-3 py-2' : 'px-4 py-3'}
              ${!n.read ? 'bg-blue-50/60 dark:bg-blue-900/10' : ''}`}
          >
            <span className={`rounded-full shrink-0 mt-1 ${!n.read ? 'bg-blue-500' : 'bg-transparent'} ${mobile ? 'w-1.5 h-1.5' : 'w-2 h-2'}`} />
            <div className="flex-1 min-w-0">
              <p className={`leading-snug ${mobile ? 'text-xs' : 'text-sm'} ${!n.read ? 'font-medium text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                {n.message}
              </p>
              <p className={`text-gray-400 dark:text-gray-500 mt-0.5 ${mobile ? 'text-[10px]' : 'text-xs'}`}>
                {n.time}
              </p>
            </div>
          </button>
        ))}
      </div>

      <div className={`border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30 ${mobile ? 'px-3 py-1.5' : 'px-4 py-2.5'}`}>
        <button
          onClick={openAllNotifications}
          className={`w-full text-center text-blue-600 dark:text-blue-400 hover:underline font-medium py-0.5 ${mobile ? 'text-[10px]' : 'text-xs'}`}
        >
          View all notifications
        </button>
      </div>
    </>
  );

  // ── All Notifications Modal ────────────────────────────────────────────────
  const AllNotificationsModal = () => (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm p-4 pt-16 sm:pt-20">
      <div className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col max-h-[75vh] animate-[fadeSlideIn_0.2s_ease]">

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700 shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">All Notifications</h2>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 text-xs font-semibold rounded-full">
                {unreadCount} unread
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium"
              >
                Mark all read
              </button>
            )}
            <button
              onClick={() => setIsAllNotifsOpen(false)}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              aria-label="Close"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 px-5 py-2.5 border-b border-gray-100 dark:border-gray-700 shrink-0">
          {['all', 'unread'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition capitalize ${
                filterTab === tab
                  ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {tab === 'all' ? `All (${notifications.length})` : `Unread (${unreadCount})`}
            </button>
          ))}
        </div>

        {/* Notification Items */}
        <div className="overflow-y-auto flex-1 divide-y divide-gray-50 dark:divide-gray-700/50">
          {filteredNotifs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">No notifications to show</p>
            </div>
          ) : (
            filteredNotifs.map((n) => (
              <button
                key={n.id}
                onClick={() => handleMarkRead(n.id)}
                className={`w-full text-left flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/40
                  ${!n.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
              >
                {/* Category Icon Badge */}
                <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${categoryColors[n.category]}`}>
                  <CategoryIcon category={n.category} size="sm" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className={`text-sm leading-snug ${!n.read ? 'font-medium text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                    {n.message}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{n.time}</p>
                </div>

                {/* Unread dot */}
                {!n.read && (
                  <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                )}
              </button>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30 shrink-0 rounded-b-2xl">
          <p className="text-xs text-center text-gray-400 dark:text-gray-500">
            Showing {filteredNotifs.length} of {notifications.length} notifications
          </p>
        </div>
      </div>

      {/* Click outside to close */}
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(-10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Dropdown overlay */}
      {(isProfileOpen || isBellOpen) && (
        <div className="fixed inset-0 z-40" onClick={handleOverlayClick} />
      )}

      {/* All Notifications Modal */}
      {isAllNotifsOpen && (
        <div onClick={(e) => { if (e.target === e.currentTarget) setIsAllNotifsOpen(false); }}>
          <AllNotificationsModal />
        </div>
      )}

      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 h-16 flex items-center justify-between px-6 transition-colors">
        {/* Mobile Hamburger */}
        <button
          onClick={toggleSidebar}
          className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white md:hidden"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="flex-1" />

        {/* Right side */}
        <div className="flex items-center gap-1">

          {/* ── Notification Bell ── */}
          <div className="relative">
            <button
              onClick={() => { setIsBellOpen(!isBellOpen); setIsProfileOpen(false); }}
              className="relative flex items-center justify-center w-9 h-9 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-white transition"
              aria-label="Notifications"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {badgeLabel && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full leading-none">
                  {badgeLabel}
                </span>
              )}
            </button>

            {isBellOpen && (
              <>
                {/* Mobile dropdown */}
                <div className="sm:hidden fixed right-3 top-[68px] z-50 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <NotificationList mobile={true} />
                </div>
                {/* Desktop dropdown */}
                <div className="hidden sm:block absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
                  <NotificationList mobile={false} />
                </div>
              </>
            )}
          </div>

          {/* ── Profile Dropdown ── */}
          <div className="relative">
            <button
              onClick={() => { setIsProfileOpen(!isProfileOpen); setIsBellOpen(false); }}
              className="flex items-center hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg px-3 py-2 transition"
            >
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                {(currentUser?.full_name || currentUser?.email || 'U').charAt(0).toUpperCase()}
              </div>
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg py-2 z-50 border border-gray-200 dark:border-gray-700">
                <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{currentUser?.full_name || 'User'}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{currentUser?.email || 'No email'}</p>
                </div>

                <button
                  onClick={handleSettingsClick}
                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3 transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Settings
                </button>

                <div className="border-t border-gray-200 dark:border-gray-700" />

                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-3 transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </div>
            )}
          </div>

        </div>
      </header>
    </>
  );
}

export default Header;
