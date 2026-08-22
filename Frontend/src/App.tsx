import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { RoleGuard } from './components/RoleGuard';

// Layouts
import { MainLayout } from './layouts/MainLayout';
import { AuthLayout } from './layouts/AuthLayout';

// Public Pages
import { LoginPage } from './pages/LoginPage';
import { AccessDeniedPage } from './pages/AccessDeniedPage';

// Dashboard & Reports
import { DashboardPage } from './pages/DashboardPage';
import { ReportsPage } from './pages/ReportsPage';

// Grievances
import { GrievanceDashboardPage } from './pages/grievances/GrievanceDashboardPage';
import { RaiseGrievancePage } from './pages/grievances/RaiseGrievancePage';
import { MyGrievancesPage } from './pages/grievances/MyGrievancesPage';
import { HRReviewGrievancesPage } from './pages/grievances/HRReviewGrievancesPage';
import { GrievanceDetailPage } from './pages/grievances/GrievanceDetailPage';

// Fraud
import { FraudDashboardPage } from './pages/fraud/FraudDashboardPage';
import { RaiseFraudPage } from './pages/fraud/RaiseFraudPage';
import { MyFraudsPage } from './pages/fraud/MyFraudsPage';
import { FraudReviewPage } from './pages/fraud/FraudReviewPage';
import { FraudDetailPage } from './pages/fraud/FraudDetailPage';

// Incidents
import { IncidentDashboardPage } from './pages/incidents/IncidentDashboardPage';
import { RaiseIncidentPage } from './pages/incidents/RaiseIncidentPage';
import { MyIncidentsPage } from './pages/incidents/MyIncidentsPage';
import { IncidentReviewPage } from './pages/incidents/IncidentReviewPage';
import { IncidentDetailPage } from './pages/incidents/IncidentDetailPage';

// Conflicts of Interest
import { ConflictDashboardPage } from './pages/conflicts/ConflictDashboardPage';
import { RaiseConflictPage } from './pages/conflicts/RaiseConflictPage';
import { MyConflictsPage } from './pages/conflicts/MyConflictsPage';
import { ConflictReviewPage } from './pages/conflicts/ConflictReviewPage';
import { ConflictDetailPage } from './pages/conflicts/ConflictDetailPage';

// Vendors
import { VendorManagePage } from './pages/vendors/VendorManagePage';
import { VendorListPage } from './pages/vendors/VendorListPage';
import { VendorReviewPage } from './pages/vendors/VendorReviewPage';
import { VendorDetailPage } from './pages/vendors/VendorDetailPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
            </Route>

            {/* Protected Routes */}
            <Route
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/access-denied" element={<AccessDeniedPage />} />
              <Route path="/reports" element={<ReportsPage />} />

              {/* 1. Grievance Routes */}
              <Route path="/grievances" element={<GrievanceDashboardPage />} />
              <Route path="/grievances/raise" element={<RaiseGrievancePage />} />
              <Route path="/grievances/my" element={<MyGrievancesPage />} />
              <Route
                path="/grievances/review"
                element={
                  <RoleGuard allowedRoles={['HR', 'Admin']}>
                    <HRReviewGrievancesPage />
                  </RoleGuard>
                }
              />
              <Route path="/grievances/:id" element={<GrievanceDetailPage />} />

              {/* 2. Fraud Routes */}
              <Route path="/fraud" element={<FraudDashboardPage />} />
              <Route path="/fraud/raise" element={<RaiseFraudPage />} />
              <Route path="/fraud/my" element={<MyFraudsPage />} />
              <Route
                path="/fraud/review"
                element={
                  <RoleGuard allowedRoles={['Compliance Officer', 'Admin']}>
                    <FraudReviewPage />
                  </RoleGuard>
                }
              />
              <Route path="/fraud/:id" element={<FraudDetailPage />} />

              {/* 3. Incident Routes */}
              <Route path="/incidents" element={<IncidentDashboardPage />} />
              <Route path="/incidents/raise" element={<RaiseIncidentPage />} />
              <Route path="/incidents/my" element={<MyIncidentsPage />} />
              <Route
                path="/incidents/review"
                element={
                  <RoleGuard allowedRoles={['Safety Officer', 'Admin']}>
                    <IncidentReviewPage />
                  </RoleGuard>
                }
              />
              <Route path="/incidents/:id" element={<IncidentDetailPage />} />

              {/* 4. Conflict Routes */}
              <Route path="/conflicts" element={<ConflictDashboardPage />} />
              <Route path="/conflicts/raise" element={<RaiseConflictPage />} />
              <Route path="/conflicts/my" element={<MyConflictsPage />} />
              <Route
                path="/conflicts/review"
                element={
                  <RoleGuard allowedRoles={['Compliance Officer', 'Admin']}>
                    <ConflictReviewPage />
                  </RoleGuard>
                }
              />
              <Route path="/conflicts/:id" element={<ConflictDetailPage />} />

              {/* 5. Vendor Routes */}
              <Route path="/vendors" element={<Navigate to="/vendors/list" replace />} />
              <Route
                path="/vendors/manage"
                element={
                  <RoleGuard allowedRoles={['Vendor Manager', 'Admin']}>
                    <VendorManagePage />
                  </RoleGuard>
                }
              />
              <Route
                path="/vendors/list"
                element={
                  <RoleGuard allowedRoles={['Vendor Manager', 'Admin']}>
                    <VendorListPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/vendors/review"
                element={
                  <RoleGuard allowedRoles={['Procurement Officer', 'Admin']}>
                    <VendorReviewPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/vendors/:id"
                element={
                  <RoleGuard allowedRoles={['Vendor Manager', 'Procurement Officer', 'Admin']}>
                    <VendorDetailPage />
                  </RoleGuard>
                }
              />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;
