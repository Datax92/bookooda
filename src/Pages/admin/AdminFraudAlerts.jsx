import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import fraudApi from '../../api/fraudApi';
import { ShieldAlert, AlertTriangle, Loader2, X, Search } from 'lucide-react';

const CATEGORY_LABELS = {
    identity_fraud: 'Identity Fraud',
    visa_fraud: 'Visa Fraud',
    escrow_bypass: 'Escrow Bypass',
    payment_fraud: 'Payment Fraud',
    review_manipulation: 'Review Manipulation',
    phantom_listing: 'Phantom Listing',
    chat_bypass: 'Chat Bypass',
    behavioral_anomaly: 'Behavioral Anomaly',
};

const STATUS_META = {
    open: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500', label: 'Open' },
    auto_actioned: { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500', label: 'Auto-Actioned' },
    resolved_valid: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500', label: 'Resolved (Valid)' },
    resolved_fraud: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', label: 'Resolved (Fraud)' },
};

const RISK_META = {
    high: { bg: 'bg-red-50', text: 'text-red-700', label: 'High' },
    medium: { bg: 'bg-amber-50', text: 'text-amber-700', label: 'Medium' },
    low: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Low' },
};

const StatusBadge = ({ status }) => {
    const s = STATUS_META[status] || STATUS_META.open;
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`}></span>
            {s.label}
        </span>
    );
};

const RiskBadge = ({ level }) => {
    const r = RISK_META[level] || RISK_META.low;
    return (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${r.bg} ${r.text}`}>
            {r.label}
        </span>
    );
};

