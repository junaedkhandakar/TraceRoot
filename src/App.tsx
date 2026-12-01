import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { useAuth } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { FarmersPage } from '@/pages/FarmersPage';
import { MyFarmPage } from '@/pages/MyFarmPage';
import { CropsPage } from '@/pages/CropsPage';
import { SellPage } from '@/pages/SellPage';
import { MarketplacePage } from '@/pages/MarketplacePage';
import { TraceabilityPage } from '@/pages/TraceabilityPage';
import { PublicTracePage } from '@/pages/PublicTracePage';
import { FinancingPage } from '@/pages/FinancingPage';
import { HelpPage } from '@/pages/HelpPage';

function WithShell({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

/**
 * Farmers get the dedicated mobile screens; admin and buyer keep the
 * desktop-oriented management views.
 */
export function FarmerRoute({
  children,
  farmer,
}: {
  children: React.ReactNode;
  farmer: React.ReactNode;
}) {
  const { user } = useAuth();
  if (user?.role === 'farmer') return <>{farmer}</>;
  return <>{children}</>;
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
                        <FarmerRoute farmer={<MyFarmPage />}>
                          <FarmersPage />
                        </FarmerRoute>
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
                        <FarmerRoute farmer={<SellPage />}>
                          <MarketplacePage />
                        </FarmerRoute>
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

                <Route
                  path="/help"
                  element={
                    <ProtectedRoute>
                      <WithShell>
                        <HelpPage />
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
