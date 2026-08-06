import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { reviewApi } from '../../api/reviewApi';
import { bookingApi } from '../../api/bookingApi';
import { userApi } from '../../api/userApi';
import { SERVICE_TYPE_LABEL } from '../../data/bookingDisplay';
import { Star, MessageSquare, Send, Loader2, AlertTriangle } from 'lucide-react';

const ROLE_LABELS = {
    hotel_provider: 'Hotel',
    car_rental: 'Car Rental',
    trip_provider: 'Trip',
    umrah_provider: 'Umrah',
    travel_agency: 'Agency',
    individual_agent: 'Agent',
};

const ROLE_GRADIENTS = {
    hotel_provider: 'from-rose-500 to-pink-600',
    car_rental: 'from-emerald-500 to-emerald-600',
    trip_provider: 'from-amber-500 to-orange-500',
    umrah_provider: 'from-teal-500 to-cyan-600',
    travel_agency: 'from-blue-500 to-indigo-600',
    individual_agent: 'from-indigo-500 to-indigo-600',
};

function formatDate(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

const ReviewsRatings = () => {
    const { user } = useAuth();
    const role = user?.role || 'agent';
    const gradient = ROLE_GRADIENTS[role] || 'from-indigo-500 to-purple-600';
    const roleLabel = ROLE_LABELS[role] || 'Service';

    const [reviews, setReviews] = useState([]);
    const [clientNames, setClientNames] = useState({});
    const [serviceLabels, setServiceLabels] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadReviews = useCallback(async () => {
        if (!user?.id) return;
        setLoading(true);
        setError('');
        try {
            const data = await reviewApi.listReviews({ agentId: user.id, limit: 200 });
            const sorted = [...data].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            setReviews(sorted);

            // Resolve reviewer names and booking service types for display —
            // review_service only stores raw user_id/booking_id (no FK, cross-service).
            const token = localStorage.getItem('bookooda_token');
            const uniqueUserIds = [...new Set(sorted.map((r) => r.user_id))];
            const uniqueBookingIds = [...new Set(sorted.map((r) => r.booking_id))];

            const [nameEntries, serviceEntries] = await Promise.all([
                Promise.all(uniqueUserIds.map(async (id) => {
                    try {
                        const u = await userApi.getUser(id, token);
                        return [id, u.full_name || u.name || u.email || id];
                    } catch {
                        return [id, id.slice(0, 8)];
                    }
                })),
                Promise.all(uniqueBookingIds.map(async (id) => {
                    try {
                        const b = await bookingApi.getBooking(id);
                        return [id, SERVICE_TYPE_LABEL[b.service_type] || b.service_type];
                    } catch {
                        return [id, 'Service'];
                    }
                })),
            ]);
            setClientNames(Object.fromEntries(nameEntries));
            setServiceLabels(Object.fromEntries(serviceEntries));
        } catch (err) {
            setError(err.message || 'Failed to load reviews');
        } finally {
            setLoading(false);
        }
    }, [user?.id]);

    useEffect(() => { loadReviews(); }, [loadReviews]);

    const avgRating = reviews.length
        ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
        : '0.0';
    const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
        star,
        count: reviews.filter((r) => r.rating === star).length,
        percent: reviews.length ? Math.round((reviews.filter((r) => r.rating === star).length / reviews.length) * 100) : 0,
    }));

    // Agent replies remain a localStorage-only overlay — review_service's schema
    // has no reply field yet, so this isn't persisted server-side.
    const [replies, setReplies] = useState(() => {
        const saved = localStorage.getItem('bookooda_review_replies');
        return saved ? JSON.parse(saved) : {};
    });
    const [activeReplyId, setActiveReplyId] = useState(null);
    const [replyText, setReplyText] = useState('');

    const handleSaveReply = (reviewId) => {
        if (!replyText.trim()) return;
        const newReplies = { ...replies, [reviewId]: replyText };
        setReplies(newReplies);
        localStorage.setItem('bookooda_review_replies', JSON.stringify(newReplies));
        setActiveReplyId(null);
        setReplyText('');
    };

    return (
        <div className="space-y-6 max-w-7xl">
            <div>
                <h1 className="text-xl font-bold text-gray-900">{roleLabel} Reviews & Ratings</h1>
                <p className="text-sm text-gray-500 mt-0.5">Client feedback for your {roleLabel.toLowerCase()} services</p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-xl px-4 py-3 flex items-center justify-between">
                    <span>{error}</span>
                    <button onClick={loadReviews} className="font-medium underline">Retry</button>
                </div>
            )}

            {loading ? (
                <div className="flex items-center gap-2 text-gray-400 text-sm py-12 justify-center">
                    <Loader2 size={18} className="animate-spin" /> Loading reviews…
                </div>
            ) : (
                <>
                    {/* Rating summary */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className={`bg-gradient-to-r ${gradient} rounded-2xl shadow-sm p-6 flex flex-col items-center justify-center text-center text-white`}>
                            <div className="text-5xl font-bold mb-2">{avgRating}</div>
                            <div className="flex items-center gap-1 mb-2">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star key={i} size={20} className={i < Math.round(avgRating) ? 'text-white fill-white' : 'text-white/30'} />
                                ))}
                            </div>
                            <p className="text-white/80 text-sm">Based on {reviews.length} review{reviews.length === 1 ? '' : 's'}</p>
                            <span className="mt-2 px-2.5 py-1 bg-white/15 rounded-lg text-xs font-medium">{roleLabel} Reviews</span>
                        </div>

                        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                            <h3 className="text-base font-semibold text-gray-900 mb-4">Rating Distribution</h3>
                            <div className="space-y-3">
                                {ratingCounts.map((r) => (
                                    <div key={r.star} className="flex items-center gap-3">
                                        <span className="text-sm font-medium text-gray-600 w-6">{r.star}★</span>
                                        <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-amber-400 rounded-full transition-all duration-700" style={{ width: `${r.percent}%` }} />
                                        </div>
                                        <span className="text-sm text-gray-500 w-16 text-right">{r.count} ({r.percent}%)</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Reviews list */}
                    <div className="space-y-4">
                        <h3 className="text-base font-semibold text-gray-900">Client Reviews</h3>
                        {reviews.length === 0 ? (
                            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                                <AlertTriangle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                                <p className="text-gray-500 text-sm">No reviews yet.</p>
                            </div>
                        ) : reviews.map((review) => {
                            const clientName = clientNames[review.user_id] || review.user_id.slice(0, 8);
                            const serviceLabel = serviceLabels[review.booking_id] || 'Service';
                            return (
                                <div key={review.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-all text-left">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-sm`}>
                                                {clientName.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-semibold text-gray-900">{clientName}</h4>
                                                <p className="text-xs text-gray-500">{serviceLabel} · {formatDate(review.created_at)}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-0.5">
                                            {Array.from({ length: 5 }).map((_, i) => (
                                                <Star key={i} size={14} className={i < review.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-200'} />
                                            ))}
                                        </div>
                                    </div>
                                    {review.comment && (
                                        <p className="text-sm text-gray-600 leading-relaxed mb-1">{review.comment}</p>
                                    )}

                                    {/* Reply block (localStorage overlay — see note above) */}
                                    {replies[review.id] ? (
                                        <div className="mt-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl flex gap-3 text-left">
                                            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-xs shrink-0 select-none">
                                                {user?.name?.charAt(0) || 'A'}
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                <div className="flex items-center justify-between">
                                                    <h5 className="text-xs font-bold text-gray-800">Your Response</h5>
                                                    <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 select-none">Verified Partner</span>
                                                </div>
                                                <p className="text-xs text-gray-600 leading-relaxed font-medium">{replies[review.id]}</p>
                                            </div>
                                        </div>
                                    ) : activeReplyId === review.id ? (
                                        <div className="mt-4 p-4 bg-indigo-50/15 border border-indigo-100/60 rounded-2xl space-y-3 text-left animate-fadeIn">
                                            <label className="block text-[10px] font-black uppercase tracking-wider text-indigo-500 select-none">Write official response</label>
                                            <textarea
                                                value={replyText}
                                                onChange={(e) => setReplyText(e.target.value)}
                                                placeholder="Type your official response to this client feedback..."
                                                rows={3}
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all resize-none bg-white font-medium text-gray-700 shadow-inner"
                                                autoFocus
                                            />
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => {
                                                        setActiveReplyId(null);
                                                        setReplyText('');
                                                    }}
                                                    className="px-3.5 py-1.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer select-none"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={() => handleSaveReply(review.id)}
                                                    className="inline-flex items-center gap-1 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 cursor-pointer select-none active:scale-95 transition-all"
                                                >
                                                    <Send size={11} className="stroke-[2.5]" /> Submit Reply
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mt-3 flex justify-end">
                                            <button
                                                onClick={() => {
                                                    setActiveReplyId(review.id);
                                                    setReplyText('');
                                                }}
                                                className="flex items-center gap-1.5 px-3.5 py-1.5 border border-indigo-100 text-indigo-600 hover:bg-indigo-50 rounded-xl text-xs font-bold transition-all cursor-pointer select-none"
                                            >
                                                <MessageSquare size={13} className="stroke-[2.5]" /> Reply to Review
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
};

export default ReviewsRatings;