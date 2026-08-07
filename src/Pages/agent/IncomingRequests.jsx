import React, { useState } from 'react';
import StatusBadge from '../../Components/dashboard/StatusBadge';
import { incomingRequests } from '../../data/mockData';
import { Check, X, Eye, Inbox, Bell } from 'lucide-react';

const IncomingRequests = () => {
    const [requests, setRequests] = useState(() => {
        const saved = localStorage.getItem('bookooda_incoming_requests');
        return saved ? JSON.parse(saved) : incomingRequests;
    });

    const [selectedRequest, setSelectedRequest] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [dateFilter, setDateFilter] = useState('');
    const [showNotification, setShowNotification] = useState(true);

    const handleAccept = (reqId) => {
        const updated = requests.map(r => {
            if (r.id === reqId) return { ...r, status: 'Accepted' };
            return r;
        });
        setRequests(updated);
        localStorage.setItem('bookooda_incoming_requests', JSON.stringify(updated));
        
        // Auto add to Active Clients
        const activeSaved = localStorage.getItem('bookooda_active_clients_list');
        let activeList = [];
        if (activeSaved) {
            try { activeList = JSON.parse(activeSaved); } catch(e){}
        }
        
        const currentReq = requests.find(r => r.id === reqId);
        if (currentReq) {
            const newClient = {
                id: `CL-${String(activeList.length + 1).padStart(3, '0')}`,
                name: currentReq.client,
                service: currentReq.service === 'Visa' ? 'Turkey Visa' : currentReq.service === 'Flight' ? 'Dubai Flight' : 'Travel Consultation',
                startDate: new Date().toISOString().split('T')[0],
                progress: 20,
                status: 'Documents Pending',
                email: currentReq.email || `${currentReq.client.split(' ')[0].toLowerCase()}@email.com`,
                phone: `+92 3${Math.floor(Math.random() * 9)}${Math.floor(Math.random() * 9)} ${Math.floor(1000000 + Math.random() * 9000000)}`
            };
            activeList.push(newClient);
            localStorage.setItem('bookooda_active_clients_list', JSON.stringify(activeList));
        }

        if (selectedRequest && selectedRequest.id === reqId) {
            setSelectedRequest(null);
        }
    };

    const handleReject = (reqId) => {
        const updated = requests.map(r => {
            if (r.id === reqId) return { ...r, status: 'Rejected' };
            return r;
        });
        setRequests(updated);
        localStorage.setItem('bookooda_incoming_requests', JSON.stringify(updated));
        
        if (selectedRequest && selectedRequest.id === reqId) {
            setSelectedRequest(null);
        }
    };

    // Filter requests
    const filteredRequests = requests.filter(req => {
        const matchesName = req.client.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            req.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'All' ? true : req.status === statusFilter;
        const matchesDate = dateFilter ? req.date === dateFilter : true;
        return matchesName && matchesStatus && matchesDate;
    });

    const newRequests = requests.filter(r => r.status === 'New');

    return (
        <div className="space-y-6 max-w-7xl relative">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Incoming Requests</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Manage new client requests</p>
                </div>
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => setStatusFilter(statusFilter === 'New' ? 'All' : 'New')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold select-none transition-all active:scale-95 cursor-pointer border ${
                            statusFilter === 'New' 
                                ? 'bg-blue-600 border-blue-600 text-white shadow-sm' 
                                : 'bg-blue-50 border-blue-100 text-blue-700 hover:bg-blue-100'
                        }`}
                        title="Click to filter New"
                    >
                        {requests.filter((r) => r.status === 'New').length} New
                    </button>
                    <button 
                        onClick={() => setStatusFilter(statusFilter === 'Pending' ? 'All' : 'Pending')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold select-none transition-all active:scale-95 cursor-pointer border ${
                            statusFilter === 'Pending' 
                                ? 'bg-amber-600 border-amber-600 text-white shadow-sm' 
                                : 'bg-amber-50 border-amber-100 text-amber-700 hover:bg-amber-100'
                        }`}
                        title="Click to filter Pending"
                    >
                        {requests.filter((r) => r.status === 'Pending').length} Pending
                    </button>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm animate-fadeIn text-left">
                <div className="flex items-center gap-3 w-full md:w-auto flex-1">
                    {/* Search by Name */}
                    <div className="relative w-full md:max-w-md">
                        <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Search traveler by name or email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-slate-800"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-3 flex-wrap w-full md:w-auto">
                    {/* Status Dropdown */}
                    <div className="relative w-full sm:w-auto">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="appearance-none bg-white border border-slate-200 rounded-xl px-4 py-2.5 pr-10 text-xs font-bold text-slate-700 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer w-full"
                        >
                            <option value="All">All Statuses</option>
                            <option value="New">New Requests</option>
                            <option value="Pending">Pending Inquiries</option>
                            <option value="Accepted">Accepted (Processing)</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </div>

                    {/* Date Filter */}
                    <div className="relative w-full sm:w-auto">
                        <input
                            type="date"
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                            className="bg-white border border-slate-200 rounded-xl px-4 py-2 pr-4 text-xs font-bold text-slate-700 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer h-[38px] w-full"
                        />
                    </div>

                    {/* Clear Filters */}
                    {(searchQuery || statusFilter !== 'All' || dateFilter) && (
                        <button
                            onClick={() => {
                                setSearchQuery('');
                                setStatusFilter('All');
                                setDateFilter('');
                            }}
                            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 w-full sm:w-auto justify-center"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 stroke-[2.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Clear
                        </button>
                    )}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden text-left animate-fadeIn">
                <div className="overflow-x-auto">
                    {filteredRequests.length === 0 ? (
                        <div className="px-6 py-16 text-center flex flex-col items-center justify-center">
                            <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 mb-3 border border-slate-100 shadow-inner">
                                <Inbox size={24} />
                            </div>
                            <h3 className="font-bold text-sm text-slate-800">No requests found</h3>
                            <p className="text-xs text-slate-500 mt-1 max-w-xs">We couldn't find any inquiries matching your filters. Try adjusting your parameters.</p>
                        </div>
                    ) : (
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/50">
                                    {['Client Name', 'Service Type', 'Date', 'Budget', 'Status', 'Actions'].map((h) => (
                                        <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredRequests.map((req) => (
                                    <tr 
                                        key={req.id} 
                                        onClick={() => setSelectedRequest(req)}
                                        className="hover:bg-gray-50/50 transition-colors cursor-pointer text-left group"
                                    >
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-medium text-gray-800 group-hover:text-indigo-600 transition-colors">{req.client}</p>
                                                <p className="text-xs text-gray-500">{req.email}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium">{req.service}</span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{req.date}</td>
                                        <td className="px-6 py-4 font-semibold text-gray-900 whitespace-nowrap">{req.budget}</td>
                                        <td className="px-6 py-4"><StatusBadge status={req.status} /></td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                {req.status === 'New' || req.status === 'Pending' ? (
                                                    <>
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); handleAccept(req.id); }}
                                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition-colors cursor-pointer select-none"
                                                        >
                                                            <Check size={14} /> Accept
                                                        </button>
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); handleReject(req.id); }}
                                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors cursor-pointer select-none"
                                                        >
                                                            <X size={14} /> Reject
                                                        </button>
                                                    </>
                                                ) : null}
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); setSelectedRequest(req); }}
                                                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors cursor-pointer"
                                                    title="View Details"
                                                >
                                                    <Eye size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* ── STATEFUL NOTIFICATION ALERT DRAWER ── */}
            {showNotification && newRequests.length > 0 && (
                <div className="fixed bottom-6 right-6 z-[200] max-w-sm w-full bg-white/95 backdrop-blur-md rounded-2xl border border-indigo-100 shadow-[0_12px_40px_rgba(79,70,229,0.12)] p-4 sm:p-5 flex items-start gap-4 animate-slideIn select-none text-left font-sans">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 shadow-inner">
                        <Bell className="w-5 h-5 text-indigo-600 animate-bounce" />
                    </div>
                    <div className="flex-1 space-y-1">
                        <div className="flex justify-between items-start">
                            <h4 className="font-extrabold text-sm text-slate-800 leading-none">New Inquiries!</h4>
                            <button 
                                onClick={() => setShowNotification(false)}
                                className="text-slate-400 hover:text-slate-600 rounded p-0.5 hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                                <X size={14} className="stroke-[2.5]" />
                            </button>
                        </div>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed">
                            You have <span className="font-bold text-indigo-600 font-mono">{newRequests.length} new</span> traveler requests awaiting response:
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1.5">
                            {newRequests.map(r => (
                                <span key={r.id} className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100 text-[10px] font-bold text-indigo-650 font-sans">
                                    {r.client} ({r.service})
                                </span>
                            ))}
                        </div>
                        <div className="pt-3 flex gap-2">
                            <button
                                onClick={() => {
                                    setStatusFilter('New');
                                    setShowNotification(false);
                                }}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold shadow-md shadow-indigo-600/10 active:scale-95 transition-all cursor-pointer border border-indigo-600"
                            >
                                Filter New
                            </button>
                            <button
                                onClick={() => {
                                    setSelectedRequest(newRequests[0]);
                                    setShowNotification(false);
                                }}
                                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                            >
                                View First
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── INCOMING REQUEST DETAILS MODAL ── */}
            {selectedRequest && (() => {
                const req = selectedRequest;
                return (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[150] flex items-center justify-center p-4" onClick={() => setSelectedRequest(null)}>
                        <div 
                            className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto border border-slate-200/50 shadow-2xl p-6 relative animate-fadeIn flex flex-col gap-5 text-left font-sans scrollbar-thin"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Close Button */}
                            <button
                                onClick={() => setSelectedRequest(null)}
                                className="absolute top-5 right-5 p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                            >
                                <X size={16} className="stroke-[2.5]" />
                            </button>
 
                            {/* Header */}
                            <div className="border-b border-gray-100 pb-4">
                                <div className="flex items-center gap-2 mb-1.5">
                                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-indigo-50 text-indigo-600 border border-indigo-100 select-none">
                                        Client Inquiry
                                    </span>
                                    <span className="text-xs font-mono font-bold text-slate-400">ID: {req.id}</span>
                                </div>
                                <h3 className="text-base font-black text-slate-900">{req.client}</h3>
                                <p className="text-xs text-gray-500 mt-0.5">Incoming Request Details</p>
                            </div>

                            {/* Request Info */}
                            <div className="space-y-3.5 text-xs font-semibold text-slate-600">
                                <div className="flex justify-between border-b border-slate-50 pb-2">
                                    <span className="text-slate-400">Requested Service:</span>
                                    <span className="font-bold text-slate-800">{req.service}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-50 pb-2">
                                    <span className="text-slate-400">Request Date:</span>
                                    <span className="font-bold text-slate-800">{req.date}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-50 pb-2">
                                    <span className="text-slate-400">Assigned Budget:</span>
                                    <span className="font-bold text-emerald-600">{req.budget}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-50 pb-2">
                                    <span className="text-slate-400">Contact Email:</span>
                                    <span className="font-mono font-bold text-indigo-600">{req.email}</span>
                                </div>
                            </div>

                            {/* Paperwork / Uploads Checklist */}
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                                <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Uploaded Paperwork</p>
                                <div className="space-y-2.5 text-xs font-bold text-slate-700">
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 rounded bg-emerald-500 flex items-center justify-center text-white shrink-0 text-[10px] font-bold">✓</div>
                                        <span>Passport front Page Scan</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 rounded bg-emerald-500 flex items-center justify-center text-white shrink-0 text-[10px] font-bold">✓</div>
                                        <span>Traveler White-Bg Photograph</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 rounded bg-emerald-500 flex items-center justify-center text-white shrink-0 text-[10px] font-bold">✓</div>
                                        <span>6-Month Bank Statement PDF</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 rounded bg-slate-200 flex items-center justify-center text-white shrink-0 text-[10px] font-bold"></div>
                                        <span className="text-slate-400 line-through">NOC Letter from Employer (Not Uploaded)</span>
                                    </div>
                                </div>
                            </div>

                            {/* Request Notes */}
                            <div className="space-y-1">
                                <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Traveler Notes</p>
                                <p className="text-xs text-slate-600 leading-relaxed font-medium bg-indigo-50/10 p-3 rounded-xl border border-indigo-100/30">
                                    "I am planning a visit next month. All documents are ready except for the NOC letter, which I can obtain in 2 days. Please let me know if we can start file processing."
                                </p>
                            </div>

                            {/* Action Buttons */}
                            {req.status === 'New' || req.status === 'Pending' ? (
                                <div className="flex gap-3 pt-2">
                                    <button
                                        onClick={() => handleReject(req.id)}
                                        className="flex-1 py-3 border border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-xl text-xs font-bold transition-all cursor-pointer text-center select-none"
                                    >
                                        Reject Request
                                    </button>
                                    <button
                                        onClick={() => handleAccept(req.id)}
                                        className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer text-center select-none"
                                    >
                                        Accept & Active
                                    </button>
                                </div>
                            ) : (
                                <div className="pt-2 text-center text-xs font-bold text-slate-500">
                                    This request is already <span className="text-indigo-600 uppercase font-black">{req.status}</span>
                                </div>
                            )}
                        </div>
                    </div>
                );
            })()}
        </div>
    );
};

export default IncomingRequests;
