import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { queryClient } from './lib/queryClient';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import PageContainer from './components/common/PageContainer';
import SectionHeader from './components/common/SectionHeader';

// Public Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';

// Client Pages
import Overview from './app/client/Overview';
import Roadmap from './app/client/Roadmap';
import Setup from './app/client/Setup';
import Payments from './app/client/Payments';
import Chat from './app/client/Chat';
import Services from './app/client/Services';
import WhiteLabel from './app/client/WhiteLabel';
import AIAgent from './app/client/AIAgent';
import Settings from './app/client/Settings';

// Admin Pages
import AdminDashboard from './app/admin/AdminDashboard';
import UserApprovals from './app/admin/UserApprovals';
import ClientList from './app/admin/ClientList';
import ProjectManagement from './app/admin/ProjectManagement';
import DailyUpdates from './app/admin/DailyUpdates';
import Requests from './app/admin/Requests';
import AdminSettings from './app/admin/AdminSettings';


// Layout Wrappers
const ClientLayoutWrapper = () => (
  <ProtectedRoute requiredRole="client">
    <MainLayout mode="client">
      <Outlet />
    </MainLayout>
  </ProtectedRoute>
);

const AdminLayoutWrapper = () => (
  <ProtectedRoute requiredRole="admin">
    <MainLayout mode="admin">
      <Outlet />
    </MainLayout>
  </ProtectedRoute>
);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster position="top-right" richColors />
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Client Routes */}
            <Route element={<ClientLayoutWrapper />}>
              <Route path="/dashboard" element={<Overview />} />
              <Route path="/projects" element={<Setup />} />
              <Route path="/roadmap" element={<Roadmap />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/services" element={<Services />} />
              <Route path="/white-label" element={<WhiteLabel />} />
              <Route path="/agent" element={<AIAgent />} />
              <Route path="/settings" element={<Settings />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayoutWrapper />}>
              <Route index element={<AdminDashboard />} />
              <Route path="approvals" element={<UserApprovals />} />
              <Route path="clients" element={<ClientList />} />
              <Route path="projects" element={<ProjectManagement />} />
              <Route path="updates" element={<DailyUpdates />} />
              <Route path="requests" element={<Requests />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
