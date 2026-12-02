import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import { getRoleHomePath, useAuth } from '../context/authConfig';

import HomePage from '../pages/public/HomePage';
import AboutPage from '../pages/public/AboutPage';
import ServicesPage from '../pages/public/ServicesPage';
import ServiceDetailsPage from '../pages/public/ServiceDetailsPage';
import SchemesPage from '../pages/public/SchemesPage';
import SchemeDetailsPage from '../pages/public/SchemeDetailsPage';
import SchemeRecommenderPage from '../pages/public/SchemeRecommenderPage';
import FaqsPage from '../pages/public/FaqsPage';
import ContactPage from '../pages/public/ContactPage';

import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';

import CitizenDashboardPage from '../pages/citizen/CitizenDashboardPage';
import ProfilePage from '../pages/citizen/ProfilePage';
import MyApplicationsPage from '../pages/citizen/MyApplicationsPage';
import ApplicationDetailsPage from '../pages/citizen/ApplicationDetailsPage';
import ApplyServicePage from '../pages/citizen/ApplyServicePage';
import DocumentsPage from '../pages/citizen/DocumentsPage';
import AppointmentsPage from '../pages/citizen/AppointmentsPage';
import NotificationsPage from '../pages/citizen/NotificationsPage';
import AiAssistantPage from '../pages/citizen/AiAssistantPage';

import OfficerDashboardPage from '../pages/officer/OfficerDashboardPage';
import OfficerApplicationReviewPage from '../pages/officer/OfficerApplicationReviewPage';
import OfficerAppointmentsPage from '../pages/officer/OfficerAppointmentsPage';
import OfficerNotificationsPage from '../pages/officer/OfficerNotificationsPage';

import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import UserManagementPage from '../pages/admin/UserManagementPage';
import ServiceManagementPage from '../pages/admin/ServiceManagementPage';
import SchemeManagementPage from '../pages/admin/SchemeManagementPage';
import AdminApplicationsPage from '../pages/admin/AdminApplicationsPage';
import AdminAnnouncementsPage from '../pages/admin/AdminAnnouncementsPage';
import AnalyticsPage from '../pages/admin/AnalyticsPage';
import AdminReportsPage from '../pages/admin/AdminReportsPage';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage';

import NotFoundPage from '../pages/NotFoundPage';

function RootEntryRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }
  return <Navigate to="/login" replace />;
}

/**
 * Centralized React Router configuration opening on Login and protecting role workspaces.
 */
export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootEntryRedirect />} />

        {/* Shell B: Authentication (Default Entry Screen) */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Shell A: Public E-Governance Portal */}
        <Route element={<PublicLayout />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:id" element={<ServiceDetailsPage />} />
          <Route path="/schemes" element={<SchemesPage />} />
          <Route path="/schemes/recommend" element={<SchemeRecommenderPage />} />
          <Route path="/schemes/:id" element={<SchemeDetailsPage />} />
          <Route path="/ai-assistant" element={<AiAssistantPage />} />
          <Route path="/faqs" element={<FaqsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Shell C: Protected Citizen Workspace */}
        <Route
          path="/citizen"
          element={
            <ProtectedRoute allowedRoles={['citizen']}>
              <DashboardLayout role="citizen" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<CitizenDashboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="applications" element={<MyApplicationsPage />} />
          <Route path="applications/:id" element={<ApplicationDetailsPage />} />
          <Route path="apply/:serviceId" element={<ApplyServicePage />} />
          <Route path="documents" element={<DocumentsPage />} />
          <Route path="appointments" element={<AppointmentsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="ai-assistant" element={<AiAssistantPage />} />
        </Route>

        {/* Shell C: Protected Government Officer Workspace */}
        <Route
          path="/officer"
          element={
            <ProtectedRoute allowedRoles={['officer']}>
              <DashboardLayout role="officer" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<OfficerDashboardPage />} />
          <Route path="applications/:id" element={<OfficerApplicationReviewPage />} />
          <Route path="appointments" element={<OfficerAppointmentsPage />} />
          <Route path="notifications" element={<OfficerNotificationsPage />} />
        </Route>

        {/* Shell C: Protected Administrator Workspace */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <DashboardLayout role="admin" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="users" element={<UserManagementPage />} />
          <Route path="services" element={<ServiceManagementPage />} />
          <Route path="schemes" element={<SchemeManagementPage />} />
          <Route path="applications" element={<AdminApplicationsPage />} />
          <Route path="announcements" element={<AdminAnnouncementsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
