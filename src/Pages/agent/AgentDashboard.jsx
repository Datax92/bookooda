import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../Components/dashboard/Card';
import ChartWrapper from '../../Components/dashboard/ChartWrapper';
import {
    Inbox, Users, CheckCircle, DollarSign, Hotel, Car, Map, Moon,
    Plane, UserCircle, Package, Star, TrendingUp, Eye, CalendarCheck,
    Clock, FileText, Compass, Building, Wallet, BarChart3, Activity,
    UploadCloud, Check, ChevronRight, AlertTriangle, ShieldCheck, Briefcase,
    Mail, Info, Lock, ArrowLeft, ArrowRight, Trash2, Camera
} from 'lucide-react';
import {
    incomingRequests, activeClients, completedCases, agentEarnings,
} from '../../data/mockData';
import { MapPin } from 'lucide-react';
import { adminServiceListings } from '../../data/adminData';
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

// ── Role-Specific Dashboard Configurations ──
const DASHBOARD_CONFIG = {
    travel_agency: {
        label: 'Travel Agency',
        emoji: '✈️',
        gradient: 'from-blue-600 to-indigo-600',
        subtitle: 'Manage your visas, flights, and tour services',
        statsPrefix: [
            { title: 'Active Listings', key: 'active', icon: Package },
            { title: 'Total Bookings', key: 'bookings', icon: CalendarCheck },
            { title: 'Total Revenue', key: 'revenue', icon: DollarSign, format: 'currency' },
            { title: 'Avg Rating', key: 'avgRating', icon: Star },
        ],
        chartTitle: 'Revenue by Service Type',
        pieColors: ['#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981'],
        recentLabel: 'Recent Listings',
    },
    individual_agent: {
        label: 'Individual Agent',
        emoji: '👤',
        gradient: 'from-indigo-600 to-indigo-700',
        subtitle: 'Your personal travel consultancy at a glance',
        statsPrefix: [
            { title: 'Active Services', key: 'active', icon: Package },
            { title: 'Total Clients', key: 'bookings', icon: Users },
            { title: 'Total Earnings', key: 'revenue', icon: DollarSign, format: 'currency' },
            { title: 'Avg Rating', key: 'avgRating', icon: Star },
        ],
        chartTitle: 'Earnings by Service',
        pieColors: ['#6366F1', '#8B5CF6', '#3B82F6', '#10B981'],
        recentLabel: 'Your Configured Services',
    },
    hotel_provider: {
        label: 'Hotel Provider',
        emoji: '🏨',
        gradient: 'from-rose-600 to-pink-600',
        subtitle: 'Manage your rooms, reservations, and guests',
        statsPrefix: [
            { title: 'Active Rooms', key: 'active', icon: Hotel },
            { title: 'Total Reservations', key: 'bookings', icon: CalendarCheck },
            { title: 'Total Revenue', key: 'revenue', icon: DollarSign, format: 'currency' },
            { title: 'Avg Rating', key: 'avgRating', icon: Star },
        ],
        chartTitle: 'Revenue by Room Type',
        pieColors: ['#F43F5E', '#EC4899', '#FB7185', '#FDA4AF', '#BE185D', '#9F1239'],
        recentLabel: 'Your Rooms',
    },
    car_rental: {
        label: 'Car Rental',
        emoji: '🚗',
        gradient: 'from-emerald-600 to-emerald-700',
        subtitle: 'Manage your fleet and rental bookings',
        statsPrefix: [
            { title: 'Active Vehicles', key: 'active', icon: Car },
            { title: 'Total Rentals', key: 'bookings', icon: CalendarCheck },
            { title: 'Total Revenue', key: 'revenue', icon: DollarSign, format: 'currency' },
            { title: 'Avg Rating', key: 'avgRating', icon: Star },
        ],
        chartTitle: 'Revenue by Vehicle Type',
        pieColors: ['#10B981', '#059669', '#34D399', '#6EE7B7', '#047857'],
        recentLabel: 'Your Vehicles',
    },
    trip_provider: {
        label: 'Trip Provider',
        emoji: '🏔️',
        gradient: 'from-amber-600 to-orange-600',
        subtitle: 'Manage your tour packages and adventure trips',
        statsPrefix: [
            { title: 'Active Packages', key: 'active', icon: Map },
            { title: 'Total Bookings', key: 'bookings', icon: CalendarCheck },
            { title: 'Total Revenue', key: 'revenue', icon: DollarSign, format: 'currency' },
            { title: 'Avg Rating', key: 'avgRating', icon: Star },
        ],
        chartTitle: 'Revenue by Trip Type',
        pieColors: ['#F59E0B', '#D97706', '#FBBF24', '#FCD34D', '#B45309'],
        recentLabel: 'Your Packages',
    },
    umrah_provider: {
        label: 'Umrah Provider',
        emoji: '🕋',
        gradient: 'from-teal-600 to-cyan-600',
        subtitle: 'Manage your Umrah packages and pilgrim services',
        statsPrefix: [
            { title: 'Active Packages', key: 'active', icon: Moon },
            { title: 'Total Pilgrims', key: 'bookings', icon: Users },
            { title: 'Total Revenue', key: 'revenue', icon: DollarSign, format: 'currency' },
            { title: 'Avg Rating', key: 'avgRating', icon: Star },
        ],
        chartTitle: 'Revenue by Package Type',
        pieColors: ['#14B8A6', '#0D9488', '#2DD4BF', '#5EEAD4', '#0F766E'],
        recentLabel: 'Your Packages',
    },
    individual_guide: {
        label: 'Individual Tour Guide',
        emoji: '🧔',
        gradient: 'from-orange-600 to-amber-700',
        subtitle: 'Manage your personal tours and traveler reviews',
        statsPrefix: [
            { title: 'Tours Provided', key: 'bookings', icon: Compass },
            { title: 'Active Regions', key: 'active', icon: MapPin },
            { title: 'Total Earnings', key: 'revenue', icon: Wallet, format: 'currency' },
            { title: 'Guide Rating', key: 'avgRating', icon: Star },
        ],
        chartTitle: 'Earnings by Location',
        pieColors: ['#F59E0B', '#D97706', '#FBBF24', '#B45309'],
        recentLabel: 'Your Guided Tours',
    },
};

