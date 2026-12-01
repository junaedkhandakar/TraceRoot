import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Sprout,
  Store,
  QrCode,
  Landmark,
  LogOut,
  Menu,
  X,
  RotateCcw,
  Leaf,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Badge } from '@/components/ui/Badge';
import { UserRole } from '@/types/domain';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'farmer', 'buyer'] },
  { to: '/farmers', label: 'Farmers & Farms', icon: Users, roles: ['admin', 'farmer'] },
  { to: '/crops', label: 'Crops & Activities', icon: Sprout, roles: ['admin', 'farmer'] },
  { to: '/marketplace', label: 'Buyer Marketplace', icon: Store, roles: ['admin', 'farmer', 'buyer'] },
  { to: '/traceability', label: 'QR Traceability', icon: QrCode, roles: ['admin', 'farmer', 'buyer'] },
  { to: '/financing', label: 'Financing', icon: Landmark, roles: ['admin', 'farmer'] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout, resetDemo } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNav = navItems.filter((item) => (user ? item.roles.includes(user.role) : false));

  const handleLogout = () => {
    logout();
    showToast('Signed out of TraceRoot.');
    navigate('/login');
  };

  const handleResetDemo = async () => {
    await resetDemo();
    showToast('Demo dataset restored to initial state.');
  };

  return (
    <div className="min-h-screen bg-stone-50 lg:flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-stone-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-stone-200 bg-emerald-950 text-stone-100 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-emerald-900 px-5">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-white">TraceRoot</span>
              <span className="block text-[10px] font-medium uppercase tracking-wider text-emerald-300">
                Preliminary MVP
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-md p-1 text-emerald-200 hover:bg-emerald-900 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-emerald-100/80 hover:bg-emerald-900/70 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-emerald-900 p-4 space-y-3">
          <div className="rounded-lg bg-emerald-900/60 p-3 text-xs text-emerald-100">
            <p className="font-semibold text-white">Browser-Local MVP</p>
            <p className="mt-0.5 text-emerald-200/80">
              Data is stored locally in your browser. Demo records are badged.
            </p>
            <button
              type="button"
              onClick={handleResetDemo}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-900"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-stone-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden text-xs font-medium text-stone-500 sm:inline">
              Agricultural Digitization, Market Connectivity & Traceability
            </span>
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold text-stone-900">{user.name}</p>
                <p className="text-xs text-stone-500">{user.organization || user.email}</p>
              </div>
              <Badge variant="success" className="capitalize">
                {user.role}
              </Badge>
            </div>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
