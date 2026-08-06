import { useEffect, useState, useCallback } from 'react';
import StatusBadge from '../../Components/dashboard/StatusBadge';
import { bookingApi } from '../../api/bookingApi';
import { agentApi } from '../../api/agentApi';
import { reviewApi } from '../../api/reviewApi';
import { useAuth } from '../../context/AuthContext';
import { SERVICE_TYPE_LABEL, STATUS_LABEL, SERVICE_TYPE_OPTIONS, agentDisplayName } from '../../data/bookingDisplay';
import { Plane, Building2, Shield, Car, MapPin, FileText, CalendarDays, Plus, X, Loader2, Star } from 'lucide-react';

const typeIcons = {
    Visa: FileText,
    Flight: Plane,
    Hotel: Building2,
    Insurance: Shield,
    'Car Rental': Car,
    Tours: MapPin,
};

const typeColors = {
    Visa: 'bg-blue-50 text-blue-600',
    Flight: 'bg-indigo-50 text-indigo-600',
    Hotel: 'bg-purple-50 text-purple-600',
    Insurance: 'bg-emerald-50 text-emerald-600',
    'Car Rental': 'bg-amber-50 text-amber-600',
    Tours: 'bg-pink-50 text-pink-600',
};

const NewBookingModal = ({ onClose, onCreated }) => {
    const { user } = useAuth();
    const [agents, setAgents] = useState([]);
    const [agentsLoading, setAgentsLoading] = useState(true);
    const [form, setForm] = useState({ agentId: '', serviceType: 'hotel', scheduledDate: '', notes: '' });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        agentApi.listAgents()
            .then((list) => setAgents(Array.isArray(list) ? list : []))
            .catch(() => setAgents([]))
            .finally(() => setAgentsLoading(false));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.agentId) {
            setError('Pick an agent to book with.');
            return;
        }
        setSubmitting(true);
        setError('');
        try {
            const created = await bookingApi.createBooking({
                userId: user.id,
                agentId: form.agentId,
                serviceType: form.serviceType,
                scheduledDate: form.scheduledDate || undefined,
                notes: form.notes || undefined,
            });
            onCreated(created);
        } catch (err) {
            setError(err.message || 'Could not create booking');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900">New Booking</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Service type</label>
                        <select
                            value={form.serviceType}
                            onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                        >
                            {SERVICE_TYPE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Agent</label>
                        {agentsLoading ? (
                            <div className="text-sm text-gray-400 flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Loading agents…</div>
                        ) : agents.length === 0 ? (
                            <p className="text-sm text-gray-400">No agents available yet.</p>
                        ) : (
                            <select
                                value={form.agentId}
                                onChange={(e) => setForm({ ...form, agentId: e.target.value })}
                                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                            >
                                <option value="">Select an agent…</option>
                                {agents.map((a) => (
                                    <option key={a.id} value={a.id}>
                                        {agentDisplayName(a)}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred date (optional)</label>
                        <input
                            type="date"
                            value={form.scheduledDate}
                            onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
                        <textarea
                            value={form.notes}
                            onChange={(e) => setForm({ ...form, notes: e.target.value })}
                            rows={3}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                            placeholder="Anything the agent should know…"
                        />
                    </div>

                    {error && <p className="text-sm text-red-600">{error}</p>}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-blue-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60"
                    >
                        {submitting ? 'Creating…' : 'Create Booking'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const LeaveReviewModal = ({ booking, agentName, onClose, onSubmitted }) => {
    const { user } = useAuth();
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating < 1) {
            setError('Pick a star rating.');
            return;
        }
        setSubmitting(true);
        setError('');
        try {
            const created = await reviewApi.createReview({
                userId: user.id,
                agentId: booking.agent_id,
                bookingId: booking.id,
                rating,
                comment: comment.trim() || undefined,
            });
            onSubmitted(created);
        } catch (err) {
            setError(err.message || 'Could not submit review');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900">Leave a Review</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>
                <p className="text-sm text-gray-500 mb-4">How was your experience with {agentName}?</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex items-center justify-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                onMouseEnter={() => setHoverRating(star)}
                                onMouseLeave={() => setHoverRating(0)}
                                className="p-1"
                            >
                                <Star
                                    size={32}
                                    className={(hoverRating || rating) >= star ? 'text-amber-500 fill-amber-500' : 'text-gray-200'}
                                />
                            </button>
                        ))}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Comment (optional)</label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows={4}
                            maxLength={2000}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                            placeholder="Tell others about your experience…"
                        />
                    </div>

                    {error && <p className="text-sm text-red-600">{error}</p>}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-blue-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60"
                    >
                        {submitting ? 'Submitting…' : 'Submit Review'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const MyBookings = () => {
    const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [agentNames, setAgentNames] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('All');
    const [showModal, setShowModal] = useState(false);
    const [busyId, setBusyId] = useState(null);
    const [reviewedBookingIds, setReviewedBookingIds] = useState(new Set());
    const [reviewBooking, setReviewBooking] = useState(null);

    const loadBookings = useCallback(async () => {
        if (!user?.id) return;
        setLoading(true);
        setError('');
        try {
            const data = await bookingApi.listByUser(user.id);
            setBookings(data);

            // Best-effort: resolve agent display names for the cards.
            const uniqueAgentIds = [...new Set(data.map((b) => b.agent_id))];
            const entries = await Promise.all(
                uniqueAgentIds.map(async (id) => {
                    try {
                        const agent = await agentApi.getAgent(id);
                        return [id, agentDisplayName(agent)];
                    } catch {
                        return [id, id];
                    }
                })
            );
            setAgentNames(Object.fromEntries(entries));

            // Best-effort: find which of this user's bookings already have a review,
            // so we can hide the "Leave a Review" button for those.
            try {
                const reviews = await reviewApi.listReviews({ userId: user.id, limit: 200 });
                setReviewedBookingIds(new Set(reviews.map((r) => r.booking_id)));
            } catch {
                // If review_service is down, just don't gate the button — worst case
                // a duplicate POST gets a 409 from the backend, which we handle inline.
            }
        } catch (err) {
            setError(err.message || 'Failed to load bookings');
        } finally {
            setLoading(false);
        }
    }, [user?.id]);

    useEffect(() => {
        loadBookings();
    }, [loadBookings]);

    const handleCancel = async (bookingId) => {
        setBusyId(bookingId);
        try {
            const updated = await bookingApi.cancelBooking(bookingId);
            setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
        } catch (err) {
            setError(err.message || 'Failed to cancel booking');
        } finally {
            setBusyId(null);
        }
    };

    const tabs = ['All', ...Object.values(SERVICE_TYPE_LABEL)];
    const filtered = bookings.filter((b) => activeTab === 'All' || SERVICE_TYPE_LABEL[b.service_type] === activeTab);

    return (
        <div className="space-y-6 max-w-7xl">
            {showModal && (
                <NewBookingModal
                    onClose={() => setShowModal(false)}
                    onCreated={(created) => {
                        setBookings((prev) => [created, ...prev]);
                        setShowModal(false);
                    }}
                />
            )}

            {reviewBooking && (
                <LeaveReviewModal
                    booking={reviewBooking}
                    agentName={agentNames[reviewBooking.agent_id] || reviewBooking.agent_id.slice(0, 8)}
                    onClose={() => setReviewBooking(null)}
                    onSubmitted={(review) => {
                        setReviewedBookingIds((prev) => new Set(prev).add(review.booking_id));
                        setReviewBooking(null);
                    }}
                />
            )}

            <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">My Bookings</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Track all your travel bookings in one place</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
                >
                    <Plus size={16} /> New Booking
                </button>
            </div>

            <div className="flex gap-2 flex-wrap">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === activeTab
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
                    <Loader2 size={18} className="animate-spin" /> Loading your bookings…
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <p className="text-gray-500 text-sm">No bookings yet.</p>
                    <button
                        onClick={() => setShowModal(true)}
                        className="mt-3 text-blue-600 text-sm font-semibold hover:underline"
                    >
                        Create your first booking
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                    {filtered.map((booking) => {
                        const typeLabel = SERVICE_TYPE_LABEL[booking.service_type] || booking.service_type;
                        const statusLabel = STATUS_LABEL[booking.status] || booking.status;
                        const Icon = typeIcons[typeLabel] || FileText;
                        const colorClass = typeColors[typeLabel] || 'bg-gray-50 text-gray-600';
                        const canCancel = ['pending', 'confirmed'].includes(booking.status);

                        return (
                            <div key={booking.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group">
                                <div className="h-1 w-full bg-gradient-to-r from-blue-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />

                                <div className="p-5">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className={`w-11 h-11 rounded-xl ${colorClass} flex items-center justify-center`}>
                                            <Icon size={20} />
                                        </div>
                                        <StatusBadge status={statusLabel} />
                                    </div>

                                    <h3 className="text-base font-semibold text-gray-900 mb-1">{typeLabel}</h3>
                                    <p className="text-xs text-gray-500 mb-4">{booking.id.slice(0, 8)}</p>

                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-500 flex items-center gap-1.5">
                                                <CalendarDays size={14} /> Date
                                            </span>
                                            <span className="font-medium text-gray-700">{booking.scheduled_date || '—'}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-500">Agent</span>
                                            <span className="font-medium text-gray-700 truncate max-w-[60%]">
                                                {agentNames[booking.agent_id] || booking.agent_id.slice(0, 8)}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-500">Amount</span>
                                            <span className="font-semibold text-gray-900">
                                                {booking.total_amount != null ? `${booking.currency} ${Number(booking.total_amount).toLocaleString()}` : 'Pending quote'}
                                            </span>
                                        </div>
                                        {booking.rejection_reason && (
                                            <p className="text-xs text-red-600 pt-1">Reason: {booking.rejection_reason}</p>
                                        )}
                                    </div>

                                    {canCancel && (
                                        <button
                                            onClick={() => handleCancel(booking.id)}
                                            disabled={busyId === booking.id}
                                            className="mt-4 w-full text-xs font-semibold text-red-600 border border-red-100 rounded-lg py-2 hover:bg-red-50 transition-colors disabled:opacity-50"
                                        >
                                            {busyId === booking.id ? 'Cancelling…' : 'Cancel booking'}
                                        </button>
                                    )}

                                    {booking.status === 'completed' && (
                                        reviewedBookingIds.has(booking.id) ? (
                                            <div className="mt-4 w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-600 bg-amber-50 rounded-lg py-2">
                                                <Star size={13} className="fill-amber-500 text-amber-500" /> Reviewed
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => setReviewBooking(booking)}
                                                className="mt-4 w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-blue-600 border border-blue-100 rounded-lg py-2 hover:bg-blue-50 transition-colors"
                                            >
                                                <Star size={13} /> Leave a Review
                                            </button>
                                        )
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

export default MyBookings;