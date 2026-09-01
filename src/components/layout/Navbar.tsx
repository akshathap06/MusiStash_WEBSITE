
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { X, Menu, User, LogOut, LayoutDashboard, ChevronRight } from 'lucide-react';
import { cn } from "@/lib/utils";
import { useAuth } from '@/hooks/useAuth';

// Stats for the scrolling ticker
const stats = [
  "25+ Artists Onboarded",
  "1.7M+ Combined Streams",
  "10K+ Monthly Listener Artists",
  "Major Label Connections",
  "Grammy-Nominated Collaborators",
  "Donda 2 Contributors",
  "Soft Launch August 2024",
];

const Navbar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  // Body scroll lock when sidebar is open
  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isSidebarOpen]);

  const handleLogout = () => {
    logout();
    setIsSidebarOpen(false);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const navLinks = [
    { title: 'MusiStash AI', href: '/ai-analysis', highlight: true },
    { title: 'Training Portal', href: '/training-portal' },
    { title: 'Browse Artists', href: '/browse-artists' },
    { title: 'Platform', href: '/how-it-works' },
    { title: 'Features', href: '/services' },
    { title: 'Company', href: '/about' },
    { title: 'Legal', href: '/terms' },
  ];

  const subLinks = {
    Platform: [
      { title: 'How It Works', href: '/how-it-works' },
      { title: 'Discover Projects', href: '/discover-projects' },
      { title: 'Artist Feuds', href: '/artist-feuds' },
    ],
    Features: [
      { title: 'Our Features', href: '/services' },
      { title: 'Investment Tools', href: '/investment-tools' },
      { title: 'Artist Services', href: '/artist-services' },
    ],
    Company: [
      { title: 'About Us', href: '/about' },
      { title: 'Contact', href: '/contact' },
      { title: 'Blog', href: '/blog' },
    ],
    Legal: [
      { title: 'Terms of Service', href: '/terms' },
      { title: 'Privacy Policy', href: '/privacy' },
      { title: 'Cookie Policy', href: '/cookies' },
    ],
  };

  return (
    <>
      {/* Main Header - Minimal */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-black">
        <div className="w-full px-6 lg:px-10">
          <nav className="flex h-16 items-center justify-between max-w-[1400px] mx-auto">
            {/* Logo - Left Side */}
            <Link to="/" className="group flex items-center flex-shrink-0">
              <img 
                src="/assets/MSFINALPNG.png" 
                alt="MusiStash Logo" 
                className="h-10 w-auto transition-transform duration-200 group-hover:scale-105"
              />
            </Link>

            {/* Stats Ticker - Center */}
            <div className="flex-1 mx-6 overflow-hidden hidden sm:block">
              <div className="relative overflow-hidden">
                <div className="animate-marquee-slow whitespace-nowrap flex">
                  {/* First set of stats */}
                  {stats.map((stat, index) => (
                    <span key={`stat-1-${index}`} className="mx-6 text-xs text-gray-500 flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-blue-500"></span>
                      {stat}
                    </span>
                  ))}
                  {/* Duplicate for seamless loop */}
                  {stats.map((stat, index) => (
                    <span key={`stat-2-${index}`} className="mx-6 text-xs text-gray-500 flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-blue-500"></span>
                      {stat}
                    </span>
                  ))}
                  {/* Triple for longer screens */}
                  {stats.map((stat, index) => (
                    <span key={`stat-3-${index}`} className="mx-6 text-xs text-gray-500 flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-blue-500"></span>
                      {stat}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Hamburger Menu Button - Right Side */}
            <button 
              onClick={toggleSidebar}
              className="relative w-10 h-10 flex flex-col items-center justify-center gap-1.5 group flex-shrink-0"
              aria-label="Open menu"
            >
              <span className={cn(
                "w-6 h-0.5 bg-white transition-all duration-300 ease-out",
                isSidebarOpen ? "rotate-45 translate-y-2" : "group-hover:w-5"
              )} />
              <span className={cn(
                "w-6 h-0.5 bg-white transition-all duration-300 ease-out",
                isSidebarOpen ? "opacity-0 scale-0" : "group-hover:w-7"
              )} />
              <span className={cn(
                "w-6 h-0.5 bg-white transition-all duration-300 ease-out",
                isSidebarOpen ? "-rotate-45 -translate-y-2" : "group-hover:w-4"
              )} />
            </button>
          </nav>
        </div>
      </header>

      {/* Sidebar Overlay */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] transition-opacity duration-500",
          isSidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={closeSidebar}
      />

      {/* Animated Sidebar */}
      <aside 
        className={cn(
          "fixed top-0 right-0 h-full w-full md:w-[420px] bg-[#0a0a0f] z-[101] transition-transform duration-500 ease-out",
          isSidebarOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Sidebar Header */}
        <div className="flex justify-between items-center p-6 border-b border-white/5">
          <span className="text-lg font-semibold text-white">Menu</span>
          <button
            onClick={closeSidebar}
            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all duration-300 hover:rotate-90"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Sidebar Content */}
        <div className="flex flex-col h-[calc(100%-80px)] overflow-y-auto">
          {/* Auth Section */}
          <div className="p-6 border-b border-white/5">
            {isAuthenticated && user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <img
                    className="h-12 w-12 rounded-full object-cover ring-2 ring-blue-500/50"
                    src={user.avatar || '/placeholder.svg'}
                    alt={user.name}
                  />
                  <div>
                    <p className="font-medium text-white">{user.name}</p>
                    <p className="text-sm text-gray-400">{user.email}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Link to="/dashboard" onClick={closeSidebar} className="flex-1">
                    <Button variant="outline" className="w-full border-blue-500/30 text-blue-400 hover:bg-blue-500/10">
                      <LayoutDashboard className="w-4 h-4 mr-2" />
                      Dashboard
                    </Button>
                  </Link>
                  <Button 
                    variant="outline" 
                    onClick={handleLogout}
                    className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex gap-3">
                <Link to="/login" onClick={closeSidebar} className="flex-1">
                  <Button variant="outline" className="w-full border-white/10 text-white hover:bg-white/5">
                    Log In
                  </Button>
                </Link>
                <Link to="/register" onClick={closeSidebar} className="flex-1">
                  <Button className="w-full bg-blue-500 hover:bg-blue-400 text-white">
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 p-6">
            <ul className="space-y-2">
              {navLinks.map((link, index) => (
                <li 
                  key={link.href}
                  style={{ 
                    animationDelay: isSidebarOpen ? `${index * 50}ms` : '0ms',
                  }}
                  className={cn(
                    "transform transition-all duration-500",
                    isSidebarOpen ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"
                  )}
                >
                  {link.highlight ? (
                    <Link
                      to={link.href}
                      onClick={closeSidebar}
                      className="flex items-center justify-between py-4 px-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 font-medium hover:bg-blue-500/20 transition-all duration-300 group"
                    >
                      <span>{link.title}</span>
                      <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  ) : (
                    <div className="py-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4">
                        {link.title}
                      </span>
                      <ul className="mt-2 space-y-1">
                        {subLinks[link.title as keyof typeof subLinks]?.map((subLink) => (
                          <li key={subLink.href}>
                            <Link
                              to={subLink.href}
                              onClick={closeSidebar}
                              className="flex items-center justify-between py-3 px-4 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-200 group"
                            >
                              <span>{subLink.title}</span>
                              <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer */}
          <div className="p-6 border-t border-white/5">
            <p className="text-xs text-gray-500 text-center">
              © {new Date().getFullYear()} MusiStash. All rights reserved.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Navbar;
