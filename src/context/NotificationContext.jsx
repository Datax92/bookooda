import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import notificationApi from '../api/notificationApi';

const NotificationContext = createContext(null);

const POLL_INTERVAL_MS = 30000;

export const NotificationProvider = ({ children }) => {
    const { user, isAuthenticated } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const pollRef = useRef(null);

    const refresh = useCallback(async () => {
        if (!isAuthenticated || !user?.id) return;
        try {
            setError(null);
            const data = await notificationApi.fetchNotifications({
                recipientId: user.id,
                limit: 50,
            });
            const sorted = [...data].sort(
                (a, b) => new Date(b.created_at) - new Date(a.created_at)
            );
            setNotifications(sorted);
            setUnreadCount(sorted.filter((n) => !n.is_read).length);
        } catch (err) {
            // Silent on background polls — don't spam the user with toast errors
            // every 30s if the service is briefly down. Surface via `error` for
            // any UI that wants to show it.
            setError(err.message || 'Failed to load notifications');
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated, user?.id]);

    const markAsRead = useCallback(async (id) => {
        try {
            await notificationApi.markAsRead(id);
            setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, is_read: true, read_at: new Date().toISOString() } : n))
            );
            setUnreadCount((prev) => Math.max(0, prev - 1));
        } catch (err) {
            setError(err.message || 'Failed to mark notification as read');
        }
    }, []);

    const markAllAsRead = useCallback(async () => {
        if (!user?.id) return;
        try {
            await notificationApi.markAllAsRead(user.id);
            setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true, read_at: new Date().toISOString() })));
            setUnreadCount(0);
        } catch (err) {
            setError(err.message || 'Failed to mark all notifications as read');
        }
    }, [user?.id]);

    // Initial load + poll while authenticated. Pause polling when tab is hidden.
    useEffect(() => {
        if (!isAuthenticated || !user?.id) {
            setNotifications([]);
            setUnreadCount(0);
            if (pollRef.current) clearInterval(pollRef.current);
            return;
        }

        setLoading(true);
        refresh();

        const startPolling = () => {
            if (pollRef.current) clearInterval(pollRef.current);
            pollRef.current = setInterval(refresh, POLL_INTERVAL_MS);
        };
        const stopPolling = () => {
            if (pollRef.current) clearInterval(pollRef.current);
        };

        startPolling();

        const handleVisibility = () => {
            if (document.hidden) {
                stopPolling();
            } else {
                refresh();
                startPolling();
            }
        };
        document.addEventListener('visibilitychange', handleVisibility);

        return () => {
            stopPolling();
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [isAuthenticated, user?.id, refresh]);

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                unreadCount,
                loading,
                error,
                refresh,
                markAsRead,
                markAllAsRead,
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => {
    const ctx = useContext(NotificationContext);
    if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
    return ctx;
};
