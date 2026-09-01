/**
 * MusiStash Internal Portal Layout
 * Sidebar navigation with dark theme
 */

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { 
  LayoutDashboard, 
  Users, 
  ListTodo, 
  CalendarDays, 
  Calendar,
  UserCircle, 
  DollarSign, 
  Building2,
  StickyNote,
  MessageSquare,
  FolderOpen,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  Shield,
  Crown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface InternalLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { path: '/internal/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/internal/team', label: 'Team', icon: Users },
  { path: '/internal/tasks', label: 'Tasks', icon: ListTodo },
  { path: '/internal/timeline', label: 'Timeline', icon: CalendarDays },
  { path: '/internal/calendar', label: 'Calendar', icon: Calendar },
  { path: '/internal/contacts', label: 'Contacts CRM', icon: UserCircle },
  { path: '/internal/funding', label: 'Funding', icon: DollarSign },
  { path: '/internal/companies', label: 'Reference Companies', icon: Building2 },
  { path: '/internal/notes', label: 'Notes', icon: StickyNote },
  { path: '/internal/templates', label: 'Templates', icon: MessageSquare },
  { path: '/internal/documents', label: 'Documents', icon: FolderOpen },
];

const adminNavItems = [
  { path: '/internal/employees', label: 'Manage Employees', icon: Shield },
];

const InternalLayout: React.FC<InternalLayoutProps> = ({ children }) => {
  const { employee, logout, isCEO, isAdmin } = useInternalAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/internal/login');
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const NavLink = ({ item }: { item: typeof navItems[0] }) => {
    const isActive = location.pathname === item.path;
    const Icon = item.icon;

    return (
      <Link
        to={item.path}
        onClick={() => setMobileMenuOpen(false)}
        className={cn(
          "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
          isActive 
            ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" 
            : "text-gray-400 hover:text-white hover:bg-gray-800/50"
        )}
      >
        <Icon className={cn(
          "w-5 h-5 flex-shrink-0 transition-colors",
          isActive ? "text-cyan-400" : "text-gray-500 group-hover:text-cyan-400"
        )} />
        {!sidebarCollapsed && (
          <span className="font-medium">{item.label}</span>
        )}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-black flex">
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden lg:flex flex-col bg-gray-900/50 border-r border-gray-800/50 transition-all duration-300",
        sidebarCollapsed ? "w-20" : "w-64"
      )}>
        {/* Logo */}
        <div className="p-6 border-b border-gray-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
              <img 
                src="/assets/MSFINALPNG.png" 
                alt="MusiStash" 
                className="w-full h-full object-cover"
              />
            </div>
            {!sidebarCollapsed && (
              <div>
                <h1 className="font-bold text-white">MusiStash</h1>
                <p className="text-xs text-cyan-400">Internal Portal</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <NavLink key={item.path} item={item} />
          ))}
          
          {/* Admin Section */}
          {isAdmin && (
            <>
              <div className="pt-4 pb-2">
                {!sidebarCollapsed && (
                  <p className="px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Admin</p>
                )}
              </div>
              {adminNavItems.map(item => (
                <NavLink key={item.path} item={item} />
              ))}
            </>
          )}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-800/50">
          <div className={cn(
            "flex items-center gap-3 p-3 rounded-lg bg-gray-800/30",
            sidebarCollapsed && "justify-center"
          )}>
            <Avatar className="w-10 h-10 border-2 border-cyan-500/30">
              <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-teal-600 text-white text-sm font-semibold">
                {employee?.name ? getInitials(employee.name) : '??'}
              </AvatarFallback>
            </Avatar>
            {!sidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate flex items-center gap-1">
                  {employee?.name}
                  {isCEO && <Crown className="w-3 h-3 text-yellow-500" />}
                </p>
                <p className="text-xs text-gray-500 truncate capitalize">{employee?.role}</p>
              </div>
            )}
          </div>
          
          <Button
            variant="ghost"
            onClick={handleLogout}
            className={cn(
              "w-full mt-3 text-gray-400 hover:text-red-400 hover:bg-red-500/10",
              sidebarCollapsed && "p-2"
            )}
          >
            <LogOut className="w-4 h-4" />
            {!sidebarCollapsed && <span className="ml-2">Sign Out</span>}
          </Button>
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="absolute top-6 -right-3 w-6 h-6 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400 hover:text-white transition-colors hidden lg:flex"
        >
          <ChevronLeft className={cn(
            "w-4 h-4 transition-transform",
            sidebarCollapsed && "rotate-180"
          )} />
        </button>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-xl border-b border-gray-800/50 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden">
              <img 
                src="/assets/MSFINALPNG.png" 
                alt="MusiStash" 
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-bold text-white">MusiStash Internal</span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-gray-400 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/90 backdrop-blur-xl pt-16">
          <nav className="p-4 space-y-1">
            {navItems.map(item => (
              <NavLink key={item.path} item={item} />
            ))}
            {isAdmin && (
              <>
                <div className="pt-4 pb-2">
                  <p className="px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Admin</p>
                </div>
                {adminNavItems.map(item => (
                  <NavLink key={item.path} item={item} />
                ))}
              </>
            )}
          </nav>
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800/50">
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="w-full text-gray-400 hover:text-red-400 hover:bg-red-500/10"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:overflow-y-auto">
        <div className="lg:p-8 p-4 pt-20 lg:pt-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default InternalLayout;

