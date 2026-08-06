import { useEffect, useState, useCallback } from 'react';
import StatusBadge from '../../Components/dashboard/StatusBadge';
import { bookingApi } from '../../api/bookingApi';
import { agentApi } from '../../api/agentApi';
import { useAuth } from '../../context/AuthContext';
import { SERVICE_TYPE_LABEL, STATUS_LABEL } from '../../data/bookingDisplay';
import { Check, X, Inbox, Loader2, CalendarDays } from 'lucide-react';

const IncomingRequests = () => {
    const { user } = useAuth();
    const [agentId, setAgentId] = useState(null);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [busyId, setBusyId] = useState(null);
    const [rejectingId, setRejectingId] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [quoteAmount, setQuoteAmount] = useState({});

    const loadRequests = useCallback(async (resolvedAgentId) => {
        setLoading(true);
        setError('');
        try {
            const data = await bookingApi.listByAgent(resolvedAgentId);
            setRequests(data);
        } catch (err) {
            setError(err.message || 'Failed to load requests');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!user?.id) return;
        agentApi.getAgentByUserId(user.id)
            .then((agent) => {
                if (!agent) {
                    setError('No agent profile found for this account yet.');
                    setLoading(false);
                    return;
                }
                setAgentId(agent.id);
                loadRequests(agent.id);
            })
            .catch((err) => {
                setError(err.message || 'Failed to load agent profile');
                setLoading(false);
            });
    }, [user?.id, loadRequests]);

    const handleAccept = async (bookingId) => {
        setBusyId(bookingId);
        try {
            const amount = quoteAmount[bookingId];
            const updated = await bookingApi.confirmBooking(bookingId, amount ? Number(amount) : undefined);
            setRequests((prev) => prev.map((r) => (r.id === bookingId ? updated : r)));
        } catch (err) {
            setError(err.message || 'Failed to confirm booking');
        } finally {
            setBusyId(null);
        }
    };

    const handleReject = async (bookingId) => {
        if (!rejectReason.trim()) return;
        setBusyId(bookingId);
        try {
            const updated = await bookingApi.rejectBooking(bookingId, rejectReason.trim());
            setRequests((prev) => prev.map((r) => (r.id === bookingId ? updated : r)));
            setRejectingId(null);
            setRejectReason('');
        } catch (err) {
            setError(err.message || 'Failed to reject booking');
        } finally {
            setBusyId(null);
        }
    };

    const statusTabs = ['All', ...Object.values(STATUS_LABEL)];
    const filtered = requests.filter((r) => statusFilter === 'All' || STATUS_LABEL[r.status] === statusFilter);
    const pendingCount = requests.filter((r) => r.status === 'pending').length;

    return (
        <div className="space-y-6 max-w-7xl">
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Incoming Requests</h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {pendingCount > 0 ? `${pendingCount} booking${pendingCount > 1 ? 's' : ''} waiting on you` : 'You are all caught up'}
                    </p>
                </div>
            </div>

            <div className="flex gap-2 flex-wrap">
                {statusTabs.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setStatusFilter(tab)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === statusFilter
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {error && (
                <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>
            )}

            {loading ? (
                <div className="flex items-center gap-2 text-gray-400 text-sm py-12 justify-center">
                    <Loader2 size={18} className="animate-spin" /> Loading requests…
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <Inbox className="mx-auto text-gray-300 mb-2" size={32} />
                    <p className="text-gray-500 text-sm">No requests here.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map((req) => {
                        const typeLabel = SERVICE_TYPE_LABEL[req.service_type] || req.service_type;
                        const statusLabel = STATUS_LABEL[req.status] || req.status;
                        const isPending = req.status === 'pending';
                        const isBusy = busyId === req.id;

                        return (
                            <div key={req.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                <div className="flex items-start justify-between flex-wrap gap-3">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-semibold text-gray-900">{typeLabel}</h3>
                                            <StatusBadge status={statusLabel} />
                                        </div>
                                        <p className="text-xs text-gray-500">Booking {req.id.slice(0, 8)} · User {req.user_id.slice(0, 8)}</p>
                                        {req.scheduled_date && (
                                            <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                                <CalendarDays size={12} /> {req.scheduled_date}
                                            </p>
                                        )}
                                        {req.notes && <p className="text-sm text-gray-600 mt-2 max-w-lg">{req.notes}</p>}
                                        {req.rejection_reason && (
                                            <p className="text-xs text-red-600 mt-2">Rejected: {req.rejection_reason}</p>
                                        )}
                                        {req.total_amount != null && (
                                            <p className="text-sm font-semibold text-gray-900 mt-2">{req.currency} {Number(req.total_amount).toLocaleString()}</p>
                                        )}
                                    </div>

                                    {isPending && (
                                        <div className="flex flex-col items-end gap-2">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    placeholder="Quote (optional)"
                                                    value={quoteAmount[req.id] || ''}
                                                    onChange={(e) => setQuoteAmount({ ...quoteAmount, [req.id]: e.target.value })}
                                                    className="w-32 border border-gray-200 rounded-lg px-2 py-1.5 text-sm"
                                                />
                                                <button
                                                    onClick={() => handleAccept(req.id)}
                                                    disabled={isBusy}
                                                    className="flex items-center gap-1 bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
                                                >
                                                    <Check size={14} /> Accept
                                                </button>
                                                <button
                                                    onClick={() => { setRejectingId(req.id); setRejectReason(''); }}
                                                    disabled={isBusy}
                                                    className="flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-100 disabled:opacity-50"
                                                >
                                                    <X size={14} /> Reject
                                                </button>
                                            </div>

                                            {rejectingId === req.id && (
                                                <div className="flex items-center gap-2 w-full">
                                                    <input
                                                        type="text"
                                                        autoFocus
                                                        placeholder="Reason for rejecting…"
                                                        value={rejectReason}
                                                        onChange={(e) => setRejectReason(e.target.value)}
                                                        className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm"
                                                    />
                                                    <button
                                                        onClick={() => handleReject(req.id)}
                                                        disabled={isBusy || !rejectReason.trim()}
                                                        className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
                                                    >
                                                        Confirm
                                                    </button>
                                                    <button
                                                        onClick={() => setRejectingId(null)}
                                                        className="text-xs text-gray-400 hover:underline"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default IncomingRequests;