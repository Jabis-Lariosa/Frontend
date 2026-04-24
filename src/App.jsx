import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';

import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import AnnouncementsPage from './pages/Announcements';
import EventsPage from './pages/Events';
import ProposalsPage from './pages/Proposal';
import OrganizationsPage from './pages/Organization';
import ReportsPage from './pages/Reports';
import SettingsPage from './pages/SettingsPage';

import LayoutAdmin from './pagesAdmin/componentsAdmin/LayoutAdmin';
import AdminDashboardPage from './pagesAdmin/pageAdmin/AdminDashboardPage';
import AdminEventsPage from './pagesAdmin/pageAdmin/AdminEventsPage';
import AdminProposalsPage from './pagesAdmin/pageAdmin/AdminProposalsPage';
import AdminReportsPage from './pagesAdmin/pageAdmin/AdminReportsPage';
import AdminSettingsPage from './pagesAdmin/pageAdmin/AdminSettingsPage';
import AdminAnnouncementsPage from './pagesAdmin/pageAdmin/AdminAnnouncementsPage';
import AdminAccountsPage from './pagesAdmin/pageAdmin/AdminAccountsPage';
import Maps from './pagesAdmin/pageAdmin/Maps';

import LoginPage from './auth/LoginPage';
import SignupPage from './auth/SignupPage';
import ForgotPasswordPage from './auth/ForgotPasswordPage';
import { getStoredUser, getRouteForRole } from './services/auth';

function PublicOnlyRoute({ children }) {
  const user = getStoredUser();
  if (!user?.role) return children;
  return <Navigate to={getRouteForRole(user.role)} replace />;
}

function ProtectedRoute({ allowedRoles, children }) {
  const location = useLocation();
  const user = getStoredUser();

  if (!user?.role) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getRouteForRole(user.role)} replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
      <Route path="/signup" element={<PublicOnlyRoute><SignupPage /></PublicOnlyRoute>} />
      <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPasswordPage /></PublicOnlyRoute>} />

      <Route
        path="/dashboard"
        element={<ProtectedRoute allowedRoles={['ssc', 'department']}><Layout><DashboardPage /></Layout></ProtectedRoute>}
      />
      <Route
        path="/announcements"
        element={<ProtectedRoute allowedRoles={['ssc', 'department', 'student']}><Layout><AnnouncementsPage /></Layout></ProtectedRoute>}
      />
      <Route
        path="/events"
        element={<ProtectedRoute allowedRoles={['ssc', 'department']}><Layout><EventsPage /></Layout></ProtectedRoute>}
      />
      <Route
        path="/proposals"
        element={<ProtectedRoute allowedRoles={['ssc', 'department']}><Layout><ProposalsPage /></Layout></ProtectedRoute>}
      />
      <Route
        path="/organizations"
        element={<ProtectedRoute allowedRoles={['ssc', 'department']}><Layout><OrganizationsPage /></Layout></ProtectedRoute>}
      />
      <Route
        path="/reports"
        element={<ProtectedRoute allowedRoles={['ssc', 'department']}><Layout><ReportsPage /></Layout></ProtectedRoute>}
      />
      <Route
        path="/settings"
        element={<ProtectedRoute allowedRoles={['ssc', 'department', 'student']}><Layout><SettingsPage /></Layout></ProtectedRoute>}
      />

      <Route
        path="/admin/dashboard"
        element={<ProtectedRoute allowedRoles={['administrator']}><LayoutAdmin><AdminDashboardPage /></LayoutAdmin></ProtectedRoute>}
      />
      <Route
        path="/admin/announcements"
        element={<ProtectedRoute allowedRoles={['administrator']}><LayoutAdmin><AdminAnnouncementsPage /></LayoutAdmin></ProtectedRoute>}
      />
      <Route
        path="/admin/events"
        element={<ProtectedRoute allowedRoles={['administrator']}><LayoutAdmin><AdminEventsPage /></LayoutAdmin></ProtectedRoute>}
      />
      <Route
        path="/admin/proposals"
        element={<ProtectedRoute allowedRoles={['administrator']}><LayoutAdmin><AdminProposalsPage /></LayoutAdmin></ProtectedRoute>}
      />
      <Route
        path="/admin/reports"
        element={<ProtectedRoute allowedRoles={['administrator']}><LayoutAdmin><AdminReportsPage /></LayoutAdmin></ProtectedRoute>}
      />
      <Route
        path="/admin/settings"
        element={<ProtectedRoute allowedRoles={['administrator']}><LayoutAdmin><AdminSettingsPage /></LayoutAdmin></ProtectedRoute>}
      />
      <Route
        path="/admin/accounts"
        element={<ProtectedRoute allowedRoles={['administrator']}><LayoutAdmin><AdminAccountsPage /></LayoutAdmin></ProtectedRoute>}
      />
      <Route
        path="/admin/maps"
        element={<ProtectedRoute allowedRoles={['administrator']}><LayoutAdmin><Maps /></LayoutAdmin></ProtectedRoute>}
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