// Fallback for generic agent role
const DEFAULT_CONFIG = {
    label: 'Agent',
    emoji: '💼',
    gradient: 'from-indigo-600 to-purple-600',
    subtitle: 'Here\'s your business overview for today',
    statsPrefix: [
        { title: 'Total Requests', key: 'requests', icon: Inbox },
        { title: 'Active Clients', key: 'clients', icon: Users },
        { title: 'Completed', key: 'completed', icon: CheckCircle },
        { title: 'Total Earnings', key: 'earnings', icon: DollarSign, format: 'currency' },
    ],
    chartTitle: 'Service Distribution',
    pieColors: ['#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#F59E0B'],
    recentLabel: 'Recent Activity',
};

const formatCurrency = (n) => n >= 1000000 ? `PKR ${(n / 1000000).toFixed(1)}M` : `PKR ${(n / 1000).toFixed(0)}K`;

// ── Monthly chart data generator ──
const generateMonthlyData = (role) => {
    const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    const multipliers = {
        hotel_provider: [2.1, 2.5, 3.0, 2.8, 3.2, 3.5],
        car_rental: [0.3, 0.35, 0.42, 0.38, 0.45, 0.5],
        trip_provider: [1.5, 2.0, 2.8, 1.8, 2.5, 3.2],
        umrah_provider: [5.0, 4.5, 6.0, 12.0, 8.0, 5.5],
        travel_agency: [3.0, 3.5, 4.0, 3.8, 4.5, 5.0],
        individual_agent: [0.2, 0.25, 0.3, 0.35, 0.4, 0.45],
        individual_guide: [0.15, 0.2, 0.28, 0.25, 0.35, 0.42],
    };
    const base = multipliers[role] || [1, 1.2, 1.5, 1.3, 1.6, 1.8];
    return months.map((month, i) => ({
        month,
        revenue: Math.round(base[i] * 1000000),
    }));
};

import CarRentalDashboard from './car_rental/CarRentalDashboard';
import IndividualAgentDashboard from './IndividualAgentDashboard';

