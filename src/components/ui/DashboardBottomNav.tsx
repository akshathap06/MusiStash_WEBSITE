import React from 'react';
import { Home, Store, User, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DashboardBottomNavProps {
  activeTab: 'feed' | 'marketplace' | 'profile' | 'settings';
  onTabChange: (tab: 'feed' | 'marketplace' | 'profile' | 'settings') => void;
  className?: string;
}

export const DashboardBottomNav: React.FC<DashboardBottomNavProps> = ({
  activeTab,
  onTabChange,
  className = ''
}) => {
  const tabs = [
    {
      id: 'feed' as const,
      label: 'Feed',
      icon: Home,
      description: 'Social posts and updates'
    },
    {
      id: 'marketplace' as const,
      label: 'Marketplace',
      icon: Store,
      description: 'Buy and sell items'
    },
    {
      id: 'profile' as const,
      label: 'Profile',
      icon: User,
      description: 'Your profile and posts'
    },
    {
      id: 'settings' as const,
      label: 'Settings',
      icon: Settings,
      description: 'Account settings'
    }
  ];

  return (
    <div className={cn(
      "fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 z-50",
      className
    )}>
      <div className="flex items-center justify-around px-2 py-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <Button
              key={tab.id}
              variant="ghost"
              size="sm"
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex flex-col items-center justify-center h-16 w-16 rounded-lg transition-all duration-200",
                isActive
                  ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
              )}
            >
              <Icon className={cn(
                "h-5 w-5 mb-1",
                isActive ? "text-white" : ""
              )} />
              <span className={cn(
                "text-xs font-medium",
                isActive ? "text-white" : ""
              )}>
                {tab.label}
              </span>
            </Button>
          );
        })}
      </div>
      
      {/* Active tab indicator */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-purple-600" />
    </div>
  );
};
