import React, { Suspense, lazy } from 'react';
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

// Route-level code splitting keeps the first paint small. A farmer on a
// low-end Android handset should not download the admin console.
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const FarmersPage = lazy(() =>
  import('@/pages/FarmersPage').then((m) => ({ default: m.FarmersPage })),
);
const MyFarmPage = lazy(() =>
  import('@/pages/MyFarmPage').then((m) => ({ default: m.MyFarmPage })),
);
const CropsPage = lazy(() =>
  import('@/pages/CropsPage').then((m) => ({ default: m.CropsPage })),
);
const SellPage = lazy(() =>
  import('@/pages/SellPage').then((m) => ({ default: m.SellPage })),
);
const MarketplacePage = lazy(() =>
  import('@/pages/MarketplacePage').then((m) => ({ default: m.MarketplacePage })),
);
const TraceabilityPage = lazy(() =>
  import('@/pages/TraceabilityPage').then((m) => ({ default: m.TraceabilityPage })),
);
const PublicTracePage = lazy(() =>
  import('@/pages/PublicTracePage').then((m) => ({ default: m.PublicTracePage })),
);
const FinancingPage = lazy(() =>
  import('@/pages/FinancingPage').then((m) => ({ default: m.FinancingPage })),
);
const HelpPage = lazy(() =>
  import('@/pages/HelpPage').then((m) => ({ default: m.HelpPage })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-surface" role="status">
      <span
        className="h-8 w-8 animate-spin rounded-full border-2 border-primary-container border-t-transparent"
        aria-hidden="true"
      />
      <span className="sr-only">Loading</span>
    </div>
  );
}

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
              <Suspense fallback={<RouteFallback />}>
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
              </Suspense>
            </BrowserRouter>
          </LanguageProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