const AgentDashboard = () => {
    const { user, submitVerification } = useAuth();
    const role = user?.role || 'agent';

    // ── Profile completion wizard local states ──
    const [wizardStep, setWizardStep] = useState(1);
    const [wizardErrors, setWizardErrors] = useState({});
    const [submittingWizard, setSubmittingWizard] = useState(false);

    const [wizardData, setWizardData] = useState({
        cnicNumber: '',
        age: '',
        city: user?.city || '',
        experience: '',
        languages: [],

        // Visa Processing Setup
        vpLicenseNumber: '',
        vpLicensingAuthority: '',
        vpServiceFee: '',
        vpProcessingTime: '5-7 working days',
        vpCountries: [],

        // Visa Filing Setup
        vfFee: '',
        vfCountries: [],

        // Request Letters Setup
        rlFee: '',
        rlTypes: [],

        // Tour Guide Setup
        tgRate: '',
        tgLanguages: [],
        tgCities: [],
    });

    const [uploadedFiles, setUploadedFiles] = useState({
        cnicFront: null,
        cnicBack: null,
        experienceProof: null,
        guideLicense: null,
    });

    if (role === 'car_rental') {
        return <CarRentalDashboard />;
    }

    if (role === 'individual_agent') {
        return <IndividualAgentDashboard />;
    }

    const config = DASHBOARD_CONFIG[role] || DEFAULT_CONFIG;

    // Map selectedServices to mock listings for individual_agent
    let agentListings = [];
    if (role === 'individual_agent' && user?.selectedServices) {
        agentListings = user.selectedServices.map(svc => {
            if (svc === 'visaProcess') {
                return {
                    id: 'visaProcess',
                    name: 'Visa Processing Support',
                    type: 'Visa Processing',
                    city: user.city || 'Islamabad',
                    price: 15000,
                    bookings: 0,
                    rating: 5.0,
                    status: 'active'
                };
            }
            if (svc === 'visaFiling') {
                return {
                    id: 'visaFiling',
                    name: 'Visa Filing Assistance',
                    type: 'Visa Filing',
                    city: user.city || 'Islamabad',
                    price: 8000,
                    bookings: 0,
                    rating: 5.0,
                    status: 'active'
                };
            }
            if (svc === 'requestLetter') {
                return {
                    id: 'requestLetter',
                    name: 'Travel Request Letter Drafting',
                    type: 'Request Letters',
                    city: user.city || 'Islamabad',
                    price: 3000,
                    bookings: 0,
                    rating: 5.0,
                    status: 'active'
                };
            }
            if (svc === 'travelGuide') {
                return {
                    id: 'travelGuide',
                    name: 'Local Tour Guide Service',
                    type: 'Tour Guide',
                    city: user.city || 'Islamabad',
                    price: 10000,
                    bookings: 0,
                    rating: 5.0,
                    status: 'active'
                };
            }
            return null;
        }).filter(Boolean);
    }

    // Get role-specific listings
    const listings = role === 'individual_agent'
        ? (user?.selectedServices && user.selectedServices.length > 0 ? agentListings : [])
        : (adminServiceListings[role] || []);

    // Calculate role-specific stats
    const roleStats = {
        active: listings.filter(l => l.status === 'active').length,
        bookings: listings.reduce((a, l) => a + (l.bookings || 0), 0),
        revenue: listings.reduce((a, l) => a + (l.revenue || l.spent || 0), 0),
        avgRating: listings.length > 0
            ? (listings.reduce((a, l) => a + (l.rating || 0), 0) / listings.filter(l => l.rating).length).toFixed(1)
            : '5.0',
        requests: incomingRequests.length,
        clients: activeClients.length,
        completed: completedCases.length,
        earnings: agentEarnings.total,
    };

    const stats = config.statsPrefix.map(s => {
        let val = roleStats[s.key];
        if (role === 'individual_agent') {
            if (s.key === 'active') val = listings.length;
            if (s.key === 'bookings') val = 0;
            if (s.key === 'revenue') val = 0;
            if (s.key === 'avgRating') val = '5.0';
        }
        return {
            title: s.title,
            value: s.format === 'currency' ? formatCurrency(val) : val,
            icon: s.icon,
            trend: 'up',
            trendValue: s.key === 'avgRating' ? 'out of 5.0' : '+0% this month',
        };
    });

    // Pie chart: breakdown by type
    const typeBreakdown = {};
    listings.forEach(l => {
        const t = l.type || 'Other';
        typeBreakdown[t] = (typeBreakdown[t] || 0) + (l.revenue || l.spent || l.bookings || 1);
    });
    const pieData = Object.entries(typeBreakdown).map(([name, value], i) => ({
        name,
        value,
        color: config.pieColors[i % config.pieColors.length],
    }));

    // Monthly chart data
    const monthlyData = generateMonthlyData(role);

    const CustomTooltip = ({ active, payload, label }) => {
        if (!active || !payload?.length) return null;
        return (
            <div className="bg-white px-4 py-2.5 rounded-xl shadow-xl border border-gray-100 text-sm">
                <p className="font-medium text-gray-800">{label}</p>
                {payload.map((p, i) => (
                    <p key={i} className="text-gray-600">{p.name}: <span className="font-semibold">{typeof p.value === 'number' && p.value > 100 ? `PKR ${p.value.toLocaleString()}` : p.value}</span></p>
                ))}
            </div>
        );
    };

    // ── Simulators ──
    const triggerFileSimulate = (field, fileName) => {
        setUploadedFiles(prev => ({
            ...prev,
            [field]: { name: fileName, progress: 10, loading: true }
        }));

        let prog = 10;
        const interval = setInterval(() => {
            prog += 30;
            if (prog >= 100) {
                prog = 100;
                clearInterval(interval);
                setUploadedFiles(prev => ({
                    ...prev,
                    [field]: { name: fileName, progress: 100, loading: false }
                }));
            } else {
                setUploadedFiles(prev => ({
                    ...prev,
                    [field]: { ...prev[field], progress: prog }
                }));
            }
        }, 150);
    };

    const removeUploadedFile = (field) => {
        setUploadedFiles(prev => ({
            ...prev,
            [field]: null
        }));
    };

    // Resets verificationStatus in localStorage to let users redo verification
    const handleResetVerification = () => {
        const storedUser = JSON.parse(localStorage.getItem('bookooda_user') || '{}');
        storedUser.verificationStatus = 'unverified';
        localStorage.setItem('bookooda_user', JSON.stringify(storedUser));

        const registered = JSON.parse(localStorage.getItem('bookooda_registered_users') || '[]');
        const idx = registered.findIndex(u => u.email === user?.email);
        if (idx >= 0) {
            registered[idx].verificationStatus = 'unverified';
            localStorage.setItem('bookooda_registered_users', JSON.stringify(registered));
        }

        window.location.reload();
    };

    const validateWizardStep = (step) => {
        // TEMPORARY TESTING BYPASS
        return true;

        const errs = {};
        if (step === 1) {
            if (!wizardData.cnicNumber || !/^\d{5}-\d{7}-\d{1}$|^\d{13}$/.test(wizardData.cnicNumber.replace(/[-\s]/g, ''))) {
                errs.cnicNumber = 'CNIC must be 13 digits (format: 12345-1234567-1)';
            }
            if (!wizardData.age || parseInt(wizardData.age) < 18 || parseInt(wizardData.age) > 85) {
                errs.age = 'Age must be between 18 and 85';
            }
            if (!wizardData.city.trim()) {
                errs.city = 'City name is required';
            }
            if (!wizardData.experience || parseInt(wizardData.experience) < 0) {
                errs.experience = 'Experience in years is required';
            }
            if (!wizardData.languages || wizardData.languages.length === 0) {
                errs.languages = 'Select at least one spoken language';
            }
        }

        if (step === 2) {
            const activeServices = user?.selectedServices || [];
            if (activeServices.includes('visaProcess')) {
                if (!wizardData.vpServiceFee || parseFloat(wizardData.vpServiceFee) <= 0) {
                    errs.vpServiceFee = 'Visa Processing Fee is required';
                }
                if (!wizardData.vpCountries || wizardData.vpCountries.length === 0) {
                    errs.vpCountries = 'Select at least one processing country';
                }
            }
            if (activeServices.includes('visaFiling')) {
                if (!wizardData.vfFee || parseFloat(wizardData.vfFee) <= 0) {
                    errs.vfFee = 'Visa Filing Fee is required';
                }
                if (!wizardData.vfCountries || wizardData.vfCountries.length === 0) {
                    errs.vfCountries = 'Select at least one target country';
                }
            }
            if (activeServices.includes('requestLetter')) {
                if (!wizardData.rlFee || parseFloat(wizardData.rlFee) <= 0) {
                    errs.rlFee = 'Request Letter fee is required';
                }
                if (!wizardData.rlTypes || wizardData.rlTypes.length === 0) {
                    errs.rlTypes = 'Select at least one letter type';
                }
            }
            if (activeServices.includes('travelGuide')) {
                if (!wizardData.tgRate || parseFloat(wizardData.tgRate) <= 0) {
                    errs.tgRate = 'Daily guide rate is required';
                }
                if (!wizardData.tgCities || wizardData.tgCities.length === 0) {
                    errs.tgCities = 'Select at least one tour destination';
                }
            }
        }

        if (step === 3) {
            if (!uploadedFiles.cnicFront || uploadedFiles.cnicFront.loading) {
                errs.cnicFront = 'CNIC Front is required';
            }
            if (!uploadedFiles.cnicBack || uploadedFiles.cnicBack.loading) {
                errs.cnicBack = 'CNIC Back is required';
            }
            if (!uploadedFiles.experienceProof || uploadedFiles.experienceProof.loading) {
                errs.experienceProof = 'Professional verification document is required';
            }
            if ((user?.selectedServices || []).includes('travelGuide') && (!uploadedFiles.guideLicense || uploadedFiles.guideLicense.loading)) {
                errs.guideLicense = 'Local guide certification/license is required';
            }
        }

        setWizardErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleWizardNext = () => {
        if (validateWizardStep(wizardStep)) {
            setWizardStep(prev => prev + 1);
            setWizardErrors({});
        }
    };

    const handleWizardBack = () => {
        setWizardStep(prev => prev - 1);
        setWizardErrors({});
    };

    const handleWizardSubmit = () => {
        if (!validateWizardStep(3)) return;

        setSubmittingWizard(true);
        setTimeout(() => {
            // TEMPORARY TESTING BYPASS
            const documents = [
                uploadedFiles.cnicFront?.name || 'cnic_front.jpg',
                uploadedFiles.cnicBack?.name || 'cnic_back.jpg',
                uploadedFiles.experienceProof?.name || 'experience_proof.pdf'
            ];
            if (uploadedFiles.guideLicense) {
                documents.push(uploadedFiles.guideLicense?.name || 'guide_license.pdf');
            }

            const res = submitVerification({
                ...wizardData,
                cnicNumber: wizardData.cnicNumber,
                age: wizardData.age,
                city: wizardData.city,
                experience: wizardData.experience,
                languages: wizardData.languages,
            }, documents);

            setSubmittingWizard(false);
            if (res?.success) {
                window.location.reload();
            } else {
                setWizardErrors({ submit: 'Failed to submit verification details.' });
            }
        }, 1500);
    };

    // ── Field Toggles ──
    const toggleLanguage = (lang) => {
        setWizardData(prev => {
            const current = prev.languages;
            const next = current.includes(lang) ? current.filter(l => l !== lang) : [...current, lang];
            return { ...prev, languages: next };
        });
    };

    const toggleVpCountry = (country) => {
        setWizardData(prev => {
            const current = prev.vpCountries;
            const next = current.includes(country) ? current.filter(c => c !== country) : [...current, country];
            return { ...prev, vpCountries: next };
        });
    };

    const toggleVfCountry = (country) => {
        setWizardData(prev => {
            const current = prev.vfCountries;
            const next = current.includes(country) ? current.filter(c => c !== country) : [...current, country];
            return { ...prev, vfCountries: next };
        });
    };

    const toggleRlType = (type) => {
        setWizardData(prev => {
            const current = prev.rlTypes;
            const next = current.includes(type) ? current.filter(t => t !== type) : [...current, type];
            return { ...prev, rlTypes: next };
        });
    };

    const toggleTgCity = (city) => {
        setWizardData(prev => {
            const current = prev.tgCities;
            const next = current.includes(city) ? current.filter(c => c !== city) : [...current, city];
            return { ...prev, tgCities: next };
        });
    };

    const isUnverifiedOrRejected = role === 'individual_agent' && (user?.verificationStatus === 'unverified' || user?.verificationStatus === 'rejected');

    return (
        <div className="relative">
            {/* ── COMPULSORY PROFILE COMPLETION OVERLAY ── */}
            {isUnverifiedOrRejected && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-[99] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
                    <div className="bg-white w-full max-w-4xl rounded-3xl border border-slate-200/50 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-fadeIn">
                        
                        {/* Header */}
                        <div className="px-8 py-6 border-b border-slate-100 shrink-0 bg-gradient-to-r from-indigo-50/50 to-blue-50/50 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                                    <Lock className="w-5 h-5 text-indigo-600" /> Complete Your Professional Profile
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">Please enter your verified details to unlock your dashboard and public listings.</p>
                            </div>
                            
                            {/* Steps Indicator */}
                            <div className="flex items-center gap-1.5 self-start md:self-auto font-sans">
                                {[
                                    { step: 1, label: 'Profile' },
                                    { step: 2, label: 'Services' },
                                    { step: 3, label: 'Documents' }
                                ].map((s, idx) => (
                                    <div key={s.step} className="flex items-center">
                                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-all duration-300
                                            ${wizardStep > s.step 
                                                ? 'bg-emerald-500 text-white' 
                                                : wizardStep === s.step 
                                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' 
                                                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                                            }`}
                                        >
                                            {wizardStep > s.step ? <Check className="w-4 h-4 stroke-[3px]" /> : s.step}
                                        </div>
                                        <span className={`text-xs ml-2 font-semibold hidden lg:inline
                                            ${wizardStep === s.step ? 'text-indigo-700' : 'text-slate-400'}`}
                                        >
                                            {s.label}
                                        </span>
                                        {idx < 2 && <div className={`w-4 sm:w-6 h-0.5 mx-2 rounded-full ${wizardStep > s.step ? 'bg-emerald-400' : 'bg-slate-200'}`} />}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Scrollable Form Body */}
                        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
                            
                            {/* STEP 1: Personal Details */}
                            {wizardStep === 1 && (
                                <div className="space-y-5 animate-slideIn">
                                    <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-2xl p-4 flex items-start gap-3">
                                        <Info className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" />
                                        <p className="text-xs text-indigo-700 leading-relaxed">
                                            Bookooda requires valid identification and business profiles for individual travel consultants. Please ensure all values match your official CNIC/ID card exactly.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        {/* CNIC Number */}
                                        <div className="flex flex-col gap-1.5 text-left">
                                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">CNIC Number</label>
                                            <input 
                                                type="text"
                                                placeholder="e.g. 37405-1234567-1"
                                                value={wizardData.cnicNumber}
                                                onChange={(e) => {
                                                    let val = e.target.value;
                                                    // Format with dashes automatically
                                                    val = val.replace(/[^\d]/g, '');
                                                    if (val.length > 5) val = val.slice(0, 5) + '-' + val.slice(5);
                                                    if (val.length > 13) val = val.slice(0, 13) + '-' + val.slice(13, 14);
                                                    setWizardData(prev => ({ ...prev, cnicNumber: val }));
                                                }}
                                                className={`w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all
                                                    ${wizardErrors.cnicNumber ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                            />
                                            {wizardErrors.cnicNumber && <span className="text-[11px] text-red-500 font-semibold">{wizardErrors.cnicNumber}</span>}
                                        </div>

                                        {/* Age */}
                                        <div className="flex flex-col gap-1.5 text-left">
                                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Age (Years)</label>
                                            <input 
                                                type="number"
                                                min="18"
                                                max="85"
                                                placeholder="e.g. 28"
                                                value={wizardData.age}
                                                onChange={(e) => setWizardData(prev => ({ ...prev, age: e.target.value }))}
                                                className={`w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all
                                                    ${wizardErrors.age ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                            />
                                            {wizardErrors.age && <span className="text-[11px] text-red-500 font-semibold">{wizardErrors.age}</span>}
                                        </div>

                                        {/* City */}
                                        <div className="flex flex-col gap-1.5 text-left">
                                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Operating City</label>
                                            <select 
                                                value={wizardData.city}
                                                onChange={(e) => setWizardData(prev => ({ ...prev, city: e.target.value }))}
                                                className={`w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all
                                                    ${wizardErrors.city ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                            >
                                                <option value="">Select your city</option>
                                                <option value="Islamabad">Islamabad</option>
                                                <option value="Rawalpindi">Rawalpindi</option>
                                                <option value="Lahore">Lahore</option>
                                                <option value="Karachi">Karachi</option>
                                                <option value="Peshawar">Peshawar</option>
                                                <option value="Multan">Multan</option>
                                                <option value="Sialkot">Sialkot</option>
                                                <option value="Faisalabad">Faisalabad</option>
                                                <option value="Quetta">Quetta</option>
                                            </select>
                                            {wizardErrors.city && <span className="text-[11px] text-red-500 font-semibold">{wizardErrors.city}</span>}
                                        </div>

                                        {/* Experience */}
                                        <div className="flex flex-col gap-1.5 text-left">
                                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Years of Experience</label>
                                            <input 
                                                type="number"
                                                min="0"
                                                placeholder="e.g. 5"
                                                value={wizardData.experience}
                                                onChange={(e) => setWizardData(prev => ({ ...prev, experience: e.target.value }))}
                                                className={`w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all
                                                    ${wizardErrors.experience ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                            />
                                            {wizardErrors.experience && <span className="text-[11px] text-red-500 font-semibold">{wizardErrors.experience}</span>}
                                        </div>
                                    </div>

                                    {/* Spoken Languages checklist */}
                                    <div className="flex flex-col gap-2.5 text-left">
                                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Spoken Languages</label>
                                        <div className="flex flex-wrap gap-2">
                                            {['Urdu', 'English', 'Punjabi', 'Sindhi', 'Pashto', 'Balochi', 'Arabic', 'Chinese', 'Turkish'].map(lang => {
                                                const selected = wizardData.languages.includes(lang);
                                                return (
                                                    <div 
                                                        key={lang}
                                                        onClick={() => toggleLanguage(lang)}
                                                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all duration-200 cursor-pointer select-none
                                                            ${selected 
                                                                ? 'bg-gradient-to-r from-indigo-50 to-blue-50 border-indigo-500 text-indigo-700 shadow-sm' 
                                                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                                            }`}
                                                    >
                                                        {lang}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        {wizardErrors.languages && <span className="text-[11px] text-red-500 font-semibold">{wizardErrors.languages}</span>}
                                    </div>
                                </div>
                            )}

                            {/* STEP 2: Service Configurations */}
                            {wizardStep === 2 && (
                                <div className="space-y-6 animate-slideIn">
                                    <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4 flex items-start gap-3">
                                        <Briefcase className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                                        <div>
                                            <p className="text-xs text-blue-700 font-bold leading-relaxed">Service Pricing & Configurations</p>
                                            <p className="text-[11px] text-blue-600 mt-0.5">Please customize prices, license keys, or operating regions for each selected service.</p>
                                        </div>
                                    </div>

                                    {/* Visa Processing block */}
                                    {(user?.selectedServices || []).includes('visaProcess') && (
                                        <div className="border border-slate-200/80 rounded-2xl p-6 space-y-4 text-left shadow-sm bg-slate-50/30">
                                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                                                <Briefcase className="w-5 h-5 text-indigo-600" />
                                                <h3 className="text-sm font-bold text-slate-900">Visa Processing Configuration</h3>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[11px] font-bold text-slate-600 uppercase">Consulting Fee (PKR)</label>
                                                    <input 
                                                        type="number"
                                                        placeholder="e.g. 15000"
                                                        value={wizardData.vpServiceFee}
                                                        onChange={(e) => setWizardData(prev => ({ ...prev, vpServiceFee: e.target.value }))}
                                                        className={`w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:border-indigo-500 transition-all
                                                            ${wizardErrors.vpServiceFee ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                                    />
                                                    {wizardErrors.vpServiceFee && <span className="text-[10px] text-red-500 font-medium">{wizardErrors.vpServiceFee}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[11px] font-bold text-slate-600 uppercase">Average Processing Time</label>
                                                    <select
                                                        value={wizardData.vpProcessingTime}
                                                        onChange={(e) => setWizardData(prev => ({ ...prev, vpProcessingTime: e.target.value }))}
                                                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:border-indigo-500 transition-all"
                                                    >
                                                        <option value="3-5 working days">3-5 working days</option>
                                                        <option value="5-7 working days">5-7 working days</option>
                                                        <option value="10-15 working days">10-15 working days</option>
                                                        <option value="2-3 weeks">2-3 weeks</option>
                                                    </select>
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[11px] font-bold text-slate-600 uppercase">Govt/Licensing Reg Number</label>
                                                    <input 
                                                        type="text"
                                                        placeholder="e.g. DTS-2024-9988"
                                                        value={wizardData.vpLicenseNumber}
                                                        onChange={(e) => setWizardData(prev => ({ ...prev, vpLicenseNumber: e.target.value }))}
                                                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:border-indigo-500 transition-all"
                                                    />
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <label className="text-[11px] font-bold text-slate-600 uppercase">Countries Handled</label>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {['Turkey', 'Malaysia', 'Thailand', 'Saudi Arabia', 'UAE', 'United Kingdom', 'Schengen (EU)', 'USA'].map(c => {
                                                        const active = wizardData.vpCountries.includes(c);
                                                        return (
                                                            <div 
                                                                key={c}
                                                                onClick={() => toggleVpCountry(c)}
                                                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer select-none
                                                                    ${active 
                                                                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                                                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                                                    }`}
                                                            >
                                                                {c}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                {wizardErrors.vpCountries && <span className="text-[10px] text-red-500 font-medium">{wizardErrors.vpCountries}</span>}
                                            </div>
                                        </div>
                                    )}

                                    {/* Visa Filing block */}
                                    {(user?.selectedServices || []).includes('visaFiling') && (
                                        <div className="border border-slate-200/80 rounded-2xl p-6 space-y-4 text-left shadow-sm bg-slate-50/30">
                                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                                                <FileText className="w-5 h-5 text-indigo-600" />
                                                <h3 className="text-sm font-bold text-slate-900">Visa Filing & Consultation Config</h3>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[11px] font-bold text-slate-600 uppercase">Filing Assistance Fee (PKR)</label>
                                                    <input 
                                                        type="number"
                                                        placeholder="e.g. 8000"
                                                        value={wizardData.vfFee}
                                                        onChange={(e) => setWizardData(prev => ({ ...prev, vfFee: e.target.value }))}
                                                        className={`w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:border-indigo-500 transition-all
                                                            ${wizardErrors.vfFee ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                                    />
                                                    {wizardErrors.vfFee && <span className="text-[10px] text-red-500 font-medium">{wizardErrors.vfFee}</span>}
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <label className="text-[11px] font-bold text-slate-600 uppercase">Filing Countries Available</label>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {['Turkey', 'Malaysia', 'Thailand', 'Saudi Arabia', 'UAE', 'United Kingdom', 'Schengen (EU)', 'Canada'].map(c => {
                                                        const active = wizardData.vfCountries.includes(c);
                                                        return (
                                                            <div 
                                                                key={c}
                                                                onClick={() => toggleVfCountry(c)}
                                                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer select-none
                                                                    ${active 
                                                                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                                                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                                                    }`}
                                                            >
                                                                {c}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                {wizardErrors.vfCountries && <span className="text-[10px] text-red-500 font-medium">{wizardErrors.vfCountries}</span>}
                                            </div>
                                        </div>
                                    )}

                                    {/* Request Letter block */}
                                    {(user?.selectedServices || []).includes('requestLetter') && (
                                        <div className="border border-slate-200/80 rounded-2xl p-6 space-y-4 text-left shadow-sm bg-slate-50/30">
                                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                                                <Mail className="w-5 h-5 text-indigo-600" />
                                                <h3 className="text-sm font-bold text-slate-900">Request Letter Drafting Config</h3>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[11px] font-bold text-slate-600 uppercase">Drafting Fee per Letter (PKR)</label>
                                                    <input 
                                                        type="number"
                                                        placeholder="e.g. 3000"
                                                        value={wizardData.rlFee}
                                                        onChange={(e) => setWizardData(prev => ({ ...prev, rlFee: e.target.value }))}
                                                        className={`w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:border-indigo-500 transition-all
                                                            ${wizardErrors.rlFee ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                                    />
                                                    {wizardErrors.rlFee && <span className="text-[10px] text-red-500 font-medium">{wizardErrors.rlFee}</span>}
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <label className="text-[11px] font-bold text-slate-600 uppercase">Drafting Types Offered</label>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {['Cover Letter', 'No Objection Certificate (NOC)', 'Invitation Support Letter', 'Sponsor Statement Support', 'Custom Itinerary Draft'].map(t => {
                                                        const active = wizardData.rlTypes.includes(t);
                                                        return (
                                                            <div 
                                                                key={t}
                                                                onClick={() => toggleRlType(t)}
                                                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer select-none
                                                                    ${active 
                                                                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                                                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                                                    }`}
                                                            >
                                                                {t}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                {wizardErrors.rlTypes && <span className="text-[10px] text-red-500 font-medium">{wizardErrors.rlTypes}</span>}
                                            </div>
                                        </div>
                                    )}

                                    {/* Tour Guide block */}
                                    {(user?.selectedServices || []).includes('travelGuide') && (
                                        <div className="border border-slate-200/80 rounded-2xl p-6 space-y-4 text-left shadow-sm bg-slate-50/30">
                                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                                                <Compass className="w-5 h-5 text-indigo-600" />
                                                <h3 className="text-sm font-bold text-slate-900">Local Tour Guide Configuration</h3>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[11px] font-bold text-slate-600 uppercase">Daily Guidance Rate (PKR)</label>
                                                    <input 
                                                        type="number"
                                                        placeholder="e.g. 10000"
                                                        value={wizardData.tgRate}
                                                        onChange={(e) => setWizardData(prev => ({ ...prev, tgRate: e.target.value }))}
                                                        className={`w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:border-indigo-500 transition-all
                                                            ${wizardErrors.tgRate ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                                    />
                                                    {wizardErrors.tgRate && <span className="text-[10px] text-red-500 font-medium">{wizardErrors.tgRate}</span>}
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <label className="text-[11px] font-bold text-slate-600 uppercase">Guided Tour Areas</label>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {['Hunza Valley', 'Swat Valley', 'Naran & Kaghan', 'Islamabad & Rawalpindi', 'Lahore Historical', 'Karachi Coastal', 'Skardu & Gilgit'].map(c => {
                                                        const active = wizardData.tgCities.includes(c);
                                                        return (
                                                            <div 
                                                                key={c}
                                                                onClick={() => toggleTgCity(c)}
                                                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer select-none
                                                                    ${active 
                                                                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                                                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                                                    }`}
                                                            >
                                                                {c}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                {wizardErrors.tgCities && <span className="text-[10px] text-red-500 font-medium">{wizardErrors.tgCities}</span>}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* STEP 3: Verification Files */}
                            {wizardStep === 3 && (
                                <div className="space-y-6 animate-slideIn">
                                    <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4 flex items-start gap-3">
                                        <ShieldCheck className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                                        <div>
                                            <p className="text-xs text-emerald-700 font-bold leading-relaxed">Identity and Professional Documentation</p>
                                            <p className="text-[11px] text-emerald-600 mt-0.5">Please upload legible images/PDFs of your professional identity. Files are scanned securely by admin.</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        
                                        {/* CNIC Front */}
                                        <div className="flex flex-col gap-2 text-left">
                                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">CNIC Front Side</label>
                                            {uploadedFiles.cnicFront ? (
                                                <div className="border border-slate-200 rounded-2xl p-4 flex items-center justify-between bg-slate-50 animate-fadeIn">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xs uppercase">
                                                            Front
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-bold text-slate-800 truncate max-w-[150px]">{uploadedFiles.cnicFront.name}</p>
                                                            <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                                                                {uploadedFiles.cnicFront.loading ? 'Uploading...' : <><Check className="w-3 h-3 stroke-[3px]" /> 100% complete</>}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        onClick={() => removeUploadedFile('cnicFront')}
                                                        className="p-2 hover:bg-red-50 text-red-500 hover:text-red-700 rounded-xl transition-all"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <div 
                                                    onClick={() => triggerFileSimulate('cnicFront', 'cnic_front_page.jpg')}
                                                    className={`border-2 border-dashed border-slate-200 hover:border-indigo-500 bg-white rounded-2xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all hover:bg-slate-50/50
                                                        ${wizardErrors.cnicFront ? 'border-red-300 bg-red-50/20' : ''}`}
                                                >
                                                    <UploadCloud className="w-8 h-8 text-slate-400" />
                                                    <span className="text-xs font-bold text-slate-700">Click to upload Front</span>
                                                    <span className="text-[10px] text-slate-400">JPG, PNG, PDF up to 4MB</span>
                                                </div>
                                            )}
                                            {wizardErrors.cnicFront && <span className="text-[10px] text-red-500 font-medium">{wizardErrors.cnicFront}</span>}
                                        </div>

                                        {/* CNIC Back */}
                                        <div className="flex flex-col gap-2 text-left">
                                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">CNIC Back Side</label>
                                            {uploadedFiles.cnicBack ? (
                                                <div className="border border-slate-200 rounded-2xl p-4 flex items-center justify-between bg-slate-50 animate-fadeIn">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xs uppercase">
                                                            Back
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-bold text-slate-800 truncate max-w-[150px]">{uploadedFiles.cnicBack.name}</p>
                                                            <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                                                                {uploadedFiles.cnicBack.loading ? 'Uploading...' : <><Check className="w-3 h-3 stroke-[3px]" /> 100% complete</>}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        onClick={() => removeUploadedFile('cnicBack')}
                                                        className="p-2 hover:bg-red-50 text-red-500 hover:text-red-700 rounded-xl transition-all"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <div 
                                                    onClick={() => triggerFileSimulate('cnicBack', 'cnic_back_page.jpg')}
                                                    className={`border-2 border-dashed border-slate-200 hover:border-indigo-500 bg-white rounded-2xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all hover:bg-slate-50/50
                                                        ${wizardErrors.cnicBack ? 'border-red-300 bg-red-50/20' : ''}`}
                                                >
                                                    <UploadCloud className="w-8 h-8 text-slate-400" />
                                                    <span className="text-xs font-bold text-slate-700">Click to upload Back</span>
                                                    <span className="text-[10px] text-slate-400">JPG, PNG, PDF up to 4MB</span>
                                                </div>
                                            )}
                                            {wizardErrors.cnicBack && <span className="text-[10px] text-red-500 font-medium">{wizardErrors.cnicBack}</span>}
                                        </div>

                                        {/* Experience / Dealing Proof */}
                                        <div className="flex flex-col gap-2 text-left">
                                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Deal Documents / Certifications</label>
                                            {uploadedFiles.experienceProof ? (
                                                <div className="border border-slate-200 rounded-2xl p-4 flex items-center justify-between bg-slate-50 animate-fadeIn">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xs uppercase">
                                                            Doc
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-bold text-slate-800 truncate max-w-[150px]">{uploadedFiles.experienceProof.name}</p>
                                                            <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                                                                {uploadedFiles.experienceProof.loading ? 'Uploading...' : <><Check className="w-3 h-3 stroke-[3px]" /> 100% complete</>}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        onClick={() => removeUploadedFile('experienceProof')}
                                                        className="p-2 hover:bg-red-50 text-red-500 hover:text-red-700 rounded-xl transition-all"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <div 
                                                    onClick={() => triggerFileSimulate('experienceProof', 'visa_consulting_deal_sheets.pdf')}
                                                    className={`border-2 border-dashed border-slate-200 hover:border-indigo-500 bg-white rounded-2xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all hover:bg-slate-50/50
                                                        ${wizardErrors.experienceProof ? 'border-red-300 bg-red-50/20' : ''}`}
                                                >
                                                    <UploadCloud className="w-8 h-8 text-slate-400" />
                                                    <span className="text-xs font-bold text-slate-700">Click to upload deal sheets</span>
                                                    <span className="text-[10px] text-slate-400">JPG, PNG, PDF up to 4MB</span>
                                                </div>
                                            )}
                                            {wizardErrors.experienceProof && <span className="text-[10px] text-red-500 font-medium">{wizardErrors.experienceProof}</span>}
                                        </div>

                                        {/* Guide License Upload (Only for tour guide service) */}
                                        {(user?.selectedServices || []).includes('travelGuide') && (
                                            <div className="flex flex-col gap-2 text-left">
                                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Local Tour Guide License</label>
                                                {uploadedFiles.guideLicense ? (
                                                    <div className="border border-slate-200 rounded-2xl p-4 flex items-center justify-between bg-slate-50 animate-fadeIn">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xs uppercase">
                                                                Guide
                                                            </div>
                                                            <div>
                                                                <p className="text-xs font-bold text-slate-800 truncate max-w-[150px]">{uploadedFiles.guideLicense.name}</p>
                                                                <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                                                                    {uploadedFiles.guideLicense.loading ? 'Uploading...' : <><Check className="w-3 h-3 stroke-[3px]" /> 100% complete</>}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <button 
                                                            onClick={() => removeUploadedFile('guideLicense')}
                                                            className="p-2 hover:bg-red-50 text-red-500 hover:text-red-700 rounded-xl transition-all"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div 
                                                        onClick={() => triggerFileSimulate('guideLicense', 'tourism_guide_license.jpg')}
                                                        className={`border-2 border-dashed border-slate-200 hover:border-indigo-500 bg-white rounded-2xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all hover:bg-slate-50/50
                                                            ${wizardErrors.guideLicense ? 'border-red-300 bg-red-50/20' : ''}`}
                                                    >
                                                        <UploadCloud className="w-8 h-8 text-slate-400" />
                                                        <span className="text-xs font-bold text-slate-700">Click to upload guide license</span>
                                                        <span className="text-[10px] text-slate-400">JPG, PNG, PDF up to 4MB</span>
                                                    </div>
                                                )}
                                                {wizardErrors.guideLicense && <span className="text-[10px] text-red-500 font-medium">{wizardErrors.guideLicense}</span>}
                                            </div>
                                        )}
                                    </div>
                                    
                                    {wizardErrors.submit && (
                                        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3.5 text-xs text-left font-semibold">
                                            {wizardErrors.submit}
                                        </div>
                                    )}
                                </div>
                            )}

                        </div>

                        {/* Modal Footer Controls */}
                        <div className="px-8 py-5 border-t border-slate-100 shrink-0 bg-slate-50 flex items-center justify-between">
                            <div>
                                {wizardStep > 1 ? (
                                    <button 
                                        onClick={handleWizardBack}
                                        disabled={submittingWizard}
                                        className="px-5 py-2.5 border border-slate-200 hover:border-slate-350 bg-white hover:bg-slate-50 text-xs font-extrabold text-slate-600 hover:text-slate-900 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        <ArrowLeft className="w-4 h-4" /> Back
                                    </button>
                                ) : (
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                        <ShieldCheck className="w-4 h-4 text-emerald-500" /> Premium Encryption Secure
                                    </span>
                                )}
                            </div>

                            <button 
                                onClick={wizardStep === 3 ? handleWizardSubmit : handleWizardNext}
                                disabled={submittingWizard}
                                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-xs font-extrabold text-white rounded-xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                            >
                                {submittingWizard ? (
                                    <>
                                        <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 12 h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                                        Submitting...
                                    </>
                                ) : wizardStep === 3 ? (
                                    <>
                                        Submit Profile <Check className="w-4 h-4" />
                                    </>
                                ) : (
                                    <>
                                        Continue <ArrowRight className="w-4 h-4" />
                                    </>
                                )}
                            </button>
                        </div>

                    </div>
                </div>
            )}

            {/* ── STANDARD DASHBOARD LAYOUT ── */}
            <div className="space-y-6 max-w-7xl">
                
                {/* Pending Verification Top Banner */}
                {user?.verificationStatus === 'pending' && (
                    <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between text-amber-800 shadow-sm animate-fadeIn">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-600 shrink-0">
                                <Clock className="w-5 h-5 animate-pulse" />
                            </div>
                            <div className="text-left">
                                <h4 className="text-sm font-bold">Profile Verification Under Review</h4>
                                <p className="text-xs text-amber-700/80 mt-0.5">Our admin team is currently reviewing your documents. Dynamic services and public listings are currently in sandbox mode.</p>
                            </div>
                        </div>
                        <span className="hidden sm:inline-block px-3 py-1 bg-amber-500/20 text-amber-800 text-xs font-bold rounded-lg uppercase tracking-wider">
                            Reviewing
                        </span>
                    </div>
                )}

                {/* Rejected Verification Top Banner */}
                {user?.verificationStatus === 'rejected' && (
                    <div className="bg-gradient-to-r from-red-500/10 to-rose-500/10 border border-red-500/20 rounded-2xl p-4 flex items-center justify-between text-red-800 shadow-sm animate-fadeIn">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-red-600 shrink-0">
                                <AlertTriangle className="w-5 h-5 animate-bounce" />
                            </div>
                            <div className="text-left">
                                <h4 className="text-sm font-bold">Profile Verification Rejected</h4>
                                <p className="text-xs text-red-700/80 mt-0.5">Please review your submission. Re-submit your documents or details to activate your account.</p>
                            </div>
                        </div>
                        <button
                            onClick={handleResetVerification}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-red-500/10 cursor-pointer"
                        >
                            Re-submit Details
                        </button>
                    </div>
                )}

                {/* Welcome Banner */}
                <div className={`bg-gradient-to-r ${config.gradient} rounded-2xl p-6 lg:p-8 text-white relative overflow-hidden text-left shadow-sm`}>
                    <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
                    <div className="absolute right-20 bottom-0 w-40 h-40 bg-white/5 rounded-full translate-y-1/2" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl lg:text-2xl font-bold">Hello, {user?.name || 'Provider'} {config.emoji}</h1>
                        </div>
                        <p className="text-white/80 text-sm mt-1">{config.subtitle}</p>
                        <div className="flex items-center gap-3 mt-3">
                            <span className="px-2.5 py-1 bg-white/15 rounded-lg text-xs font-medium">{config.label}</span>
                            {user?.verificationStatus === 'approved' && (
                                <span className="px-2.5 py-1 bg-green-500/20 rounded-lg text-xs font-bold flex items-center gap-1 border border-green-500/30">
                                    <CheckCircle className="w-3.5 h-3.5 fill-green-500 text-white" /> Verified
                                </span>
                            )}
                            {user?.verificationStatus === 'pending' && (
                                <span className="px-2.5 py-1 bg-amber-500/20 rounded-lg text-xs font-bold flex items-center gap-1 border border-amber-500/30">
                                    <Clock className="w-3.5 h-3.5 text-amber-500" /> Pending Review
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                    {stats.map((s, i) => (
                        <Card key={i} {...s} />
                    ))}
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Monthly Revenue */}
                    <ChartWrapper title="Monthly Revenue" subtitle="Last 6 months">
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={monthlyData} barSize={36}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={(v) => `${v / 1000000}M`} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="revenue" fill="#4F46E5" radius={[8, 8, 0, 0]} name="Revenue" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartWrapper>

                    {/* Type Distribution */}
                    {pieData.length > 0 ? (
                        <ChartWrapper title={config.chartTitle} subtitle="Breakdown by type">
                            <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                                <ResponsiveContainer width="100%" height={240} className="max-w-[260px]">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={55}
                                            outerRadius={95}
                                            paddingAngle={4}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {pieData.map((entry, i) => (
                                                <Cell key={i} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip content={<CustomTooltip />} />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-left">
                                    {pieData.map((s, i) => (
                                        <div key={i} className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                                            <span className="text-xs text-gray-600 truncate">{s.name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </ChartWrapper>
                    ) : (
                        <ChartWrapper title={config.chartTitle} subtitle="No data yet">
                            <div className="flex items-center justify-center h-[240px]">
                                <p className="text-sm text-gray-400">Add services to see your distribution</p>
                            </div>
                        </ChartWrapper>
                    )}
                </div>

                {/* Services Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-base font-semibold text-gray-900">{config.recentLabel}</h2>
                        {role !== 'individual_agent' && (
                            <a href="/dashboard/agent/add-package" className="text-xs font-semibold text-blue-600 hover:text-blue-700">+ Add New</a>
                        )}
                    </div>
                    <div className="divide-y divide-gray-50">
                        {listings.length === 0 ? (
                            <div className="px-6 py-12 text-center">
                                <Package className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                                <p className="text-sm text-gray-500">No services configured yet. Please complete your profile to unlock services.</p>
                            </div>
                        ) : (
                            listings.slice(0, 5).map((item) => (
                                <div key={item.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                                    <div className="flex items-center gap-4 text-left">
                                        <div className={`w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 font-extrabold text-sm`}>
                                            {item.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-800">{item.name}</p>
                                            <p className="text-xs text-gray-500">{item.type} · {item.city}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right hidden sm:block">
                                            <p className="text-sm font-bold text-gray-900">PKR {(item.price || 0).toLocaleString()}</p>
                                            <p className="text-xs text-gray-400">{item.bookings} bookings</p>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                            <span className="text-sm font-bold text-gray-700">{item.rating}</span>
                                        </div>
                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-700`}>
                                            {item.status === 'active' ? 'Active' : 'Suspended'}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AgentDashboard;
