import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { bookingApi } from '../../api/bookingApi';
import { agentApi } from '../../api/agentApi';
import { SERVICE_TYPE_LABEL, STATUS_LABEL } from '../../data/bookingDisplay';
import StatusBadge from '../../Components/dashboard/StatusBadge';
import {
    Users, CalendarCheck, Clock, Package, X, Check,
    Loader2, Inbox, CheckCircle2, PlayCircle
} from 'lucide-react';

const ROLE_CONFIG = {
    hotel_provider:   { label: 'Hotel',    gradient: 'from-rose-500 to-pink-600',    clientLabel: 'Guests',   bookingLabel: 'Reservations' },
    car_rental:       { label: 'Car Rental', gradient: 'from-emerald-500 to-emerald-600', clientLabel: 'Renters',  bookingLabel: 'Active Rentals' },
    trip_provider:    { label: 'Trip',     gradient: 'from-amber-500 to-orange-500', clientLabel: 'Travelers', bookingLabel: 'Active Trips' },
    umrah_provider:   { label: 'Umrah',    gradient: 'from-teal-500 to-cyan-600',   clientLabel: 'Pilgrims', bookingLabel: 'Active Packages' },
    travel_agency:    { label: 'Agency',   gradient: 'from-blue-500 to-indigo-600',  clientLabel: 'Clients',  bookingLabel: 'Active Cases' },
    individual_agent: { label: 'Agent',    gradient: 'from-indigo-500 to-indigo-600', clientLabel: 'Clients', bookingLabel: 'Active Cases' },
};

