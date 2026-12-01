import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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
  ChevronRight,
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
  const { user, db, logout, resetDemo } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNav = navItems.filter((item) => (user ? item.roles.includes(user.role) : false));
  const activeItem = visibleNav.find((item) => location.pathname.startsWith(item.to));

  const totalRecords = db
    ? db.farmers.length + db.farms.length + db.crops.length + db.batches.length
    : 0;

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
    <div className="min-h-screen bg-[#FAF8F5] lg:flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#0D2818]/50 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Botanical Forest Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col justify-between border-r border-[#1B432B]/70 bg-[#0D2818] text-stone-100 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex h-16 items-center justify-between border-b border-[#1B432B]/70 px-5">
            <Link to="/dashboard" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#10B981] text-white shadow-xs">
                <Leaf className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-base font-bold tracking-tight text-white">
                  TraceRoot
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#74917B]">
                  Preliminary MVP
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-md p-1 text-[#AFCEB6] hover:bg-[#1B432B] lg:hidden"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="px-5 pt-5 pb-2">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#74917B]">
              Operations
            </span>
          </div>

          <nav className="space-y-1 px-3" aria-label="Main navigation">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                      isActive
                        ? 'border-l-[3px] border-[#10B981] bg-[#10B981]/15 font-semibold text-[#10B981]'
                        : 'text-[#AFCEB6] hover:bg-[#1B432B]/50 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 p-4">
          <div className="rounded-xl border border-[#1E4D31] bg-[#133522] p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#6FFBBE]">Browser-Local MVP</span>
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#10B981]" />
            </div>
            <p className="font-tabular mt-1 text-[11px] text-[#AFCEB6]">
              Local Store: {totalRecords} Core Records
            </p>
            <div className="mt-3 flex items-center gap-2 border-t border-[#1E4D31] pt-2.5">
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[#6E3900]/40 bg-[#391B00] px-2.5 py-1.5 text-[11px] font-semibold text-[#FFDCC3] transition-colors hover:bg-[#6E3900]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Demo
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                aria-label="Sign Out"
                className="rounded-md p-1.5 text-[#AFCEB6] transition-colors hover:bg-[#1B432B] hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E7E5E0] bg-[#FAF8F5]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#424843] hover:bg-white lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-1.5 text-xs font-medium text-[#64748B] sm:flex">
              <span>Operations</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-semibold text-[#0B1C30]">
                {activeItem?.label ?? 'Workspace'}
              </span>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-1.5 rounded-full border border-[#D97706]/30 bg-[#FFDCC3]/40 px-2.5 py-0.5 sm:inline-flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D97706]" />
                <span className="text-[11px] font-semibold text-[#B45309]">Demo Mode</span>
              </div>
              <div className="hidden h-5 w-px bg-[#E7E5E0] sm:block" />
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0D2818] text-xs font-bold text-white">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold leading-tight text-[#0B1C30]">{user.name}</p>
                  <p className="text-[11px] text-[#64748B]">{user.organization || user.email}</p>
                </div>
                <Badge variant="success" className="capitalize">
                  {user.role}
                </Badge>
              </div>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
