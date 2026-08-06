import React from 'react';
import {
  LayoutDashboard, Car, Calendar, BarChart3, DollarSign, MessageSquare,
  Star, UserCircle, Settings, Activity, Bell, Users, Shield
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, verificationStatus, notificationCount = 0 }) => {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'cars', label: 'Fleet', icon: Car },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
    { id: 'car-stats', label: 'Car Statistics', icon: BarChart3 },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'earnings', label: 'Earnings', icon: DollarSign },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: notificationCount },
    { id: 'activity', label: 'Activity Log', icon: Activity },
    { id: 'profile', label: 'Profile', icon: UserCircle },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Add verification item if not approved
  if (verificationStatus !== 'approved') {
    navItems.splice(1, 0, {
      id: 'verification',
      label: 'Verification',
      icon: Shield,
      highlight: true
    });
  }

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900">
          Book<span className="text-orange-500">ooda</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">Car Rental Partner</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium
                transition-all duration-200 relative
                ${isActive
                  ? 'bg-blue-50 text-blue-600 shadow-sm'
                  : item.highlight
                  ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }
              `}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
              
              {/* Badge for notifications */}
              {item.badge > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
              
              {/* Highlight indicator */}
              {item.highlight && (
                <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200">
        <div className="text-xs text-slate-500 text-center">
          © 2026 Bookooda
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
