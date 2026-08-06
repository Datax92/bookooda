import React, { useState, useEffect } from 'react';
import {
  Activity, Calendar, Car, Check, DollarSign, Star, Filter, Download
} from 'lucide-react';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { activityApi } from '../services/api';

const ActivityTab = ({ userEmail, onToast }) => {
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState([]);
  const [filter, setFilter] = useState('all'); // all, booking, car, payment, review

  useEffect(() => {
    loadActivities();
  }, [userEmail]);

  const loadActivities = async () => {
    setLoading(true);
    try {
      let data = await activityApi.getAll(userEmail);
      
      // If no activities exist, seed with initial data
      if (data.length === 0) {
        data = [
          {
            id: 'ACT-1',
            action: 'Booking Approved',
            detail: 'Booking REQ-102 for Ayesha Bibi approved',
            time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            icon: 'check',
            color: 'emerald',
            type: 'booking',
          },
          {
            id: 'ACT-2',
            action: 'New Booking Request',
            detail: 'Muhammad Ahmed requested Toyota Corolla Altis',
            time: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
            icon: 'calendar',
            color: 'blue',
            type: 'booking',
          },
          {
            id: 'ACT-3',
            action: 'Vehicle Added',
            detail: 'Kia Sportage AWD added to fleet',
            time: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            icon: 'car',
            color: 'indigo',
            type: 'car',
          },
          {
            id: 'ACT-4',
            action: 'Review Received',
            detail: 'Ali Hassan rated 5 stars for Toyota Corolla',
            time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            icon: 'star',
            color: 'amber',
            type: 'review',
          },
          {
            id: 'ACT-5',
            action: 'Payout Processed',
            detail: 'PKR 51,000 disbursed to HBL account',
            time: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            icon: 'wallet',
            color: 'emerald',
            type: 'payment',
          },
          {
            id: 'ACT-6',
            action: 'Booking Completed',
            detail: 'REQ-103 completed, Zainab Fatima returned Honda Civic',
            time: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            icon: 'check',
            color: 'blue',
            type: 'booking',
          },
          {
            id: 'ACT-7',
            action: 'Car Status Changed',
            detail: 'Toyota Corolla Altis status changed to Maintenance',
            time: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            icon: 'car',
            color: 'amber',
            type: 'car',
          },
          {
            id: 'ACT-8',
            action: 'Booking Rejected',
            detail: 'Booking REQ-105 rejected due to unavailability',
            time: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
            icon: 'calendar',
            color: 'rose',
            type: 'booking',
          },
        ];
        // Save to localStorage
        const key = userEmail ? `bookooda_activity_${userEmail}` : 'bookooda_activity_guest';
        localStorage.setItem(key, JSON.stringify(data));
      }
      
      setActivities(data);
    } catch (error) {
      console.error('Failed to load activities:', error);
      onToast?.('Failed to load activity log', 'error');
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    const headers = ['Activity ID', 'Action', 'Detail', 'Time', 'Type'];
    const rows = filteredActivities.map(a => [
      a.id,
      a.action,
      a.detail,
      formatTime(a.time),
      a.type,
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `activity_log_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onToast?.('Activity log exported successfully', 'success');
  };

  // Filter activities
  const filteredActivities = activities.filter(activity =>
    filter === 'all' || activity.type === filter
  );

  const getIcon = (iconName) => {
    const icons = {
      check: Check,
      calendar: Calendar,
      car: Car,
      star: Star,
      wallet: DollarSign,
    };
    return icons[iconName] || Activity;
  };

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-600 border-blue-200',
      emerald: 'bg-emerald-100 text-emerald-600 border-emerald-200',
      amber: 'bg-amber-100 text-amber-600 border-amber-200',
      rose: 'bg-rose-100 text-rose-600 border-rose-200',
      indigo: 'bg-indigo-100 text-indigo-600 border-indigo-200',
      purple: 'bg-purple-100 text-purple-600 border-purple-200',
    };
    return colors[color] || 'bg-slate-100 text-slate-600 border-slate-200';
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Group activities by date
  const groupedActivities = filteredActivities.reduce((groups, activity) => {
    const date = new Date(activity.time);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let label;
    if (date.toDateString() === today.toDateString()) {
      label = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      label = 'Yesterday';
    } else {
      label = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }

    if (!groups[label]) {
      groups[label] = [];
    }
    groups[label].push(activity);
    return groups;
  }, {});

  if (loading) {
    return <LoadingState message="Loading activity log..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Activity Log</h2>
          <p className="text-sm text-slate-600 mt-1">Track all actions and events in your dashboard</p>
        </div>
        <button
          onClick={exportToCSV}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
        >
          <Download className="w-4 h-4" />
          Export Log
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {['all', 'booking', 'car', 'payment', 'review'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`
              px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all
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

      {/* Activity Timeline */}
      {filteredActivities.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activities found"
          description={filter !== 'all'
            ? "No activities match your filter."
            : "Activity log is empty."}
        />
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedActivities).map(([dateLabel, dateActivities]) => (
            <div key={dateLabel}>
              {/* Date Header */}
              <div className="flex items-center gap-4 mb-4">
                <h3 className="text-sm font-bold text-slate-900 uppercase">{dateLabel}</h3>
                <div className="flex-1 h-px bg-slate-200"></div>
              </div>

              {/* Activities */}
              <div className="space-y-3">
                {dateActivities.map((activity, index) => {
                  const Icon = getIcon(activity.icon);
                  const isLast = index === dateActivities.length - 1;

                  return (
                    <div key={activity.id} className="relative pl-12">
                      {/* Timeline Line */}
                      {!isLast && (
                        <div className="absolute left-5 top-12 bottom-0 w-0.5 bg-slate-200"></div>
                      )}

                      {/* Icon */}
                      <div className={`absolute left-0 top-0 p-2 rounded-lg border-2 ${getColorClasses(activity.color)}`}>
                        <Icon className="w-5 h-5" />
                      </div>

                      {/* Content */}
                      <div className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h4 className="font-semibold text-slate-900 mb-1">{activity.action}</h4>
                            <p className="text-sm text-slate-600">{activity.detail}</p>
                          </div>
                          <span className="text-xs text-slate-500 whitespace-nowrap">{formatTime(activity.time)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActivityTab;
