import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
    Briefcase, Globe, Compass, Wallet, Users, CheckCircle, Clock, AlertTriangle, 
    ChevronRight, ArrowUpRight, Star, LayoutGrid, Sparkles, UserCheck, ShieldCheck, 
    TrendingUp, Eye, FileText, MessageSquare
} from 'lucide-react';

const IndividualAgentDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Load portalState to calculate progress banner and check active services
    const [portalState, setPortalState] = useState(() => {
        const defaultState = {
            selectedServices: [],
            visaConfig: { countries: [], pricing: {} },
            eVisaConfig: { countries: [], pricing: {} },
            guideConfig: { languages: [], regions: [] },
            companyConfig: { companyName: '', registrationNumber: '', uploadedFiles: {} },
            verificationSubmitted: false
        };

        const stored = localStorage.getItem('bookooda_agent_portal_state');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                return { ...defaultState, ...parsed };
            } catch (e) {
                console.error(e);
            }
        }
        return defaultState;
    });

    // Mock Booking Requests
    const [bookingRequests, setBookingRequests] = useState([
        { id: 'req-101', client: 'Ali Raza', service: 'Visa Processing', target: 'Canada', fee: 18000, date: 'Today, 11:20 AM', status: 'Pending' },
        { id: 'req-102', client: 'Amina Sheikh', service: 'E-Visa Filing', target: 'Turkey', fee: 9500, date: 'Today, 08:15 AM', status: 'Pending' },
        { id: 'req-103', client: 'John Miller', service: 'Tour Guide Consultation', target: 'Lahore (Walled City)', fee: 15000, date: 'Yesterday', status: 'Accepted' },
        { id: 'req-104', client: 'Zainab Noor', service: 'Visa Processing', target: 'Saudi Arabia', fee: 12000, date: '2 days ago', status: 'Pending' }
    ]);

    // Active Consultations
    const [activeClients, setActiveClients] = useState([
        { id: 'c-1', name: 'Muhammad Bilal', service: 'Visa Filing (Canada)', progress: 80, stage: 'Embassy Appointment', status: 'Action Required', date: 'June 04, 2026' },
        { id: 'c-2', name: 'Ayesha Sana', service: 'E-Visa (Turkey)', progress: 45, stage: 'Documents Uploaded', status: 'Under Review', date: 'June 08, 2026' },
        { id: 'c-3', name: 'Hamza Malik', service: 'Tour Guide (Murree & Galyat)', progress: 100, stage: 'Tour Completed', status: 'Completed', date: 'May 28, 2026' },
        { id: 'c-4', name: 'Sarah Connor', service: 'Visa Filing (UAE)', progress: 15, stage: 'Application Draft', status: 'Pending FBR Tax Scan', date: 'June 15, 2026' }
    ]);

    const [notification, setNotification] = useState(null);

    const triggerNotification = (msg) => {
        setNotification(msg);
        setTimeout(() => setNotification(null), 3000);
    };

    const handleAcceptRequest = (id) => {
        setBookingRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'Accepted' } : r));
        const req = bookingRequests.find(r => r.id === id);
        triggerNotification(`Accepted consultation request from ${req.client}.`);
    };

    const handleRejectRequest = (id) => {
        setBookingRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'Rejected' } : r));
        const req = bookingRequests.find(r => r.id === id);
        triggerNotification(`Declined request from ${req.client}.`);
    };

    // Calculate dynamic completion score from Profile fields (stored in Local Storage)
    const isVisaSelected = portalState.selectedServices?.includes('visa') || false;
    const isEvisaSelected = portalState.selectedServices?.includes('evisa') || false;
    const isGuideSelected = portalState.selectedServices?.includes('guide') || false;

    const isVisaCompleted = isVisaSelected && Array.isArray(portalState.visaConfig?.countries) && portalState.visaConfig.countries.length > 0;
    const isEvisaCompleted = isEvisaSelected && Array.isArray(portalState.eVisaConfig?.countries) && portalState.eVisaConfig.countries.length > 0;
    const isGuideCompleted = isGuideSelected && Array.isArray(portalState.guideConfig?.languages) && portalState.guideConfig.languages.length > 0;

    const isCompanyCompleted = portalState.companyConfig?.companyName?.trim() && Object.keys(portalState.companyConfig?.uploadedFiles || {}).length >= 2;

    const modules = [
        { id: 'personal', completed: true },
        { id: 'otp', completed: true },
        { id: 'visa', completed: isVisaCompleted, active: isVisaSelected },
        { id: 'evisa', completed: isEvisaCompleted, active: isEvisaSelected },
        { id: 'guide', completed: isGuideCompleted, active: isGuideSelected },
        { id: 'company', completed: isCompanyCompleted }
    ];

    const activeCount = modules.filter(m => m.active !== false).length;
    const completedCount = modules.filter(m => m.completed && m.active !== false).length;
    const profileProgress = Math.round((completedCount / activeCount) * 100);

    const overallVerificationStatus = portalState.verificationSubmitted 
        ? 'Under Review' 
        : profileProgress === 100 
            ? 'Verified' 
            : 'Pending Verification';

    // Chart Data
    const chartMonths = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'];
    const chartEarnings = [120000, 145000, 190000, 185000, 240000, 310000];

    return (
        <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
            {/* Main Area */}
            <div className="flex-1 flex flex-col overflow-hidden h-full">
                
                {/* Scrollable Dashboard view */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
                    
                    {/* Floating Toast Notification */}
                    {notification && (
                        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-bold py-3.5 px-6 rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-800 animate-fadeIn">
                            <CheckCircle size={14} className="text-emerald-400" />
                            {notification}
                        </div>
                    )}

                    <div className="max-w-5xl mx-auto space-y-8 text-left">

                        {/* Welcome Dashboard Banner */}
                        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="absolute right-0 top-0 w-80 h-80 bg-indigo-500/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl pointer-events-none" />
                            <div className="space-y-2 relative z-10">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                                        Welcome, {user?.name || 'Partner'}
                                    </h1>
                                    <span className="px-2 py-0.5 bg-indigo-500/25 text-indigo-300 text-[9px] font-black uppercase rounded border border-indigo-500/30 tracking-wider">
                                        Freelancer
                                    </span>
                                </div>
                                <p className="text-slate-300 text-sm max-w-xl font-normal leading-relaxed">
                                    Track earnings, accept incoming visa files, and monitor client submissions in real-time.
                                </p>
                            </div>

                            {/* Verification status display */}
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4 shrink-0 backdrop-blur-md relative z-10">
                                <div className="text-left">
                                    <span className="block text-[9px] font-black uppercase tracking-wider text-slate-400 leading-none mb-1.5">Verification status</span>
                                    <span className={`text-xs font-black px-2.5 py-1 rounded-lg flex items-center gap-1.5 border
                                        ${overallVerificationStatus === 'Verified' 
                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                                            : overallVerificationStatus === 'Under Review'
                                                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 animate-pulse'
                                                : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'}`}>
                                        {overallVerificationStatus === 'Verified' ? (
                                            <CheckCircle size={12} className="stroke-[2.5]" />
                                        ) : (
                                            <Clock size={12} className="stroke-[2.5]" />
                                        )}
                                        {overallVerificationStatus}
                                    </span>
                                </div>
                                <div className="w-px bg-white/10 h-10" />
                                <div>
                                    <span className="block text-[9px] font-black uppercase tracking-wider text-slate-400 leading-none mb-1.5">Completion</span>
                                    <span className="text-sm font-black text-white">{profileProgress}%</span>
                                </div>
                            </div>
                        </div>

                        {/* Dynamic Alert Banner for incomplete Profiles */}
                        {profileProgress < 100 && (
                            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 rounded-2xl p-5 flex items-start gap-4">
                                <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={20} />
                                <div className="space-y-1">
                                    <h4 className="font-extrabold text-sm text-slate-800">Verification Steps Incomplete ({profileProgress}%)</h4>
                                    <p className="text-xs text-slate-600 leading-relaxed">
                                        Please complete all service pricing lists, social links, CNIC uploads, and bank accounts in your <span className="font-extrabold text-indigo-600 cursor-pointer hover:underline" onClick={() => navigate('/dashboard/individualagent/profile')}>Profile Settings</span> to unlock directory listing and direct user messages.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* KPI Metrics Dashboard Cards Grid */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                            
                            {/* Total Revenue */}
                            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3 hover:shadow-md transition-all">
                                <div className="flex justify-between items-center">
                                    <div className="w-9 h-9 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                                        <Wallet size={16} />
                                    </div>
                                    <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md font-black uppercase tracking-wider flex items-center gap-0.5">
                                        <ArrowUpRight size={10} /> 14.8%
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Revenue</span>
                                    <span className="block text-xl font-black text-slate-800 mt-1 font-mono">PKR 342,000</span>
                                </div>
                            </div>

                            {/* Active Cases */}
                            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3 hover:shadow-md transition-all">
                                <div className="flex justify-between items-center">
                                    <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                                        <Users size={16} />
                                    </div>
                                    <span className="text-xs text-indigo-600 font-bold">12 Clients</span>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Consultations</span>
                                    <span className="block text-xl font-black text-slate-800 mt-1 font-mono">8 Live Cases</span>
                                </div>
                            </div>

                            {/* Completed Filings */}
                            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3 hover:shadow-md transition-all">
                                <div className="flex justify-between items-center">
                                    <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                                        <CheckCircle size={16} />
                                    </div>
                                    <span className="text-xs text-blue-600 font-semibold">94.8% Rate</span>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completed Filings</span>
                                    <span className="block text-xl font-black text-slate-800 mt-1 font-mono">48 Cases</span>
                                </div>
                            </div>

                            {/* Customer Rating */}
                            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3 hover:shadow-md transition-all">
                                <div className="flex justify-between items-center">
                                    <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                                        <Star size={16} className="fill-amber-500 text-amber-500" />
                                    </div>
                                    <span className="text-xs text-amber-600 font-bold flex items-center gap-0.5">
                                        5.0 <Star size={10} className="fill-amber-500 text-amber-500" />
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Consultant Rating</span>
                                    <span className="block text-xl font-black text-slate-800 mt-1 font-mono">4.9 / 5.0</span>
                                </div>
                            </div>
                        </div>

                        {/* Analytics Graph & Active Services Overview */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                            
                            {/* Performance chart card */}
                            <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                                <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
                                    <div>
                                        <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-1.5">
                                            <TrendingUp size={16} className="text-indigo-600" /> Monthly Earning Trends
                                        </h3>
                                        <p className="text-[10px] text-slate-400 font-bold mt-0.5">GROSS MONTHLY INCOME TRACKING</p>
                                    </div>
                                    <span className="text-xs text-indigo-600 font-extrabold font-mono">PKR +180K/mo Avg</span>
                                </div>

                                {/* Custom SVG premium wave chart */}
                                <div className="w-full h-56 pt-2">
                                    <svg viewBox="0 0 500 200" className="w-full h-full">
                                        <defs>
                                            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                                                <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                                            </linearGradient>
                                        </defs>

                                        {/* Chart Grid Lines */}
                                        <line x1="50" y1="30" x2="480" y2="30" stroke="#f1f5f9" strokeWidth="1" />
                                        <line x1="50" y1="80" x2="480" y2="80" stroke="#f1f5f9" strokeWidth="1" />
                                        <line x1="50" y1="130" x2="480" y2="130" stroke="#f1f5f9" strokeWidth="1" />
                                        <line x1="50" y1="180" x2="480" y2="180" stroke="#e2e8f0" strokeWidth="1.5" />

                                        {/* Gradient Area under curve */}
                                        <path 
                                            d="M 50,180 L 50,140 L 130,125 L 210,95 L 290,105 L 370,75 L 450,45 L 450,180 Z" 
                                            fill="url(#chartGradient)" 
                                        />

                                        {/* Main Curve Line */}
                                        <path 
                                            d="M 50,140 L 130,125 L 210,95 L 290,105 L 370,75 L 450,45" 
                                            fill="none" 
                                            stroke="#4f46e5" 
                                            strokeWidth="3.5" 
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />

                                        {/* Dot Points */}
                                        <circle cx="50" cy="140" r="5" fill="#4f46e5" stroke="#ffffff" strokeWidth="1.5" />
                                        <circle cx="130" cy="125" r="5" fill="#4f46e5" stroke="#ffffff" strokeWidth="1.5" />
                                        <circle cx="210" cy="95" r="5" fill="#4f46e5" stroke="#ffffff" strokeWidth="1.5" />
                                        <circle cx="290" cy="105" r="5" fill="#4f46e5" stroke="#ffffff" strokeWidth="1.5" />
                                        <circle cx="370" cy="75" r="5" fill="#4f46e5" stroke="#ffffff" strokeWidth="1.5" />
                                        <circle cx="450" cy="45" r="5" fill="#4f46e5" stroke="#ffffff" strokeWidth="1.5" />

                                        {/* Labels */}
                                        <text x="50" y="195" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold">Dec</text>
                                        <text x="130" y="195" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold">Jan</text>
                                        <text x="210" y="195" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold">Feb</text>
                                        <text x="290" y="195" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold">Mar</text>
                                        <text x="370" y="195" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold">Apr</text>
                                        <text x="450" y="195" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold">May</text>

                                        {/* Price markers on Y axis */}
                                        <text x="42" y="33" textAnchor="end" fill="#94a3b8" fontSize="7" fontWeight="bold">300K</text>
                                        <text x="42" y="83" textAnchor="end" fill="#94a3b8" fontSize="7" fontWeight="bold">200K</text>
                                        <text x="42" y="133" textAnchor="end" fill="#94a3b8" fontSize="7" fontWeight="bold">100K</text>
                                        <text x="42" y="183" textAnchor="end" fill="#94a3b8" fontSize="7" fontWeight="bold">0</text>
                                    </svg>
                                </div>
                            </div>

                            {/* Active Services Status sidebar checklist */}
                            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                                <div className="space-y-4">
                                    <div className="border-b border-slate-100 pb-3">
                                        <h3 className="font-extrabold text-sm text-slate-800">My Consultation Offerings</h3>
                                        <p className="text-[10px] text-slate-400 font-bold mt-0.5">CURRENT SERVICE LISTINGS STATUS</p>
                                    </div>

                                    {/* Visa Processing */}
                                    <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/50 rounded-2xl">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                                                <Briefcase size={15} />
                                            </div>
                                            <div className="text-left">
                                                <span className="block text-xs font-extrabold text-slate-800 leading-none">Visa Services</span>
                                                <span className="block text-[9px] text-slate-400 font-bold mt-1">
                                                    {isVisaCompleted ? `${portalState.visaConfig?.countries?.length || 0} Countries` : 'Omitted/Not Configured'}
                                                </span>
                                            </div>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider
                                            ${isVisaCompleted ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-450'}`}>
                                            {isVisaCompleted ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>

                                    {/* E-Visa Processing */}
                                    <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/50 rounded-2xl">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center">
                                                <Globe size={15} />
                                            </div>
                                            <div className="text-left">
                                                <span className="block text-xs font-extrabold text-slate-800 leading-none">E-Visa Portal</span>
                                                <span className="block text-[9px] text-slate-400 font-bold mt-1">
                                                    {isEvisaCompleted ? `${portalState.eVisaConfig?.countries?.length || 0} Countries` : 'Omitted/Not Configured'}
                                                </span>
                                            </div>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider
                                            ${isEvisaCompleted ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-450'}`}>
                                            {isEvisaCompleted ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>

                                    {/* Tour Guide */}
                                    <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/50 rounded-2xl">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
                                                <Compass size={15} />
                                            </div>
                                            <div className="text-left">
                                                <span className="block text-xs font-extrabold text-slate-800 leading-none">Tour Guide</span>
                                                <span className="block text-[9px] text-slate-400 font-bold mt-1">
                                                    {isGuideCompleted ? `${portalState.guideConfig?.regions?.length || 0} Cities` : 'Omitted/Not Configured'}
                                                </span>
                                            </div>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider
                                            ${isGuideCompleted ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-450'}`}>
                                            {isGuideCompleted ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>

                                <button 
                                    onClick={() => navigate('/dashboard/individualagent/profile')}
                                    className="w-full mt-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-extrabold rounded-xl transition-colors cursor-pointer text-center"
                                >
                                    Modify Offerings
                                </button>
                            </div>
                        </div>

                        {/* Recent Booking Requests Table */}
                        <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-sm">
                            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
                                <div>
                                    <h3 className="font-extrabold text-sm text-slate-800">Incoming Consultations Requests</h3>
                                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">DIRECT B2B BOOKING LEADS</p>
                                </div>
                                <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-xl">
                                    {bookingRequests.filter(r => r.status === 'Pending').length} Pending
                                </span>
                            </div>

                            <div className="divide-y divide-slate-100">
                                {bookingRequests.map((req, index) => (
                                    <div key={`${req.id || 'req'}-${index}`} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/40 transition-colors">
                                        <div className="flex items-center gap-3 text-left">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-black text-slate-700 text-xs shrink-0">
                                                {req.client.charAt(0)}
                                            </div>
                                            <div className="space-y-0.5">
                                                <span className="block text-xs font-extrabold text-slate-800">{req.client}</span>
                                                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none">
                                                    {req.service} ({req.target})
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-5 justify-between sm:justify-end">
                                            <div className="text-right">
                                                <span className="block text-xs font-black text-slate-800 font-mono">PKR {req.fee}</span>
                                                <span className="block text-[9px] text-slate-400 font-medium">{req.date}</span>
                                            </div>

                                            {req.status === 'Pending' ? (
                                                <div className="flex items-center gap-2">
                                                    <button 
                                                        onClick={() => handleAcceptRequest(req.id)}
                                                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-750 text-[10px] font-black text-white rounded-lg transition-colors cursor-pointer"
                                                    >
                                                        Accept
                                                    </button>
                                                    <button 
                                                        onClick={() => handleRejectRequest(req.id)}
                                                        className="px-3.5 py-1.5 border border-slate-200 hover:bg-red-50 hover:text-red-600 text-[10px] font-bold text-slate-600 rounded-lg transition-all cursor-pointer"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border
                                                    ${req.status === 'Accepted' 
                                                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                                                        : 'bg-red-50 border-red-200 text-red-700'}`}>
                                                    {req.status}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Active Clients case tracker */}
                        <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-sm">
                            <div className="px-6 py-5 border-b border-slate-100">
                                <h3 className="font-extrabold text-sm text-slate-800">Active Consultations Pipeline</h3>
                                <p className="text-[10px] text-slate-400 font-bold mt-0.5">REAL-TIME FILINGS AND COMPLIANCE MONITORING</p>
                            </div>

                            <div className="divide-y divide-slate-100">
                                {activeClients.map((c, index) => (
                                    <div key={`${c.id || 'client'}-${index}`} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-slate-50/20 transition-colors">
                                        <div className="flex items-start gap-3.5 text-left md:w-1/3">
                                            <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center font-extrabold text-slate-650 text-xs shrink-0">
                                                {c.name.charAt(0)}
                                            </div>
                                            <div>
                                                <h4 className="font-extrabold text-slate-800 text-sm">{c.name}</h4>
                                                <p className="text-xs text-slate-400 font-bold uppercase mt-0.5 leading-none">{c.service}</p>
                                            </div>
                                        </div>

                                        {/* Progress wave */}
                                        <div className="flex-1 text-left space-y-1.5">
                                            <div className="flex justify-between items-center text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
                                                <span>Filing Progress: {c.stage}</span>
                                                <span className="text-indigo-600 font-mono">{c.progress}%</span>
                                            </div>
                                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                                <div 
                                                    className={`h-full rounded-full transition-all duration-500
                                                        ${c.progress === 100 
                                                            ? 'bg-emerald-500' 
                                                            : c.status === 'Action Required'
                                                                ? 'bg-rose-500'
                                                                : 'bg-indigo-600'}`}
                                                    style={{ width: `${c.progress}%` }} 
                                                />
                                            </div>
                                        </div>

                                        {/* Status Tag */}
                                        <div className="flex items-center gap-4 justify-between md:justify-end md:w-1/4">
                                            <div className="text-right">
                                                <span className={`px-2.5 py-1 rounded-xl text-[9px] font-black uppercase border tracking-wider
                                                    ${c.progress === 100 
                                                        ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
                                                        : c.status === 'Action Required'
                                                            ? 'bg-rose-50 border-rose-100 text-rose-700 animate-pulse'
                                                            : 'bg-amber-50 border-amber-100 text-amber-700'}`}>
                                                    {c.status}
                                                </span>
                                            </div>
                                            <span className="text-[10px] text-slate-450 font-bold font-mono shrink-0">{c.date}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default IndividualAgentDashboard;
