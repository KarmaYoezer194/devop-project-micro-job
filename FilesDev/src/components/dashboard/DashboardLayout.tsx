import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { 
  Briefcase, 
  Home, 
  Search, 
  FileText, 
  DollarSign, 
  User, 
  HelpCircle,
  LogOut,
  Menu,
  X,
  Plus,
  Users,
  BarChart3,
  Settings
} from 'lucide-react';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  href: string;
}

const workerNavItems: NavItem[] = [
  { icon: <Home className="h-5 w-5" />, label: 'Dashboard', href: '/dashboard' },
  { icon: <Search className="h-5 w-5" />, label: 'Browse Jobs', href: '/dashboard/jobs' },
  { icon: <FileText className="h-5 w-5" />, label: 'My Applications', href: '/dashboard/applications' },
  { icon: <DollarSign className="h-5 w-5" />, label: 'Payments', href: '/dashboard/payments' },
  { icon: <User className="h-5 w-5" />, label: 'Profile', href: '/dashboard/profile' },
  { icon: <HelpCircle className="h-5 w-5" />, label: 'Help', href: '/dashboard/help' },
];

const providerNavItems: NavItem[] = [
  { icon: <Home className="h-5 w-5" />, label: 'Dashboard', href: '/dashboard' },
  { icon: <Plus className="h-5 w-5" />, label: 'Post Job', href: '/dashboard/post-job' },
  { icon: <Briefcase className="h-5 w-5" />, label: 'My Jobs', href: '/dashboard/my-jobs' },
  { icon: <Users className="h-5 w-5" />, label: 'Applications', href: '/dashboard/applications' },
  { icon: <DollarSign className="h-5 w-5" />, label: 'Payments', href: '/dashboard/payments' },
  { icon: <HelpCircle className="h-5 w-5" />, label: 'Help', href: '/dashboard/help' },
];

const adminNavItems: NavItem[] = [
  { icon: <Home className="h-5 w-5" />, label: 'Dashboard', href: '/dashboard' },
  { icon: <BarChart3 className="h-5 w-5" />, label: 'Admin Panel', href: '/dashboard/admin' },
  { icon: <Users className="h-5 w-5" />, label: 'Users', href: '/dashboard/users' },
  { icon: <Briefcase className="h-5 w-5" />, label: 'Jobs', href: '/dashboard/jobs' },
  { icon: <Settings className="h-5 w-5" />, label: 'Settings', href: '/dashboard/settings' },
];

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = user?.role === 'admin' 
    ? adminNavItems 
    : user?.role === 'provider' 
      ? providerNavItems 
      : workerNavItems;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background shadow-soft">
        <div className="flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-4">
            <button
              className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle menu"
            >
              {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            
            <Link to="/dashboard" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <Briefcase className="h-4.5 w-4.5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold text-foreground hidden sm:block">
                JobsForAll
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-foreground">{user?.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-semibold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`
          fixed inset-y-0 left-0 z-40 w-64 bg-background border-r border-border transform transition-transform duration-300 ease-in-out pt-16
          md:translate-x-0 md:static md:pt-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                    isActive
                      ? 'bg-secondary text-secondary-foreground shadow-soft'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-4 mt-4 border-t border-border">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
              >
                <LogOut className="h-5 w-5" />
                Log Out
              </button>
            </div>
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-foreground/20 z-30 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 min-h-[calc(100vh-4rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}