const ActiveClients = () => {
    const { user } = useAuth();
    const role = user?.role || 'individual_agent';
    const config = ROLE_CONFIG[role] || ROLE_CONFIG.individual_agent;

    const [agentId, setAgentId] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [busyId, setBusyId] = useState(null);
    const [selectedBooking, setSelectedBooking] = useState(null);

    const loadBookings = useCallback(async (aid) => {
        setLoading(true);
        setError('');
        try {
            // Fetch confirmed + in_progress separately and merge
            const [confirmed, inProgress] = await Promise.all([
                bookingApi.listByAgent(aid, 'confirmed'),
                bookingApi.listByAgent(aid, 'in_progress'),
            ]);
            setBookings([...confirmed, ...inProgress]);
        } catch (err) {
            setError(err.message || 'Failed to load active clients');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!user?.id) return;
        agentApi.getAgentByUserId(user.id)
            .then((agent) => {
                if (!agent) {
                    setError('No agent profile found for this account.');
                    setLoading(false);
                    return;
                }
                setAgentId(agent.id);
                loadBookings(agent.id);
            })
            .catch((err) => {
                setError(err.message || 'Failed to load agent profile');
                setLoading(false);
            });
    }, [user?.id, loadBookings]);

    const handleStart = async (bookingId) => {
        setBusyId(bookingId);
        try {
            const updated = await bookingApi.startBooking(bookingId);
            setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
        } catch (err) {
            setError(err.message || 'Failed to start booking');
        } finally {
            setBusyId(null);
        }
    };

    const handleComplete = async (bookingId) => {
        setBusyId(bookingId);
        try {
            const updated = await bookingApi.completeBooking(bookingId);
            // Remove from active list — it's done
            setBookings((prev) => prev.filter((b) => b.id !== bookingId));
            if (selectedBooking?.id === bookingId) setSelectedBooking(null);
        } catch (err) {
            setError(err.message || 'Failed to complete booking');
        } finally {
            setBusyId(null);
        }
    };

    const stats = [
        { label: `Active ${config.clientLabel}`, value: bookings.length,                                          icon: Users,         bg: 'bg-blue-50 text-blue-600' },
        { label: config.bookingLabel,             value: bookings.filter(b => b.status === 'in_progress').length, icon: CalendarCheck,  bg: 'bg-emerald-50 text-emerald-600' },
        { label: 'Confirmed',                     value: bookings.filter(b => b.status === 'confirmed').length,   icon: Clock,          bg: 'bg-amber-50 text-amber-600' },
        { label: 'With Amount',                   value: bookings.filter(b => b.total_amount != null).length,     icon: Package,        bg: 'bg-purple-50 text-purple-600' },
    ];

    return (
        <div className="space-y-6 max-w-7xl">
            <div>
                <h1 className="text-xl font-bold text-gray-900">{config.clientLabel}</h1>
                <p className="text-sm text-gray-500 mt-0.5">Confirmed and in-progress {config.bookingLabel.toLowerCase()}</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {stats.map((s, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                            <s.icon size={18} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">{s.label}</p>
                            <p className="text-lg font-bold text-gray-900">{s.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {error && (
                <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>
            )}

            {loading ? (
                <div className="flex items-center gap-2 text-gray-400 text-sm py-12 justify-center">
                    <Loader2 size={18} className="animate-spin" /> Loading active clients…
                </div>
            ) : bookings.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <Inbox className="mx-auto text-gray-300 mb-2" size={32} />
                    <p className="text-gray-500 text-sm">No active clients right now.</p>
                    <p className="text-gray-400 text-xs mt-1">Confirmed bookings appear here once you accept them from Incoming Requests.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden text-left">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/50">
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Booking ID</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Service</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {bookings.map((b) => {
                                    const typeLabel = SERVICE_TYPE_LABEL[b.service_type] || b.service_type;
                                    const statusLabel = STATUS_LABEL[b.status] || b.status;
                                    const isBusy = busyId === b.id;
                                    const isConfirmed = b.status === 'confirmed';
                                    const isInProgress = b.status === 'in_progress';

                                    return (
                                        <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 font-mono text-xs text-slate-400 font-bold">
                                                {b.id.slice(0, 8)}…
                                            </td>
                                            <td className="px-6 py-4">
                                                <div>
                                                    <span className="font-semibold text-slate-800">{typeLabel}</span>
                                                    {b.notes && (
                                                        <p className="text-[11px] text-slate-400 mt-0.5 max-w-[200px] truncate">{b.notes}</p>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={statusLabel} />
                                            </td>
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                                                {b.total_amount != null
                                                    ? `${b.currency} ${Number(b.total_amount).toLocaleString()}`
                                                    : <span className="text-gray-400 font-normal">—</span>}
                                            </td>
                                            <td className="px-6 py-4 text-xs text-gray-500">
                                                {b.scheduled_date || b.created_at?.slice(0, 10) || '—'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => setSelectedBooking(b)}
                                                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-bold transition-colors"
                                                    >
                                                        Details
                                                    </button>
                                                    {isConfirmed && (
                                                        <button
                                                            onClick={() => handleStart(b.id)}
                                                            disabled={isBusy}
                                                            className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
                                                        >
                                                            <PlayCircle size={13} /> Start
                                                        </button>
                                                    )}
                                                    {(isConfirmed || isInProgress) && (
                                                        <button
                                                            onClick={() => handleComplete(b.id)}
                                                            disabled={isBusy}
                                                            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
                                                        >
                                                            {isBusy ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />} Complete
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Detail Modal */}
            {selectedBooking && (
                <div
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[150] flex items-center justify-center p-4"
                    onClick={() => setSelectedBooking(null)}
                >
                    <div
                        className="bg-white rounded-3xl max-w-md w-full border border-slate-200/50 shadow-2xl p-6 relative animate-fadeIn flex flex-col gap-5 text-left"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setSelectedBooking(null)}
                            className="absolute top-5 right-5 p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
                        >
                            <X size={16} />
                        </button>

                        <div className="border-b border-gray-100 pb-4">
                            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-indigo-50 text-indigo-600 border border-indigo-100">
                                Active Booking
                            </span>
                            <h3 className="text-base font-black text-slate-900 mt-2">
                                {SERVICE_TYPE_LABEL[selectedBooking.service_type] || selectedBooking.service_type}
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5 font-mono">{selectedBooking.id}</p>
                        </div>

                        <div className="space-y-3 text-xs font-semibold text-slate-600">
                            {[
                                ['Status', <StatusBadge status={STATUS_LABEL[selectedBooking.status] || selectedBooking.status} />],
                                ['User ID', <span className="font-mono">{selectedBooking.user_id.slice(0, 16)}…</span>],
                                ['Amount', selectedBooking.total_amount != null ? `${selectedBooking.currency} ${Number(selectedBooking.total_amount).toLocaleString()}` : 'Pending quote'],
                                ['Scheduled Date', selectedBooking.scheduled_date || '—'],
                                ['Notes', selectedBooking.notes || '—'],
                                ['Created', selectedBooking.created_at?.slice(0, 10) || '—'],
                                ['Confirmed At', selectedBooking.confirmed_at?.slice(0, 16).replace('T', ' ') || '—'],
                                ['Started At', selectedBooking.started_at?.slice(0, 16).replace('T', ' ') || '—'],
                            ].map(([label, val], i) => (
                                <div key={i} className="flex justify-between border-b border-slate-50 pb-2">
                                    <span className="text-slate-400">{label}:</span>
                                    <span className="font-bold text-slate-800 text-right">{val}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-3 pt-2">
                            {selectedBooking.status === 'confirmed' && (
                                <button
                                    onClick={() => handleStart(selectedBooking.id)}
                                    disabled={busyId === selectedBooking.id}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow transition-all disabled:opacity-50"
                                >
                                    <PlayCircle size={14} /> Start Service
                                </button>
                            )}
                            {(selectedBooking.status === 'confirmed' || selectedBooking.status === 'in_progress') && (
                                <button
                                    onClick={() => handleComplete(selectedBooking.id)}
                                    disabled={busyId === selectedBooking.id}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow transition-all disabled:opacity-50"
                                >
                                    {busyId === selectedBooking.id
                                        ? <Loader2 size={14} className="animate-spin" />
                                        : <CheckCircle2 size={14} />} Complete
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ActiveClients;