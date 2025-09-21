import React from 'react';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from 'react-helmet-async';
import { Layout } from "@/components/Layout";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { MaintenanceMode, withMaintenanceMode } from "@/components/MaintenanceMode";
import { useMaintenanceMode } from "@/hooks/useSiteConfig";
import Index from "./pages/Index";
import Submit from "./pages/Submit";
import Dashboard from "./pages/Dashboard";
import PublicDashboardPage from "./pages/PublicDashboard";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import { OurStandardsPage } from "./pages/OurStandardsPage";
import NotFound from "./pages/NotFound";
import { ContentScannerAdmin } from "./components/admin/ContentScannerAdmin";
import { DonationPage } from "./pages/DonationPage";
import { ConfigManagement } from "./pages/ConfigManagement";

// Main App component with maintenance mode check
const AppContent = () => {
  const { isMaintenanceMode, loading } = useMaintenanceMode();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  if (isMaintenanceMode) {
    return <MaintenanceMode />;
  }
  
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/submit" element={<Submit />} />
        <Route path="/public" element={<PublicDashboardPage />} />
        <Route path="/donate" element={<DonationPage />} />
        <Route path="/standards" element={<OurStandardsPage />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        
        {/* Authentication routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        {/* User routes */}
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/settings" 
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } 
        />
        
        {/* Protected admin routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute adminOnly>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute adminOnly>
              <ContentScannerAdmin />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/config" 
          element={
            <ProtectedRoute adminOnly>
              <ConfigManagement />
            </ProtectedRoute>
          } 
        />
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
};

const App = () => (
  <HelmetProvider>
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  </HelmetProvider>
);

export default App;
