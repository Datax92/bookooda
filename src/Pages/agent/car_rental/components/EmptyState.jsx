import React from 'react';
import { Inbox, Car, Calendar, MessageSquare, Star, Users } from 'lucide-react';

const iconMap = {
  cars: Car,
  bookings: Calendar,
  messages: MessageSquare,
  reviews: Star,
  customers: Users,
  default: Inbox,
};

const EmptyState = ({ 
  type = 'default', 
  title, 
  description, 
  actionLabel, 
  onAction,
  icon: CustomIcon 
}) => {
  const Icon = CustomIcon || iconMap[type] || iconMap.default;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
        <Icon className="w-12 h-12 text-slate-400" />
      </div>
      
      <h3 className="text-xl font-bold text-slate-900 mb-2">
        {title || 'No items found'}
      </h3>
      
      <p className="text-slate-600 text-center max-w-md mb-6">
        {description || 'Get started by adding your first item.'}
      </p>
      
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
