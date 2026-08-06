import { useState, useMemo } from 'react';
import { useNotifications } from '../../context/NotificationContext';
import {
    Calendar, CreditCard, MessageSquare, Gavel, RefreshCcw,
    ShieldAlert, Info, Bell, Loader2, AlertTriangle,
} from 'lucide-react';

// Maps backend NotificationType -> icon + colors
const typeConfig = {
    booking: { icon: Calendar, bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
    payment: { icon: CreditCard, bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
    chat: { icon: MessageSquare, bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100' },
    dispute: { icon: Gavel, bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-100' },
    subscription: { icon: RefreshCcw, bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-100' },
    fraud: { icon: ShieldAlert, bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100' },
    system: { icon: Info, bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-200' },
};

const PAGE_SIZE = 10;

function timeAgo(iso) {
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
}

const Notifications = () => {
    const { notifications, unreadCount, loading, error, refresh, markAsRead, markAllAsRead } = useNotifications();
    const [filter, setFilter] = useState('all'); // all | unread | read
    const [page, setPage] = useState(1);

    const filtered = useMemo(() => {
        if (filter === 'unread') return notifications.filter((n) => !n.is_read);
        if (filter === 'read') return notifications.filter((n) => n.is_read);
        return notifications;
    }, [notifications, filter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const changeFilter = (f) => { setFilter(f); setPage(1); };

    return (
        <div className="space-y-6 max-w-3xl">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Notifications</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{unreadCount} unread notifications</p>
                </div>
                <button
                    onClick={markAllAsRead}
                    disabled={unreadCount === 0}
                    className="px-4 py-2 rounded-xl text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                    Mark all as read
                </button>
            </div>

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center justify-between">
                    <span>{error}</span>
                    <button onClick={refresh} className="font-medium underline">Retry</button>
                </div>
            )}

            {/* Read/Unread filter */}
            <div className="flex items-center gap-2">
                {['all', 'unread', 'read'].map((f) => (
                    <button
                        key={f}
                        onClick={() => changeFilter(f)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                            filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-16 text-gray-400 gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" /> Loading notifications…
                </div>
            ) : pageItems.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                    <Bell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">No {filter !== 'all' ? filter : ''} notifications</p>
                </div>
            ) : (
                <>
                    <div className="space-y-3">
                        {pageItems.map((n) => {
                            const config = typeConfig[n.type] || typeConfig.system;
                            const Icon = config.icon;

                            return (
                                <div
                                    key={n.id}
                                    onClick={() => { if (!n.is_read) markAsRead(n.id); }}
                                    className={`bg-white rounded-2xl border shadow-sm p-4 flex items-start gap-4 transition-all hover:shadow-md cursor-pointer ${!n.is_read ? `${config.border} ring-1 ring-blue-100/50` : 'border-gray-100'}`}
                                >
                                    <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center ${config.text} shrink-0`}>
                                        <Icon size={18} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <h3 className={`text-sm font-semibold ${!n.is_read ? 'text-gray-900' : 'text-gray-700'}`}>{n.title}</h3>
                                            {!n.is_read && <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />}
                                        </div>
                                        <p className="text-sm text-gray-600 mt-0.5">{n.body}</p>
                                        <p className="text-xs text-gray-400 mt-1.5">{timeAgo(n.created_at)}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center justify-center gap-2 pt-2">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Prev
                            </button>
                            <span className="text-xs text-gray-500">Page {page} of {totalPages}</span>
                            <button
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Notifications;