const ResolveModal = ({ alert, onClose, onResolved }) => {
    const { user } = useAuth();
    const [decision, setDecision] = useState('resolved_valid');
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            const updated = await fraudApi.resolveFraudAlert(alert.id, {
                status: decision,
                resolvedById: user.id,
                resolutionNotes: notes.trim() || undefined,
            });
            onResolved(updated);
        } catch (err) {
            setError(err.message || 'Could not resolve alert');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900">Resolve Fraud Alert</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>
                <p className="text-sm text-gray-500 mb-4">{alert.description}</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Decision</label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => setDecision('resolved_valid')}
                                className={`px-3 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                                    decision === 'resolved_valid'
                                        ? 'bg-green-50 border-green-300 text-green-700'
                                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                }`}
                            >
                                Not Fraud
                            </button>
                            <button
                                type="button"
                                onClick={() => setDecision('resolved_fraud')}
                                className={`px-3 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                                    decision === 'resolved_fraud'
                                        ? 'bg-red-50 border-red-300 text-red-700'
                                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                }`}
                            >
                                Confirmed Fraud
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Resolution Notes (optional)</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={4}
                            maxLength={2000}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                            placeholder="Explain the decision…"
                        />
                    </div>

                    {error && <p className="text-sm text-red-600">{error}</p>}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-blue-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60"
                    >
                        {submitting ? 'Resolving…' : 'Resolve Alert'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const AdminFraudAlerts = () => {
    const [alerts, setAlerts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [riskFilter, setRiskFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [resolvingAlert, setResolvingAlert] = useState(null);

    const loadAlerts = useCallback(async () => {
        setIsLoading(true);
        setError('');
        try {
            const data = await fraudApi.listFraudAlerts({ limit: 200 });
            setAlerts(data);
        } catch (err) {
            setError(err.message || 'Failed to load fraud alerts');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => { loadAlerts(); }, [loadAlerts]);

    const openCount = useMemo(
        () => alerts.filter(a => a.status === 'open' || a.status === 'auto_actioned').length,
        [alerts]
    );
    const resolvedCount = useMemo(
        () => alerts.filter(a => a.status === 'resolved_valid' || a.status === 'resolved_fraud').length,
        [alerts]
    );

    const filtered = useMemo(() => {
        return alerts
            .filter(a => {
                if (statusFilter !== 'all' && a.status !== statusFilter) return false;
                if (riskFilter !== 'all' && a.risk_level !== riskFilter) return false;
                if (searchQuery) {
                    const q = searchQuery.toLowerCase();
                    return (
                        a.description.toLowerCase().includes(q) ||
                        a.subject_id.toLowerCase().includes(q) ||
                        (CATEGORY_LABELS[a.category] || a.category).toLowerCase().includes(q)
                    );
                }
                return true;
            })
            .sort((a, b) => b.risk_score - a.risk_score);
    }, [alerts, statusFilter, riskFilter, searchQuery]);

    const canResolve = (status) => status === 'open' || status === 'auto_actioned';

    const handleResolved = (updated) => {
        setAlerts(prev => prev.map(a => (a.id === updated.id ? updated : a)));
        setResolvingAlert(null);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Fraud Alerts</h1>
                <p className="text-sm text-gray-500 mt-1">Review and resolve system-flagged fraud signals</p>
            </div>

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center justify-between">
                    <span>{error}</span>
                    <button onClick={loadAlerts} className="font-medium underline">Retry</button>
                </div>
            )}

            {isLoading ? (
                <div className="flex items-center justify-center py-16 text-gray-400 gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" /> Loading fraud alerts…
                </div>
            ) : (
            <>
            {/* Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <p className="text-2xl font-bold text-gray-900">{alerts.length}</p>
                    <p className="text-xs text-gray-500">Total Alerts</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <p className="text-2xl font-bold text-amber-600">{openCount}</p>
                    <p className="text-xs text-gray-500">Open</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <p className="text-2xl font-bold text-green-600">{resolvedCount}</p>
                    <p className="text-xs text-gray-500">Resolved</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <p className="text-2xl font-bold text-red-600">{alerts.filter(a => a.risk_level === 'high').length}</p>
                    <p className="text-xs text-gray-500">High Risk</p>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                        <ShieldAlert className="w-5 h-5 text-red-500" />
                        Fraud Alerts ({filtered.length})
                    </h2>
                    <div className="flex items-center gap-2 flex-wrap">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none w-40"
                            />
                        </div>
                        <select
                            value={riskFilter}
                            onChange={(e) => setRiskFilter(e.target.value)}
                            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white outline-none"
                        >
                            <option value="all">All Risk</option>
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                        </select>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white outline-none"
                        >
                            <option value="all">All Status</option>
                            <option value="open">Open</option>
                            <option value="auto_actioned">Auto-Actioned</option>
                            <option value="resolved_valid">Resolved (Valid)</option>
                            <option value="resolved_fraud">Resolved (Fraud)</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50/50">
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Subject</th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Category</th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Risk</th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Reported</th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center">
                                        <AlertTriangle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                                        <p className="text-sm text-gray-500">No fraud alerts found</p>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((a) => (
                                    <tr key={a.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-medium text-gray-900 capitalize">{a.subject_type}</p>
                                            <p className="text-xs text-gray-500 font-mono">{a.subject_id.slice(0, 8)}…</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-sm text-gray-700">{CATEGORY_LABELS[a.category] || a.category}</p>
                                            <p className="text-xs text-gray-400 max-w-xs truncate">{a.description}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <RiskBadge level={a.risk_level} />
                                                <span className="text-xs text-gray-400">{a.risk_score}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4"><StatusBadge status={a.status} /></td>
                                        <td className="px-6 py-4">
                                            <span className="text-xs text-gray-500">
                                                {new Date(a.created_at).toLocaleDateString()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {canResolve(a.status) ? (
                                                <button
                                                    onClick={() => setResolvingAlert(a)}
                                                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                                                >
                                                    Resolve
                                                </button>
                                            ) : (
                                                <span className="text-xs text-gray-400">—</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            </>
            )}

            {resolvingAlert && (
                <ResolveModal
                    alert={resolvingAlert}
                    onClose={() => setResolvingAlert(null)}
                    onResolved={handleResolved}
                />
            )}
        </div>
    );
};

export default AdminFraudAlerts;
