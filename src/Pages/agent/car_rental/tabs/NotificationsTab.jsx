import React, { useState, useEffect } from 'react';
import {
  Bell, Calendar, DollarSign, Star, AlertTriangle, CheckCircle,
  Trash2, Check, Filter, Search
} from 'lucide-react';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { notificationsApi } from '../services/api';

const NotificationsTab = ({ userEmail, onToast }) => {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [typeFilter, setTypeFilter] = useState('all'); // all, booking, payment, review, alert

  useEffect(() => {
    loadNotifications();
  }, [userEmail]);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      let data = await notificationsApi.getAll(userEmail);
      
      // If no notifications exist, seed with initial data
      if (data.length === 0) {
        data = [
          {
            id: 'NOTIF-1',
            type: 'booking',
            title: 'New Booking Request',
            message: 'Muhammad Ahmed requested Toyota Corolla Altis for 3 days',
            time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            read: false,
            icon: 'calendar',
            color: 'blue',
          },
          {
            id: 'NOTIF-2',
            type: 'payment',
            title: 'Payment Received',
            message: 'PKR 51,000 has been credited to your account',
            time: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
            read: false,
            icon: 'dollar',
            color: 'emerald',
          },
          {
            id: 'NOTIF-3',
            type: 'review',
            title: 'New Review Received',
            message: 'Ali Hassan rated 5 stars for Toyota Corolla Altis',
            time: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            read: true,
            icon: 'star',
            color: 'amber',
          },
          {
            id: 'NOTIF-4',
            type: 'alert',
            title: 'Insurance Expiring Soon',
            message: 'Honda Civic insurance expires in 15 days',
            time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            read: true,
            icon: 'alert',
            color: 'rose',
          },
          {
            id: 'NOTIF-5',
            type: 'booking',
            title: 'Booking Completed',
            message: 'Ayesha Bibi completed trip with Kia Sportage',
            time: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            read: true,
            icon: 'check',
            color: 'emerald',
          },
        ];
        // Save to localStorage
        const key = userEmail ? `bookooda_notifications_${userEmail}` : 'bookooda_notifications_guest';
        localStorage.setItem(key, JSON.stringify(data));
      }
      
      setNotifications(data);
    } catch (error) {
      console.error('Failed to load notifications:', error);
      onToast?.('Failed to load notifications', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationsApi.markAsRead(id, userEmail);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error) {
      onToast?.('Failed to mark as read', 'error');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead(userEmail);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      onToast?.('All notifications marked as read', 'success');
    } catch (error) {
      onToast?.('Failed to mark all as read', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationsApi.delete(id, userEmail);
      setNotifications(prev => prev.filter(n => n.id !== id));
      onToast?.('Notification deleted', 'success');
    } catch (error) {
      onToast?.('Failed to delete notification', 'error');
    }
  };

  // Filter notifications
  const filteredNotifications = notifications.filter(notif => {
    const matchesReadFilter = 
      filter === 'all' ||
      (filter === 'unread' && !notif.read) ||
      (filter === 'read' && notif.read);
    
    const matchesTypeFilter = typeFilter === 'all' || notif.type === typeFilter;
    
    return matchesReadFilter && matchesTypeFilter;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const getIcon = (iconName) => {
    const icons = {
      calendar: Calendar,
      dollar: DollarSign,
      star: Star,
      alert: AlertTriangle,
      check: CheckCircle,
    };
    return icons[iconName] || Bell;
  };

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-600',
      emerald: 'bg-emerald-100 text-emerald-600',
      amber: 'bg-amber-100 text-amber-600',
      rose: 'bg-rose-100 text-rose-600',
    };
    return colors[color] || 'bg-slate-100 text-slate-600';
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return <LoadingState message="Loading notifications..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Notifications</h2>
          <p className="text-sm text-slate-600 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
          >
            Mark All as Read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-600">Status:</span>
          {['all', 'unread', 'read'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`
                px-4 py-2 rounded-lg text-sm font-medium transition-all
                ${filter === f
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'
                }
              `}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-600">Type:</span>
          {['all', 'booking', 'payment', 'review', 'alert'].map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`
                px-4 py-2 rounded-lg text-sm font-medium transition-all
                ${typeFilter === t
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'
                }
              `}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description={filter !== 'all' || typeFilter !== 'all'
            ? "No notifications match your filters."
            : "You're all caught up! No new notifications."}
        />
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notif) => {
            const Icon = getIcon(notif.icon);
            return (
              <div
                key={notif.id}
                className={`
                  bg-white rounded-xl border-2 p-4 transition-all hover:shadow-md
                  ${notif.read ? 'border-slate-200' : 'border-blue-300 bg-blue-50/30'}
                `}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`p-3 rounded-lg ${getColorClasses(notif.color)}`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900 mb-1">{notif.title}</h4>
                        <p className="text-sm text-slate-600">{notif.message}</p>
                        <p className="text-xs text-slate-500 mt-2">{formatTime(notif.time)}</p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        {!notif.read && (
                          <button
                            onClick={() => handleMarkAsRead(notif.id)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Mark as read"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(notif.id)}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default NotificationsTab;
