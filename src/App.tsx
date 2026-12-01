import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { FarmersPage } from '@/pages/FarmersPage';
import { CropsPage } from '@/pages/CropsPage';
import { MarketplacePage } from '@/pages/MarketplacePage';
import { TraceabilityPage } from '@/pages/TraceabilityPage';
import { PublicTracePage } from '@/pages/PublicTracePage';
import { FinancingPage } from '@/pages/FinancingPage';

function WithShell({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

export function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <LanguageProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/trace/:batchId" element={<PublicTracePage />} />

                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <WithShell>
                        <DashboardPage />
                      </WithShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/farmers"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'farmer']}>
                      <WithShell>
                        <FarmersPage />
                      </WithShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/crops"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'farmer']}>
                      <WithShell>
                        <CropsPage />
                      </WithShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/marketplace"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'farmer', 'buyer']}>
                      <WithShell>
                        <MarketplacePage />
                      </WithShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/traceability"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'farmer', 'buyer']}>
                      <WithShell>
                        <TraceabilityPage />
                      </WithShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/financing"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'farmer']}>
                      <WithShell>
                        <FinancingPage />
                      </WithShell>
                    </ProtectedRoute>
                  }
                />

                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </BrowserRouter>
          </LanguageProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
