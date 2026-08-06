import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
    User, Mail, Phone, MapPin, Briefcase, Globe, FileText, Compass, Building, Wallet, 
    Check, CheckCircle, Clock, AlertTriangle, UploadCloud, Trash2, Camera, Download, 
    Search, Plus, X, Edit3, Save, Eye, Lock, ShieldAlert, Share2, Facebook, Instagram,
    ExternalLink, Award
} from 'lucide-react';

const ALL_COUNTRIES = [
    { name: 'United Arab Emirates', code: 'ae' },
    { name: 'Saudi Arabia', code: 'sa' },
    { name: 'United Kingdom', code: 'gb' },
    { name: 'United States', code: 'us' },
    { name: 'Canada', code: 'ca' },
    { name: 'Australia', code: 'au' },
    { name: 'Turkey', code: 'tr' },
    { name: 'Malaysia', code: 'my' },
    { name: 'Thailand', code: 'th' },
    { name: 'Singapore', code: 'sg' },
    { name: 'Germany', code: 'de' },
    { name: 'France', code: 'fr' },
    { name: 'Italy', code: 'it' },
    { name: 'Spain', code: 'es' },
    { name: 'Netherlands', code: 'nl' },
    { name: 'Switzerland', code: 'ch' },
    { name: 'Japan', code: 'jp' },
    { name: 'South Korea', code: 'kr' },
    { name: 'China', code: 'cn' },
    { name: 'Azerbaijan', code: 'az' },
    { name: 'Egypt', code: 'eg' },
    { name: 'Maldives', code: 'mv' },
    { name: 'Qatar', code: 'qa' },
    { name: 'Oman', code: 'om' },
    { name: 'Bahrain', code: 'bh' },
    { name: 'Kuwait', code: 'kw' },
    { name: 'Sri Lanka', code: 'lk' },
    { name: 'Nepal', code: 'np' },
    { name: 'Indonesia', code: 'id' },
    { name: 'Vietnam', code: 'vn' },
    { name: 'South Africa', code: 'za' },
    { name: 'Brazil', code: 'br' },
    { name: 'New Zealand', code: 'nz' },
    { name: 'Russia', code: 'ru' },
    { name: 'Sweden', code: 'se' },
    { name: 'Norway', code: 'no' },
    { name: 'Denmark', code: 'dk' },
    { name: 'Finland', code: 'fi' },
    { name: 'Austria', code: 'at' },
    { name: 'Greece', code: 'gr' }
];

const AVAILABLE_LANGUAGES = ['English', 'Urdu', 'Arabic', 'Hindi', 'Punjabi', 'Pashto', 'Sindhi', 'Balochi', 'German', 'French'];

const TOUR_LOCATIONS = [
    'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Peshawar', 'Quetta', 'Multan', 'Faisalabad', 
    'Swat Valley', 'Hunza Valley', 'Skardu (Baltistan)', 'Gilgit', 'Naran & Kaghan', 'Chitral', 
    'Murree & Galyat', 'Kumrat Valley', 'Neelum Valley', 'Dubai', 'Abu Dhabi'
];

const TOUR_SPECIALIZATIONS = ['History & Heritage', 'Adventure Trekking', 'Cultural Walks', 'Photography Tours', 'Gastronomy & Food', 'Wildlife Safari', 'Mountain Expeditions'];

const IndividualAgentProfile = () => {
    const { user } = useAuth();

    // Deep merge local storage to avoid legacy trim/null issues
    const [portalState, setPortalState] = useState(() => {
        const defaultState = {
            personalDetails: {
                fullName: user?.name || '',
                email: user?.email || '',
                phone: user?.phone || '+92 321 9876543',
                city: user?.city || 'Islamabad',
                profilePic: null
            },
            selectedServices: [], // visa, evisa, guide (strict: no ticketing or insurance)
            visaConfig: { countries: [], pricing: {} },
            eVisaConfig: { countries: [], pricing: {} },
            guideConfig: { 
                languages: [], 
                regions: [], 
                dailyRate: '', 
                experienceYears: '', 
                maxGroupSize: '', 
                specializations: [],
                licenseType: 'Certified Local'
            },
            companyConfig: {
                companyName: '',
                registrationNumber: '',
                officeAddress: '',
                website: '',
                contactNumber: '',
                gmbLink: '',
                facebookLink: '',
                instagramLink: '',
                uploadedFiles: {}
            },
            accountHandles: {
                accountHolderName: '',
                bankName: '',
                accountNumber: '',
                branchCode: '',
                ptclNumber: '',
                officialEmail: '',
                contactNumber: ''
            },
            contactPerson: {
                contactName: '',
                designation: '',
                contactPhone: '',
                ptclNumber: '',
                email: ''
            },
            documentsConfig: [
                { id: 'requestLetter', name: 'Request Letter', status: 'Draft', content: 'To Whom It May Concern,\n\nThis is to certify that the applicant is planning a tourist trip to the designated country. We request you to kindly grant the appropriate entry visa.' },
                { id: 'coverLetter', name: 'Cover Letter', status: 'Draft', content: 'Dear Visa Officer,\n\nI am writing to submit my visa application for travel. Please find enclosed all my support documents, bank statement, and placeholder bookings.' },
                { id: 'authLetter', name: 'Authorization Letter', status: 'Draft', content: 'Dear Authority,\n\nI hereby authorize Bookooda verified consultants to manage and submit my visa documents on my behalf.' }
            ],
            companyDetailsLocked: false,
            verificationSubmitted: false
        };

        const stored = localStorage.getItem('bookooda_agent_portal_state');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                return {
                    ...defaultState,
                    ...parsed,
                    personalDetails: parsed.personalDetails ? { ...defaultState.personalDetails, ...parsed.personalDetails } : defaultState.personalDetails,
                    visaConfig: parsed.visaConfig ? { ...defaultState.visaConfig, ...parsed.visaConfig } : defaultState.visaConfig,
                    eVisaConfig: parsed.eVisaConfig ? { ...defaultState.eVisaConfig, ...parsed.eVisaConfig } : defaultState.eVisaConfig,
                    guideConfig: parsed.guideConfig ? { ...defaultState.guideConfig, ...parsed.guideConfig } : defaultState.guideConfig,
                    companyConfig: parsed.companyConfig ? { ...defaultState.companyConfig, ...parsed.companyConfig } : defaultState.companyConfig,
                    accountHandles: parsed.accountHandles ? { ...defaultState.accountHandles, ...parsed.accountHandles } : defaultState.accountHandles,
                    contactPerson: parsed.contactPerson ? { ...defaultState.contactPerson, ...parsed.contactPerson } : defaultState.contactPerson
                };
            } catch (e) {
                console.error(e);
            }
        }
        return defaultState;
    });

    const [isViewingSavedProfile, setIsViewingSavedProfile] = useState(() => {
        return localStorage.getItem('bookooda_viewing_saved_profile') === 'true';
    });

    const [activeSubTab, setActiveSubTab] = useState('personal'); // personal, services, company, bank, documents
    const [visaQuery, setVisaQuery] = useState('');
    const [evisaQuery, setEvisaQuery] = useState('');
    
    // Simulators
    const [uploading, setUploading] = useState({});
    const [editingDoc, setEditingDoc] = useState(null);
    const [previewDoc, setPreviewDoc] = useState(null);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        localStorage.setItem('bookooda_agent_portal_state', JSON.stringify(portalState));
    }, [portalState]);

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(null), 3000);
    };

    const getCountryCode = (countryName) => {
        const found = ALL_COUNTRIES.find(c => c.name.toLowerCase() === countryName.toLowerCase());
        return found ? found.code : 'us';
    };

    // Services Selection
    const toggleService = (serviceId) => {
        setPortalState(prev => {
            const current = prev.selectedServices || [];
            const next = current.includes(serviceId)
                ? current.filter(s => s !== serviceId)
                : [...current, serviceId];
            return { ...prev, selectedServices: next };
        });
        showToast(`Services offering updated.`);
    };

    // Country selection
    const toggleCountry = (type, countryName) => {
        const configKey = type === 'visa' ? 'visaConfig' : 'eVisaConfig';
        setPortalState(prev => {
            const current = prev[configKey].countries || [];
            const pricing = { ...(prev[configKey].pricing || {}) };
            let next;
            if (current.includes(countryName)) {
                next = current.filter(c => c !== countryName);
                delete pricing[countryName];
            } else {
                next = [...current, countryName];
                pricing[countryName] = { min: '', max: '' };
            }
            return { ...prev, [configKey]: { countries: next, pricing } };
        });
    };

    const handlePricingChange = (type, country, field, value) => {
        const configKey = type === 'visa' ? 'visaConfig' : 'eVisaConfig';
        setPortalState(prev => ({
            ...prev,
            [configKey]: {
                ...prev[configKey],
                pricing: {
                    ...prev[configKey].pricing,
                    [country]: {
                        ...prev[configKey].pricing[country],
                        [field]: value
                    }
                }
            }
        }));
    };

    // Tour Guide setups
    const toggleGuideLanguage = (lang) => {
        setPortalState(prev => {
            const current = prev.guideConfig.languages || [];
            const next = current.includes(lang) ? current.filter(l => l !== lang) : [...current, lang];
            return { ...prev, guideConfig: { ...prev.guideConfig, languages: next } };
        });
    };

    const toggleGuideRegion = (region) => {
        setPortalState(prev => {
            const current = prev.guideConfig.regions || [];
            const next = current.includes(region) ? current.filter(r => r !== region) : [...current, region];
            return { ...prev, guideConfig: { ...prev.guideConfig, regions: next } };
        });
    };

    const toggleGuideSpecialization = (tag) => {
        setPortalState(prev => {
            const current = prev.guideConfig.specializations || [];
            const next = current.includes(tag) ? current.filter(t => t !== tag) : [...current, tag];
            return { ...prev, guideConfig: { ...prev.guideConfig, specializations: next } };
        });
    };

    const handleGuideInput = (field, value) => {
        setPortalState(prev => ({
            ...prev,
            guideConfig: { ...prev.guideConfig, [field]: value }
        }));
    };

    // Company profile changes
    const handleCompanyInput = (field, value) => {
        if (portalState.companyDetailsLocked) return;
        setPortalState(prev => ({
            ...prev,
            companyConfig: { ...prev.companyConfig, [field]: value }
        }));
    };

    // Locking mechanism once saved
    const handleLockCompanyProfile = (e) => {
        e.preventDefault();
        const conf = portalState.companyConfig;
        if (!conf.companyName?.trim() || !conf.registrationNumber?.trim() || !conf.officeAddress?.trim()) {
            showToast('Please fill in required Company Name, Registration, and Address.');
            return;
        }

        setPortalState(prev => ({
            ...prev,
            companyDetailsLocked: true
        }));
        setActiveSubTab('contact');
        showToast('Company details saved & verified. Moving to Contact Person.');
    };

    // File scan loader
    const handleFileUpload = (field, fileName) => {
        if (portalState.companyDetailsLocked) return;
        setUploading(prev => ({ ...prev, [field]: 10 }));
        let val = 10;
        const iv = setInterval(() => {
            val += 30;
            if (val >= 100) {
                clearInterval(iv);
                setUploading(prev => { const next = { ...prev }; delete next[field]; return next; });
                setPortalState(prev => ({
                    ...prev,
                    companyConfig: {
                        ...prev.companyConfig,
                        uploadedFiles: { ...(prev.companyConfig.uploadedFiles || {}), [field]: fileName }
                    }
                }));
                showToast(`Scan ${fileName} uploaded.`);
            } else {
                setUploading(prev => ({ ...prev, [field]: val }));
            }
        }, 150);
    };

    const removeUploadedFile = (field) => {
        if (portalState.companyDetailsLocked) return;
        setPortalState(prev => {
            const nextFiles = { ...(prev.companyConfig.uploadedFiles || {}) };
            delete nextFiles[field];
            return {
                ...prev,
                companyConfig: { ...prev.companyConfig, uploadedFiles: nextFiles }
            };
        });
        showToast('Scan deleted.');
    };

    // Bank details
    const handleBankInput = (field, value) => {
        setPortalState(prev => ({
            ...prev,
            accountHandles: { ...prev.accountHandles, [field]: value }
        }));
    };

    const saveBankHandles = (e) => {
        e.preventDefault();
        setActiveSubTab('documents');
        showToast('Payout credentials saved successfully. Moving to Letters Center.');
    };

    // Contact Person details
    const handleContactInput = (field, value) => {
        setPortalState(prev => ({
            ...prev,
            contactPerson: { ...(prev.contactPerson || {}), [field]: value }
        }));
    };

    const saveContactPerson = (e) => {
        e.preventDefault();
        setActiveSubTab('bank');
        showToast('Contact person details saved successfully. Moving to Payout Credentials.');
    };

    // Personal details
    const handlePersonalInput = (field, value) => {
        setPortalState(prev => ({
            ...prev,
            personalDetails: { ...prev.personalDetails, [field]: value }
        }));
    };

    const savePersonalDetails = (e) => {
        e.preventDefault();
        setActiveSubTab('services');
        showToast('Personal details saved. Moving to Services Setup.');
    };

    // Documents Center
    const handleSaveDocContent = () => {
        setPortalState(prev => {
            const nextDocs = prev.documentsConfig.map(d => 
                d.id === editingDoc.id ? { ...d, content: editingDoc.content, status: 'Verified' } : d
            );
            return { ...prev, documentsConfig: nextDocs };
        });
        setEditingDoc(null);
        showToast('NOC template updated & verified.');
    };

    return (
        <div className="space-y-8 max-w-5xl">
            {/* Toast floating bar */}
            {toast && (
                <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-bold py-3.5 px-6 rounded-2xl shadow-xl flex items-center gap-2 border border-slate-800 animate-fadeIn">
                    <CheckCircle size={14} className="text-emerald-400" />
                    {toast}
                </div>
            )}

            {isViewingSavedProfile ? (
                /* ─────────── PREMIUM READ-ONLY DOSSIER VIEW ─────────── */
                <div className="space-y-6 text-left animate-fadeIn">
                    {/* Dossier Header Banner */}
                    <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden border border-slate-800 shadow-xl">
                        {/* Background glows */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />

                        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="flex items-center gap-4.5">
                                <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center font-black text-white text-2xl border border-white/20 shadow-lg shrink-0 uppercase select-none">
                                    {portalState.companyConfig.companyName ? portalState.companyConfig.companyName.charAt(0) : (portalState.personalDetails.fullName.charAt(0) || 'A')}
                                </div>
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-xl font-black tracking-tight">{portalState.companyConfig.companyName || 'Prime Partner Agency'}</h2>
                                        <span className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-0.5 select-none">
                                            <Award size={10} className="stroke-[2.5]" /> verified b2b partner
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-300 font-medium">Represented by <strong className="text-white font-semibold">{portalState.personalDetails.fullName}</strong> · {portalState.personalDetails.city}</p>
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider pt-1.5">
                                        <span className="flex items-center gap-1"><Mail size={11} className="text-indigo-400" /> {portalState.personalDetails.email}</span>
                                        <span className="flex items-center gap-1"><Phone size={11} className="text-indigo-400" /> {portalState.personalDetails.phone}</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    setIsViewingSavedProfile(false);
                                    localStorage.setItem('bookooda_viewing_saved_profile', 'false');
                                }}
                                className="px-5 py-2.5 bg-white text-indigo-950 hover:bg-slate-50 hover:scale-[1.02] text-xs font-black rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer shrink-0 self-start md:self-auto"
                            >
                                <Edit3 size={13} className="text-indigo-600 animate-pulse" /> Modify Profile Settings
                            </button>
                        </div>
                    </div>

                    {/* Main Dossier Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        {/* LEFT COLUMN: ACTIVE B2B SERVICES CATALOG */}
                        <div className="md:col-span-2 space-y-6">
                            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-5">
                                <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                                    <div>
                                        <h3 className="font-extrabold text-slate-850 text-sm flex items-center gap-1.5"><Compass size={16} className="text-indigo-600" /> Active B2B Service Listings</h3>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Your enabled consulting catalogs on Bookooda</p>
                                    </div>
                                    <span className="bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-lg">
                                        {portalState.selectedServices.length} active
                                    </span>
                                </div>

                                {portalState.selectedServices.length === 0 ? (
                                    <div className="py-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                        <Compass className="w-8 h-8 text-slate-350 mx-auto animate-spin" style={{ animationDuration: '6s' }} />
                                        <p className="text-xs font-bold text-slate-600 mt-2">No consulting services active yet</p>
                                        <p className="text-[10px] text-slate-400 mt-0.5">Modify profile settings to enable Visa, E-Visa or Tour Guide services.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6 divide-y divide-slate-100">
                                        {/* Visa Processing Catalog */}
                                        {portalState.selectedServices.includes('visa') && (
                                            <div className="space-y-3 pt-0">
                                                <div className="flex justify-between items-center">
                                                    <h4 className="text-xs font-black text-slate-800 flex items-center gap-1 uppercase tracking-wider"><Briefcase size={13} className="text-indigo-600" /> Manual Visa Filings</h4>
                                                    <span className="text-[9px] bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold px-2 py-0.5 rounded">active listing</span>
                                                </div>

                                                {portalState.visaConfig.countries.length === 0 ? (
                                                    <p className="text-[11px] font-semibold text-slate-400 italic">No destination countries configured for manual visa processing.</p>
                                                ) : (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                        {portalState.visaConfig.countries.map((country, index) => {
                                                            const p = portalState.visaConfig.pricing[country] || { min: '', max: '' };
                                                            return (
                                                                <div key={`visa-${country}-${index}`} className="flex justify-between items-center p-2.5 bg-slate-50 border border-slate-200/60 rounded-xl">
                                                                    <div className="flex items-center gap-1.5 min-w-0">
                                                                        <img src={`https://flagcdn.com/w20/${getCountryCode(country)}.png`} alt={country} className="w-4 h-2.5 object-cover rounded shrink-0 shadow-sm" />
                                                                        <span className="font-bold text-xs text-slate-700 truncate">{country}</span>
                                                                    </div>
                                                                    <span className="font-semibold text-[10px] text-slate-500 shrink-0 font-mono">
                                                                        {p.min && p.max ? `PKR ${Number(p.min).toLocaleString()} - ${Number(p.max).toLocaleString()}` : 'Custom Quote'}
                                                                    </span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* E-Visa Processing Catalog */}
                                        {portalState.selectedServices.includes('evisa') && (
                                            <div className="space-y-3 pt-4">
                                                <div className="flex justify-between items-center">
                                                    <h4 className="text-xs font-black text-slate-800 flex items-center gap-1 uppercase tracking-wider"><Globe size={13} className="text-indigo-600" /> E-Visa Digital Consultations</h4>
                                                    <span className="text-[9px] bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold px-2 py-0.5 rounded">active listing</span>
                                                </div>

                                                {portalState.eVisaConfig.countries.length === 0 ? (
                                                    <p className="text-[11px] font-semibold text-slate-400 italic">No online portals configured for E-Visa assistance.</p>
                                                ) : (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                        {portalState.eVisaConfig.countries.map((country, index) => {
                                                            const p = portalState.eVisaConfig.pricing[country] || { min: '', max: '' };
                                                            return (
                                                                <div key={`${country}-${index}`} className="flex justify-between items-center p-2.5 bg-slate-50 border border-slate-200/60 rounded-xl">
                                                                    <div className="flex items-center gap-1.5 min-w-0">
                                                                        <img src={`https://flagcdn.com/w20/${getCountryCode(country)}.png`} alt={country} className="w-4 h-2.5 object-cover rounded shrink-0 shadow-sm" />
                                                                        <span className="font-bold text-xs text-slate-700 truncate">{country}</span>
                                                                    </div>
                                                                    <span className="font-semibold text-[10px] text-slate-500 shrink-0 font-mono">
                                                                        {p.min && p.max ? `PKR ${Number(p.min).toLocaleString()} - ${Number(p.max).toLocaleString()}` : 'Custom Quote'}
                                                                    </span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Tour Guide Catalog */}
                                        {portalState.selectedServices.includes('guide') && (
                                            <div className="space-y-4.5 pt-4">
                                                <div className="flex justify-between items-center">
                                                    <h4 className="text-xs font-black text-slate-800 flex items-center gap-1 uppercase tracking-wider"><Compass size={13} className="text-indigo-600" /> Tour Guide Host Setups</h4>
                                                    <span className="text-[9px] bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold px-2 py-0.5 rounded">active listing</span>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200/60 rounded-2xl p-4 text-xs font-semibold text-slate-650">
                                                    <div className="space-y-0.5">
                                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Daily Rate</span>
                                                        <strong className="text-slate-800 text-sm font-black font-mono">PKR {Number(portalState.guideConfig.dailyRate || 0).toLocaleString()}/day</strong>
                                                    </div>
                                                    <div className="space-y-0.5">
                                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Experience</span>
                                                        <strong className="text-slate-850 text-sm font-black">{portalState.guideConfig.experienceYears || '0'} Years</strong>
                                                    </div>
                                                    <div className="space-y-0.5">
                                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Max Capacity</span>
                                                        <strong className="text-slate-850 text-sm font-black">{portalState.guideConfig.maxGroupSize || '15'} People</strong>
                                                    </div>
                                                </div>

                                                <div className="space-y-3 font-semibold text-xs">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Spoken Languages:</span>
                                                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                                                            {portalState.guideConfig.languages.length === 0 ? (
                                                                <span className="text-slate-400 italic text-[11px]">None specified</span>
                                                            ) : (
                                                                portalState.guideConfig.languages.map((lang, index) => (
                                                                    <span key={`${lang}-${index}`} className="bg-indigo-50 border border-indigo-100/50 text-indigo-700 text-[10px] font-bold px-2.5 py-0.5 rounded-lg">{lang}</span>
                                                                ))
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col gap-1 pt-1.5">
                                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Operating Regions:</span>
                                                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                                                            {portalState.guideConfig.regions.length === 0 ? (
                                                                <span className="text-slate-400 italic text-[11px]">None specified</span>
                                                            ) : (
                                                                portalState.guideConfig.regions.map((r, index) => (
                                                                    <span key={`${r}-${index}`} className="bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-0.5 rounded-lg">{r}</span>
                                                                ))
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col gap-1 pt-1.5">
                                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Specialties:</span>
                                                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                                                            {portalState.guideConfig.specializations.length === 0 ? (
                                                                <span className="text-slate-400 italic text-[11px]">None specified</span>
                                                            ) : (
                                                                portalState.guideConfig.specializations.map((tag, index) => (
                                                                    <span key={`${tag}-${index}`} className="bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-0.5 rounded-lg">{tag}</span>
                                                                ))
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* NOC Letters Verification Status Card */}
                            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
                                <div>
                                    <h3 className="font-extrabold text-slate-850 text-sm flex items-center gap-1.5"><FileText size={16} className="text-indigo-600" /> B2B NOC Letter Templates</h3>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Official support NOC declarations</p>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {portalState.documentsConfig.map((doc, index) => (
                                        <div key={`${doc.id || 'doc'}-${index}`} className="py-3 flex justify-between items-center gap-4 text-xs font-semibold">
                                            <span className="text-slate-750 font-bold">{doc.name}</span>
                                            <span className={`px-2.5 py-0.5 rounded text-[8px] font-black uppercase border
                                                ${doc.status === 'Verified' ? 'bg-emerald-50 border-emerald-150 text-emerald-700' : 'bg-slate-50 border-slate-250 text-slate-450'}`}>
                                                {doc.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: REGISTERED BUSINESS & SETTLEMENT */}
                        <div className="space-y-6">
                            
                            {/* Registered Business Identity */}
                            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
                                <div className="border-b border-slate-100 pb-3">
                                    <h3 className="font-extrabold text-slate-850 text-sm flex items-center gap-1.5"><Building size={16} className="text-indigo-600" /> Company Registry</h3>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Official business identifications</p>
                                </div>

                                <div className="space-y-3.5 text-xs font-semibold text-slate-650">
                                    <div className="space-y-0.5">
                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Corporate Title</span>
                                        <strong className="text-slate-800 block text-xs">{portalState.companyConfig.companyName || 'Prime Visa Consultancy'}</strong>
                                    </div>
                                    <div className="space-y-0.5">
                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">DTS Trade License</span>
                                        <strong className="text-slate-800 block text-xs font-mono">{portalState.companyConfig.registrationNumber || 'FBR-DTS-912042'}</strong>
                                    </div>
                                    <div className="space-y-0.5">
                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Office Address</span>
                                        <span className="text-slate-800 block text-xs leading-relaxed">{portalState.companyConfig.officeAddress || 'Not Configured'}</span>
                                    </div>
                                    {portalState.companyConfig.website && (
                                        <div className="space-y-0.5">
                                            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Website URL</span>
                                            <a href={`https://${portalState.companyConfig.website}`} target="_blank" rel="noreferrer" className="text-indigo-600 block text-xs hover:underline flex items-center gap-0.5 font-bold">
                                                {portalState.companyConfig.website} <ExternalLink size={10} />
                                            </a>
                                        </div>
                                    )}

                                    {/* Social media connections */}
                                    <div className="border-t border-slate-100 pt-3 space-y-2">
                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Connected Accounts</span>
                                        <div className="flex items-center gap-2">
                                            {portalState.companyConfig.gmbLink ? (
                                                <a href={portalState.companyConfig.gmbLink} target="_blank" rel="noreferrer" className="w-7 h-7 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center hover:bg-indigo-100 transition-colors" title="Google My Business">
                                                    <MapPin size={13} />
                                                </a>
                                            ) : <div className="w-7 h-7 bg-slate-50 text-slate-350 rounded-lg flex items-center justify-center" title="GMB Link Pending"><MapPin size={13} /></div>}

                                            {portalState.companyConfig.facebookLink ? (
                                                <a href={portalState.companyConfig.facebookLink} target="_blank" rel="noreferrer" className="w-7 h-7 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center hover:bg-indigo-100 transition-colors" title="Facebook Page">
                                                    <Facebook size={13} />
                                                </a>
                                            ) : <div className="w-7 h-7 bg-slate-50 text-slate-350 rounded-lg flex items-center justify-center" title="Facebook Pending"><Facebook size={13} /></div>}

                                            {portalState.companyConfig.instagramLink ? (
                                                <a href={portalState.companyConfig.instagramLink} target="_blank" rel="noreferrer" className="w-7 h-7 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center hover:bg-indigo-100 transition-colors" title="Instagram Profile">
                                                    <Instagram size={13} />
                                                </a>
                                            ) : <div className="w-7 h-7 bg-slate-50 text-slate-350 rounded-lg flex items-center justify-center" title="Instagram Pending"><Instagram size={13} /></div>}
                                        </div>
                                    </div>

                                    {/* File registry scans status */}
                                    <div className="border-t border-slate-100 pt-3 space-y-2">
                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Uploaded Scans Registry</span>
                                        <div className="grid grid-cols-2 gap-1.5 text-[10px] font-bold text-slate-650">
                                            {[
                                                { key: 'dtsLetter', label: 'DTS License' },
                                                { key: 'fbrRegistration', label: 'FBR Tax cert' },
                                                { key: 'cnicFront', label: 'CNIC Front' },
                                                { key: 'cnicBack', label: 'CNIC Back' }
                                            ].map((item, index) => {
                                                const uploaded = !!portalState.companyConfig.uploadedFiles?.[item.key];
                                                return (
                                                    <div key={`${item.key}-${index}`} className="flex items-center gap-1 p-1 bg-slate-50 border border-slate-100 rounded-lg">
                                                        <span className={uploaded ? 'text-emerald-500' : 'text-slate-350'}>
                                                            <CheckCircle size={10} className="stroke-[2.5]" />
                                                        </span>
                                                        <span className="truncate">{item.label}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Person Details card */}
                            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
                                <div className="border-b border-slate-100 pb-3">
                                    <h3 className="font-extrabold text-slate-850 text-sm flex items-center gap-1.5"><User size={16} className="text-indigo-600" /> Contact Person</h3>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Primary corporate focal representative</p>
                                </div>

                                <div className="space-y-3.5 text-xs font-semibold text-slate-650">
                                    <div className="space-y-0.5">
                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Focal Person Name</span>
                                        <strong className="text-slate-800 block text-xs">{portalState.contactPerson?.contactName || 'Not Configured'}</strong>
                                    </div>
                                    <div className="space-y-0.5">
                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Designation</span>
                                        <strong className="text-slate-805 block text-xs">{portalState.contactPerson?.designation || 'Not Configured'}</strong>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-0.5">
                                            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Mobile Phone</span>
                                            <span className="text-slate-800 block text-xs font-mono">{portalState.contactPerson?.contactPhone || 'Not Configured'}</span>
                                        </div>
                                        <div className="space-y-0.5">
                                            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">PTCL Landline</span>
                                            <span className="text-slate-800 block text-xs font-mono">{portalState.contactPerson?.ptclNumber || 'Not Configured'}</span>
                                        </div>
                                    </div>
                                    <div className="space-y-0.5 pt-1.5 border-t border-slate-100">
                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Focal Email</span>
                                        <span className="text-indigo-650 block text-xs truncate">{portalState.contactPerson?.email || 'Not Configured'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Settlement Bank Details */}
                            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
                                <div className="border-b border-slate-100 pb-3">
                                    <h3 className="font-extrabold text-slate-850 text-sm flex items-center gap-1.5"><Wallet size={16} className="text-indigo-600" /> Account Handles</h3>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Transactional routing details</p>
                                </div>

                                <div className="space-y-3.5 text-xs font-semibold text-slate-650">
                                    <div className="space-y-0.5">
                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Settlement Bank</span>
                                        <strong className="text-slate-800 block text-xs">{portalState.accountHandles.bankName || 'Habib Bank Limited (HBL)'}</strong>
                                    </div>
                                    <div className="space-y-0.5">
                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Account Title Holder</span>
                                        <strong className="text-slate-800 block text-xs">{portalState.accountHandles.accountHolderName || portalState.personalDetails.fullName}</strong>
                                    </div>
                                    {portalState.accountHandles.contactNumber && (
                                        <div className="space-y-0.5">
                                            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Holder Contact Phone</span>
                                            <strong className="text-slate-800 block text-xs font-mono">{portalState.accountHandles.contactNumber}</strong>
                                        </div>
                                    )}
                                    <div className="space-y-0.5">
                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Monospaced IBAN</span>
                                        <strong className="text-slate-850 block text-[11px] font-mono tracking-tight bg-slate-50 border border-slate-100 rounded p-1.5">{portalState.accountHandles.accountNumber || 'PK00MEZN00...'}</strong>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 pt-1">
                                        <div className="space-y-0.5">
                                            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">PTCL Verified</span>
                                            <span className="text-slate-800 block text-xs font-mono">{portalState.accountHandles.ptclNumber || '051-5123456'}</span>
                                        </div>
                                        <div className="space-y-0.5">
                                            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Branch Code</span>
                                            <span className="text-slate-800 block text-xs font-mono">{portalState.accountHandles.branchCode || '0234'}</span>
                                        </div>
                                    </div>
                                    <div className="space-y-0.5 pt-1.5 border-t border-slate-100">
                                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Official Corporate Email</span>
                                        <span className="text-indigo-650 block text-xs truncate">{portalState.accountHandles.officialEmail || 'settlement@primevisa.com'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            ) : (
                /* ─────────── TRADITIONAL ACTIVE MULTI-TAB FORMS ─────────── */
                <div className="space-y-8 animate-fadeIn">
                    
                    {/* Header banner tab select */}
                    <div className="text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
                        <div>
                            <h1 className="text-2xl font-black text-slate-850 tracking-tight">Profile Settings</h1>
                            <p className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-wider">Configure your verification scans, bank details, and active B2B services</p>
                        </div>

                        {/* Sub Tab selection rows */}
                        <div className="flex bg-slate-100 rounded-2xl p-1 gap-1 border border-slate-200 overflow-x-auto scrollbar-none">
                            {[
                                { id: 'personal', label: 'Personal', icon: User },
                                { id: 'services', label: 'Services Setup', icon: Compass },
                                { id: 'company', label: 'Company Profile', icon: Building },
                                { id: 'contact', label: 'Contact Person', icon: Phone },
                                { id: 'bank', label: 'Account Handles', icon: Wallet },
                                { id: 'documents', label: 'Letters Center', icon: FileText }
                            ].map((t, index) => {
                                const Icon = t.icon;
                                return (
                                    <button
                                        key={`${t.id}-${index}`}
                                        onClick={() => setActiveSubTab(t.id)}
                                        className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0
                                            ${activeSubTab === t.id 
                                                ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50' 
                                                : 'text-slate-500 hover:text-slate-850 hover:bg-slate-200/40'}`}
                                    >
                                        <Icon size={14} />
                                        {t.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* ──────── SUB TAB 1: PERSONAL DETAILS ──────── */}
                    {activeSubTab === 'personal' && (
                        <form onSubmit={savePersonalDetails} className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-left">
                            <div className="border-b border-slate-100 pb-4 flex justify-between items-center">
                                <div>
                                    <h3 className="text-base font-extrabold text-slate-850">Personal Details</h3>
                                    <p className="text-xs text-slate-400 font-bold mt-1 uppercase">Your base identity details on Bookooda</p>
                                </div>
                                <div className="relative">
                                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center font-black text-slate-700 text-lg border border-slate-200 select-none">
                                        {portalState.personalDetails.fullName.charAt(0) || 'A'}
                                    </div>
                                    <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow cursor-pointer transition-colors">
                                        <Camera size={11} />
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                                    <input 
                                        type="text"
                                        value={portalState.personalDetails.fullName}
                                        onChange={e => handlePersonalInput('fullName', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                                    <input 
                                        type="email"
                                        value={portalState.personalDetails.email}
                                        onChange={e => handlePersonalInput('email', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Phone Number</label>
                                    <input 
                                        type="text"
                                        value={portalState.personalDetails.phone}
                                        onChange={e => handlePersonalInput('phone', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">City of Operations</label>
                                    <input 
                                        type="text"
                                        value={portalState.personalDetails.city}
                                        onChange={e => handlePersonalInput('city', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                                <button 
                                    type="button"
                                    onClick={() => {
                                        setIsViewingSavedProfile(true);
                                        localStorage.setItem('bookooda_viewing_saved_profile', 'true');
                                    }}
                                    className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-500 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                                >
                                    <Eye size={12} /> View Agency Dossier
                                </button>
                                <button 
                                    type="submit"
                                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow cursor-pointer flex items-center gap-1.5"
                                >
                                    Save & Continue &rarr;
                                </button>
                            </div>
                        </form>
                    )}

                    {/* ──────── SUB TAB 2: SERVICES CONFIGURATION ──────── */}
                    {activeSubTab === 'services' && (
                        <div className="space-y-8 text-left animate-fadeIn">
                            
                            {/* Services Activation Panel */}
                            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                                <div>
                                    <h3 className="text-base font-extrabold text-slate-850">Activate Services</h3>
                                    <p className="text-xs text-slate-400 font-bold mt-1 uppercase">Choose which consulting products you render as a verified agent (Ticketing & Insurance Omitted)</p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                                    {/* Visa Services */}
                                    <div 
                                        onClick={() => toggleService('visa')}
                                        className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between min-h-[140px] select-none
                                            ${portalState.selectedServices.includes('visa') ? 'bg-indigo-50/70 border-indigo-600 shadow-sm' : 'bg-slate-50 border-slate-200 hover:border-slate-350'}`}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${portalState.selectedServices.includes('visa') ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                                                <Briefcase size={18} />
                                            </div>
                                            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${portalState.selectedServices.includes('visa') ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-white'}`}>
                                                {portalState.selectedServices.includes('visa') && <Check size={10} className="stroke-[3.5px]" />}
                                            </div>
                                        </div>
                                        <div className="mt-4">
                                            <h4 className="font-extrabold text-xs text-slate-800">Visa Services Setup</h4>
                                            <p className="text-[9px] text-slate-400 font-bold mt-0.5 leading-none">Passport drops & legal filings</p>
                                        </div>
                                    </div>

                                    {/* E-Visa Services */}
                                    <div 
                                        onClick={() => toggleService('evisa')}
                                        className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between min-h-[140px] select-none
                                            ${portalState.selectedServices.includes('evisa') ? 'bg-indigo-50/70 border-indigo-600 shadow-sm' : 'bg-slate-50 border-slate-200 hover:border-slate-350'}`}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${portalState.selectedServices.includes('evisa') ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                                                <Globe size={18} />
                                            </div>
                                            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${portalState.selectedServices.includes('evisa') ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-white'}`}>
                                                {portalState.selectedServices.includes('evisa') && <Check size={10} className="stroke-[3.5px]" />}
                                            </div>
                                        </div>
                                        <div className="mt-4">
                                            <h4 className="font-extrabold text-xs text-slate-800">E-Visa Portal Services</h4>
                                            <p className="text-[9px] text-slate-400 font-bold mt-0.5 leading-none">Digital portal upload consulting</p>
                                        </div>
                                    </div>

                                    {/* Tour Guide Services */}
                                    <div 
                                        onClick={() => toggleService('guide')}
                                        className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between min-h-[140px] select-none
                                            ${portalState.selectedServices.includes('guide') ? 'bg-indigo-50/70 border-indigo-600 shadow-sm' : 'bg-slate-50 border-slate-200 hover:border-slate-350'}`}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${portalState.selectedServices.includes('guide') ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                                                <Compass size={18} />
                                            </div>
                                            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${portalState.selectedServices.includes('guide') ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-white'}`}>
                                                {portalState.selectedServices.includes('guide') && <Check size={10} className="stroke-[3.5px]" />}
                                            </div>
                                        </div>
                                        <div className="mt-4">
                                            <h4 className="font-extrabold text-xs text-slate-800">Tour Guide Services</h4>
                                            <p className="text-[9px] text-slate-400 font-bold mt-0.5 leading-none">Local itineraries & host setups</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Visa Countries Setup */}
                            {portalState.selectedServices.includes('visa') && (
                                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                                    <div className="border-b border-slate-100 pb-3">
                                        <h3 className="text-base font-extrabold text-slate-850">Visa Processing Country Options</h3>
                                        <p className="text-xs text-slate-400 font-medium">Select countries you process manual passport visa filings for and define budget brackets.</p>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Search and Select Destinations (40+ Global countries)</label>
                                        <div className="relative">
                                            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <input 
                                                type="text"
                                                placeholder="Search 40+ countries (e.g. Canada, Saudi Arabia, Japan, UK...)"
                                                value={visaQuery}
                                                onChange={e => setVisaQuery(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                            />
                                        </div>

                                        <div className="flex flex-wrap gap-2 pt-2 max-h-40 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-100">
                                            {ALL_COUNTRIES.filter(c => c.name.toLowerCase().includes(visaQuery.toLowerCase())).map((c, index) => {
                                                const isSel = portalState.visaConfig.countries.includes(c.name);
                                                return (
                                                    <div 
                                                        key={`${c.code}-${index}`}
                                                        onClick={() => toggleCountry('visa', c.name)}
                                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[10px] font-bold transition-all cursor-pointer select-none
                                                            ${isSel 
                                                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                                                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-350'}`}
                                                    >
                                                        <img src={`https://flagcdn.com/w20/${c.code}.png`} alt={c.name} className="w-4 h-2.5 object-cover rounded" />
                                                        {c.name}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {portalState.visaConfig.countries.length > 0 && (
                                        <div className="space-y-3 pt-4 border-t border-slate-100">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Define Service Commission Rates (PKR)</label>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
                                                {portalState.visaConfig.countries.map((country, index) => {
                                                    const p = portalState.visaConfig.pricing[country] || { min: '', max: '' };
                                                    return (
                                                        <div key={`visa-pricing-${country}-${index}`} className="flex justify-between items-center p-3.5 bg-slate-50 border border-slate-200/60 rounded-2xl gap-3">
                                                            <span className="font-extrabold text-xs text-slate-800 leading-tight">{country}</span>
                                                            <div className="flex items-center gap-2 shrink-0">
                                                                <input 
                                                                    type="number"
                                                                    placeholder="Min PKR"
                                                                    value={p.min || ''}
                                                                    onChange={e => handlePricingChange('visa', country, 'min', e.target.value)}
                                                                    className="w-20 bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-semibold outline-none focus:border-indigo-500"
                                                                />
                                                                <span className="text-slate-400 font-bold text-[10px]">-</span>
                                                                <input 
                                                                    type="number"
                                                                    placeholder="Max PKR"
                                                                    value={p.max || ''}
                                                                    onChange={e => handlePricingChange('visa', country, 'max', e.target.value)}
                                                                    className="w-20 bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-semibold outline-none focus:border-indigo-500"
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* E-Visa Countries Setup */}
                            {portalState.selectedServices.includes('evisa') && (
                                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                                    <div className="border-b border-slate-100 pb-3">
                                        <h3 className="text-base font-extrabold text-slate-850">E-Visa Processing Countries</h3>
                                        <p className="text-xs text-slate-400 font-medium">Select online portal destinations you consult for B2B dropboxes.</p>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Search and Select Destinations (40+ Global E-visa options)</label>
                                        <div className="relative">
                                            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <input 
                                                type="text"
                                                placeholder="Search e-visa destinations..."
                                                value={evisaQuery}
                                                onChange={e => setEvisaQuery(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                            />
                                        </div>

                                        <div className="flex flex-wrap gap-2 pt-2 max-h-40 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-100">
                                            {ALL_COUNTRIES.filter(c => c.name.toLowerCase().includes(evisaQuery.toLowerCase())).map((c, index) => {
                                                const isSel = portalState.eVisaConfig.countries.includes(c.name);
                                                return (
                                                    <div 
                                                        key={`${c.code}-${index}`}
                                                        onClick={() => toggleCountry('evisa', c.name)}
                                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[10px] font-bold transition-all cursor-pointer select-none
                                                            ${isSel 
                                                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                                                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-350'}`}
                                                    >
                                                        <img src={`https://flagcdn.com/w20/${c.code}.png`} alt={c.name} className="w-4 h-2.5 object-cover rounded" />
                                                        {c.name}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {portalState.eVisaConfig.countries.length > 0 && (
                                        <div className="space-y-3 pt-4 border-t border-slate-100">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Configure E-Visa Pricing (PKR)</label>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
                                                {portalState.eVisaConfig.countries.map((country, index) => {
                                                    const p = portalState.eVisaConfig.pricing[country] || { min: '', max: '' };
                                                    return (
                                                        <div key={`evisa-pricing-${country}-${index}`} className="flex justify-between items-center p-3.5 bg-slate-50 border border-slate-200/60 rounded-2xl gap-3">
                                                            <span className="font-extrabold text-xs text-slate-800 leading-tight">{country}</span>
                                                            <div className="flex items-center gap-2 shrink-0">
                                                                <input 
                                                                    type="number"
                                                                    placeholder="Min PKR"
                                                                    value={p.min || ''}
                                                                    onChange={e => handlePricingChange('evisa', country, 'min', e.target.value)}
                                                                    className="w-20 bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-semibold outline-none focus:border-indigo-500"
                                                                />
                                                                <span className="text-slate-400 font-bold text-[10px]">-</span>
                                                                <input 
                                                                    type="number"
                                                                    placeholder="Max PKR"
                                                                    value={p.max || ''}
                                                                    onChange={e => handlePricingChange('evisa', country, 'max', e.target.value)}
                                                                    className="w-20 bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-semibold outline-none focus:border-indigo-500"
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Rich Tour Guide parameters */}
                            {portalState.selectedServices.includes('guide') && (
                                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                                    <div className="border-b border-slate-100 pb-3">
                                        <h3 className="text-base font-extrabold text-slate-850">Tour Guide Configuration parameters</h3>
                                        <p className="text-xs text-slate-400 font-medium">Add daily price, operating regions, capacities, and spoken languages.</p>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Price per Day (PKR)</label>
                                            <input 
                                                type="number"
                                                placeholder="e.g. 8000"
                                                value={portalState.guideConfig.dailyRate || ''}
                                                onChange={e => handleGuideInput('dailyRate', e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Years of Experience</label>
                                            <input 
                                                type="number"
                                                placeholder="e.g. 5"
                                                value={portalState.guideConfig.experienceYears || ''}
                                                onChange={e => handleGuideInput('experienceYears', e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Max Group Capacity</label>
                                            <input 
                                                type="number"
                                                placeholder="e.g. 15 people"
                                                value={portalState.guideConfig.maxGroupSize || ''}
                                                onChange={e => handleGuideInput('maxGroupSize', e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                            />
                                        </div>
                                    </div>

                                    {/* Spoken Languages */}
                                    <div className="space-y-2.5 pt-3 border-t border-slate-100">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Spoken Languages (Multi-select)</label>
                                        <div className="flex flex-wrap gap-2">
                                            {AVAILABLE_LANGUAGES.map((lang, index) => {
                                                const isSel = portalState.guideConfig.languages?.includes(lang);
                                                return (
                                                    <div 
                                                        key={`${lang}-${index}`}
                                                        onClick={() => toggleGuideLanguage(lang)}
                                                        className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold cursor-pointer transition-all select-none
                                                            ${isSel ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
                                                    >
                                                        {lang}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Locations */}
                                    <div className="space-y-2.5 pt-3 border-t border-slate-100">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Operating Locations & Cities (Multi-select)</label>
                                        <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-100">
                                            {TOUR_LOCATIONS.map((loc, index) => {
                                                const isSel = portalState.guideConfig.regions?.includes(loc);
                                                return (
                                                    <div 
                                                        key={`${loc}-${index}`}
                                                        onClick={() => toggleGuideRegion(loc)}
                                                        className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold cursor-pointer transition-all select-none
                                                            ${isSel ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600'}`}
                                                    >
                                                        {loc}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Tour Specializations */}
                                    <div className="space-y-2.5 pt-3 border-t border-slate-100">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Guide Specialization Categories</label>
                                        <div className="flex flex-wrap gap-2">
                                            {TOUR_SPECIALIZATIONS.map((tag, index) => {
                                                const isSel = portalState.guideConfig.specializations?.includes(tag);
                                                return (
                                                    <div 
                                                        key={`${tag}-${index}`}
                                                        onClick={() => toggleGuideSpecialization(tag)}
                                                        className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold cursor-pointer transition-all select-none
                                                            ${isSel ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
                                                    >
                                                        {tag}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                </div>
                            )}

                            {/* Common Services Save & Continue Button */}
                            <div className="flex justify-between items-center pt-5 border-t border-slate-100 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm mt-6">
                                <button 
                                    type="button"
                                    onClick={() => {
                                        setIsViewingSavedProfile(true);
                                        localStorage.setItem('bookooda_viewing_saved_profile', 'true');
                                    }}
                                    className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-500 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                                >
                                    <Eye size={12} /> View Agency Dossier
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => {
                                        setActiveSubTab('company');
                                        showToast('Services configuration saved. Moving to Company Profile.');
                                    }}
                                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow cursor-pointer flex items-center gap-1.5"
                                >
                                    Save & Continue &rarr;
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ──────── SUB TAB 3: COMPANY PROFILE (LOCKED ONCE SAVED) ──────── */}
                    {activeSubTab === 'company' && (
                        <div className="space-y-8 text-left animate-fadeIn">
                            
                            {/* Official form details */}
                            <form onSubmit={handleLockCompanyProfile} className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 relative overflow-hidden">
                                
                                {/* Lock overlay banner */}
                                {portalState.companyDetailsLocked && (
                                    <div className="absolute inset-0 bg-slate-50/40 backdrop-blur-[1px] z-20 flex items-center justify-center p-4">
                                        <div className="bg-white border border-slate-200/80 px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 animate-fadeIn">
                                            <Lock className="text-emerald-500 animate-pulse" size={20} />
                                            <div className="text-left">
                                                <span className="block text-xs font-black text-slate-800">Credentials Locked & Verified</span>
                                                <span className="block text-[10px] text-slate-400 font-semibold mt-0.5">Please contact support for official changes.</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="border-b border-slate-100 pb-4 flex justify-between items-center">
                                    <div>
                                        <h3 className="text-base font-extrabold text-slate-850">Company Profile Credentials</h3>
                                        <p className="text-xs text-slate-400 font-bold mt-1 uppercase">Official registers, social profiles and trade licenses</p>
                                    </div>

                                    {/* Status locking indicator */}
                                    {portalState.companyDetailsLocked && (
                                        <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-xl flex items-center gap-1">
                                            <Lock size={12} /> locked & verified
                                        </span>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Company Registered Name <span className="text-red-500">*</span></label>
                                        <input 
                                            type="text"
                                            placeholder="e.g. Prime Visa Consultancy"
                                            value={portalState.companyConfig.companyName}
                                            onChange={e => handleCompanyInput('companyName', e.target.value)}
                                            disabled={portalState.companyDetailsLocked}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Registration / License Number <span className="text-red-500">*</span></label>
                                        <input 
                                            type="text"
                                            placeholder="e.g. FBR-DTS-912042"
                                            value={portalState.companyConfig.registrationNumber}
                                            onChange={e => handleCompanyInput('registrationNumber', e.target.value)}
                                            disabled={portalState.companyDetailsLocked}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Office Address <span className="text-red-500">*</span></label>
                                        <input 
                                            type="text"
                                            placeholder="Street Number, Sector, Operating City"
                                            value={portalState.companyConfig.officeAddress}
                                            onChange={e => handleCompanyInput('officeAddress', e.target.value)}
                                            disabled={portalState.companyDetailsLocked}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Official Website URL</label>
                                        <input 
                                            type="text"
                                            placeholder="e.g. www.primevisa.com"
                                            value={portalState.companyConfig.website}
                                            onChange={e => handleCompanyInput('website', e.target.value)}
                                            disabled={portalState.companyDetailsLocked}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Business Landline / Phone</label>
                                        <input 
                                            type="text"
                                            placeholder="e.g. +92 51 9876543"
                                            value={portalState.companyConfig.contactNumber}
                                            onChange={e => handleCompanyInput('contactNumber', e.target.value)}
                                            disabled={portalState.companyDetailsLocked}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                                        />
                                    </div>
                                </div>

                                {/* Social channels handles */}
                                <div className="space-y-4 pt-5 border-t border-slate-100">
                                    <div>
                                        <h4 className="font-extrabold text-xs text-slate-800">Social Accounts & GMB links</h4>
                                        <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Link maps location and page lists to gain verified directory badges</p>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1"><Share2 size={10} /> Google My Business (GMB) URL</label>
                                            <input 
                                                type="text"
                                                placeholder="https://g.page/prime-visa"
                                                value={portalState.companyConfig.gmbLink || ''}
                                                onChange={e => handleCompanyInput('gmbLink', e.target.value)}
                                                disabled={portalState.companyDetailsLocked}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1"><Facebook size={10} /> Facebook Page Link</label>
                                            <input 
                                                type="text"
                                                placeholder="https://facebook.com/primevisa"
                                                value={portalState.companyConfig.facebookLink || ''}
                                                onChange={e => handleCompanyInput('facebookLink', e.target.value)}
                                                disabled={portalState.companyDetailsLocked}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1"><Instagram size={10} /> Instagram Handle Link</label>
                                            <input 
                                                type="text"
                                                placeholder="https://instagram.com/primevisa"
                                                value={portalState.companyConfig.instagramLink || ''}
                                                onChange={e => handleCompanyInput('instagramLink', e.target.value)}
                                                disabled={portalState.companyDetailsLocked}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Lock / Continue Button */}
                                {portalState.companyDetailsLocked ? (
                                    <div className="flex justify-end items-center pt-4 border-t border-slate-100">
                                        <button 
                                            type="button"
                                            onClick={() => setActiveSubTab('contact')}
                                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow cursor-pointer flex items-center gap-1.5"
                                        >
                                            Continue to Contact Person &rarr;
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                                        <button 
                                            type="button"
                                            onClick={() => {
                                                setIsViewingSavedProfile(true);
                                                localStorage.setItem('bookooda_viewing_saved_profile', 'true');
                                            }}
                                            className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-500 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                                        >
                                            <Eye size={12} /> View Agency Dossier
                                        </button>
                                        <button 
                                            type="submit"
                                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow cursor-pointer flex items-center gap-1.5"
                                        >
                                            Lock & Continue &rarr;
                                        </button>
                                    </div>
                                )}
                            </form>

                            {/* Scans document card list */}
                            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-left relative overflow-hidden">
                                
                                {portalState.companyDetailsLocked && (
                                    <div className="absolute inset-0 bg-slate-50/20 backdrop-blur-[0.5px] z-20" />
                                )}

                                <div>
                                    <h3 className="text-base font-extrabold text-slate-850">Required Verification Document Scans</h3>
                                    <p className="text-xs text-slate-400 font-bold uppercase mt-1">Upload FBR tax registries and legal permits to complete system verification</p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                                    {[
                                        { field: 'dtsLetter', label: 'DTS License Letter', docName: 'dts_license.pdf' },
                                        { field: 'fbrRegistration', label: 'FBR Tax Registration', docName: 'fbr_certificate.pdf' },
                                        { field: 'cnicFront', label: 'CNIC Front Page', docName: 'cnic_front.jpg' },
                                        { field: 'cnicBack', label: 'CNIC Back Page', docName: 'cnic_back.jpg' },
                                        { field: 'businessLicense', label: 'Municipal Business License', docName: 'business_permit.pdf' },
                                        { field: 'companyCertificate', label: 'Company Certificate', docName: 'incorporation_cert.pdf' }
                                    ].map((doc, index) => {
                                        const file = portalState.companyConfig.uploadedFiles?.[doc.field];
                                        const progress = uploading[doc.field];

                                        return (
                                            <div key={`${doc.field}-${index}`} className="flex flex-col gap-1.5">
                                                <label className="text-[10px] font-bold text-slate-550 uppercase tracking-wider">{doc.label}</label>
                                                
                                                {file ? (
                                                    <div className="border border-slate-200 rounded-xl p-4 flex items-center justify-between bg-slate-50 relative overflow-hidden h-28">
                                                        <div className="flex items-center gap-2.5 min-w-0">
                                                            <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 select-none">
                                                                SCAN
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="text-xs font-bold text-slate-850 truncate max-w-[100px]">{file}</p>
                                                                <p className="text-[9px] text-emerald-600 font-semibold flex items-center gap-0.5 mt-0.5">
                                                                    <CheckCircle size={10} className="stroke-[2.5]" /> Uploaded
                                                                </p>
                                                            </div>
                                                        </div>
                                                        {!portalState.companyDetailsLocked && (
                                                            <button 
                                                                onClick={() => removeUploadedFile(doc.field)}
                                                                className="p-1.5 bg-white border border-slate-200 text-slate-400 hover:text-red-500 rounded-lg transition-all cursor-pointer"
                                                            >
                                                                <Trash2 size={13} />
                                                            </button>
                                                        )}
                                                    </div>
                                                ) : progress ? (
                                                    <div className="border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center bg-slate-50/50 h-28 space-y-2">
                                                        <span className="text-[10px] font-bold text-slate-500 animate-pulse">Uploading...</span>
                                                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden max-w-[100px]">
                                                            <div className="bg-indigo-600 h-full rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
                                                        </div>
                                                        <span className="text-[9px] text-slate-400 font-mono">{progress}%</span>
                                                    </div>
                                                ) : (
                                                    <div 
                                                        onClick={() => handleFileUpload(doc.field, doc.docName)}
                                                        className={`border border-dashed border-slate-200 bg-white rounded-xl p-4 flex flex-col items-center justify-center gap-1.5 h-28 transition-all
                                                            ${portalState.companyDetailsLocked ? 'opacity-60 cursor-not-allowed' : 'hover:border-indigo-500 hover:bg-slate-50/50 cursor-pointer'}`}
                                                    >
                                                        <UploadCloud size={24} className="text-slate-400" />
                                                        <span className="text-[11px] font-bold text-slate-700">Click to upload</span>
                                                        <span className="text-[8px] text-slate-400">PDF/JPG up to 5MB</span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Common Company Save & Continue Button */}
                            <div className="flex justify-between items-center pt-5 border-t border-slate-100 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm mt-6">
                                <button 
                                    type="button"
                                    onClick={() => {
                                        setIsViewingSavedProfile(true);
                                        localStorage.setItem('bookooda_viewing_saved_profile', 'true');
                                    }}
                                    className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-500 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                                >
                                    <Eye size={12} /> View Agency Dossier
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => {
                                        // Auto-lock company profile if filled and not locked yet
                                        const conf = portalState.companyConfig;
                                        if (!portalState.companyDetailsLocked) {
                                            if (!conf.companyName?.trim() || !conf.registrationNumber?.trim() || !conf.officeAddress?.trim()) {
                                                showToast('Please fill in and lock the required Company Name, Registration, and Address above.');
                                                window.scrollTo({ top: 200, behavior: 'smooth' });
                                                return;
                                            }
                                            setPortalState(prev => ({
                                                ...prev,
                                                companyDetailsLocked: true
                                            }));
                                        }
                                        setActiveSubTab('contact');
                                        showToast('Company profile & scans verified. Moving to Contact Person.');
                                    }}
                                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow cursor-pointer flex items-center gap-1.5"
                                >
                                    Save & Continue &rarr;
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ──────── SUB TAB 3.5: CONTACT PERSON ──────── */}
                    {activeSubTab === 'contact' && (
                        <form onSubmit={saveContactPerson} className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-left animate-fadeIn">
                            <div className="border-b border-slate-100 pb-4">
                                <h3 className="text-base font-extrabold text-slate-850">Contact Person Details</h3>
                                <p className="text-xs text-slate-400 font-bold mt-1 uppercase">Define the primary focal person, designation, and official coordinates</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Contact Person Name</label>
                                    <input 
                                        type="text"
                                        placeholder="Full name of contact person"
                                        value={portalState.contactPerson?.contactName || ''}
                                        onChange={e => handleContactInput('contactName', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Designation in Company</label>
                                    <input 
                                        type="text"
                                        placeholder="e.g. Managing Partner, Director Operations"
                                        value={portalState.contactPerson?.designation || ''}
                                        onChange={e => handleContactInput('designation', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mobile Contact Number</label>
                                    <input 
                                        type="text"
                                        placeholder="e.g. +92 300 1234567"
                                        value={portalState.contactPerson?.contactPhone || ''}
                                        onChange={e => handleContactInput('contactPhone', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">PTCL Landline Number</label>
                                    <input 
                                        type="text"
                                        placeholder="e.g. 051-5123456"
                                        value={portalState.contactPerson?.ptclNumber || ''}
                                        onChange={e => handleContactInput('ptclNumber', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5 sm:col-span-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Official Email Address</label>
                                    <input 
                                        type="email"
                                        placeholder="e.g. focalperson@agency.com"
                                        value={portalState.contactPerson?.email || ''}
                                        onChange={e => handleContactInput('email', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                                <button 
                                    type="button"
                                    onClick={() => {
                                        setIsViewingSavedProfile(true);
                                        localStorage.setItem('bookooda_viewing_saved_profile', 'true');
                                    }}
                                    className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-500 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                                >
                                    <Eye size={12} /> View Agency Dossier
                                </button>
                                <button 
                                    type="submit"
                                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow cursor-pointer flex items-center gap-1.5"
                                >
                                    Save & Continue &rarr;
                                </button>
                            </div>
                        </form>
                    )}

                    {/* ──────── SUB TAB 4: ACCOUNT HANDLES ──────── */}
                    {activeSubTab === 'bank' && (
                        <form onSubmit={saveBankHandles} className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-left animate-fadeIn">
                            <div className="border-b border-slate-100 pb-4">
                                <h3 className="text-base font-extrabold text-slate-850">Bank Account Details & Handles</h3>
                                <p className="text-xs text-slate-400 font-bold mt-1 uppercase">Define transaction banks and official landline PTCL handlers</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Account Holder Name</label>
                                    <input 
                                        type="text"
                                        placeholder="Name as on Bank statement"
                                        value={portalState.accountHandles.accountHolderName}
                                        onChange={e => handleBankInput('accountHolderName', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Account Holder Contact Number</label>
                                    <input 
                                        type="text"
                                        placeholder="Contact number linked with bank account"
                                        value={portalState.accountHandles.contactNumber || ''}
                                        onChange={e => handleBankInput('contactNumber', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bank Name</label>
                                    <input 
                                        type="text"
                                        placeholder="e.g. Meezan Bank, Habib Bank"
                                        value={portalState.accountHandles.bankName}
                                        onChange={e => handleBankInput('bankName', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Account Number / IBAN</label>
                                    <input 
                                        type="text"
                                        placeholder="PK00MEZN00..."
                                        value={portalState.accountHandles.accountNumber}
                                        onChange={e => handleBankInput('accountNumber', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold font-mono"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Branch Code</label>
                                    <input 
                                        type="text"
                                        placeholder="e.g. 0234"
                                        value={portalState.accountHandles.branchCode}
                                        onChange={e => handleBankInput('branchCode', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">PTCL Landline Number</label>
                                    <input 
                                        type="text"
                                        placeholder="e.g. 051-5123456"
                                        value={portalState.accountHandles.ptclNumber}
                                        onChange={e => handleBankInput('ptclNumber', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Official Corporate Email</label>
                                    <input 
                                        type="email"
                                        placeholder="e.g. contact@agency.com"
                                        value={portalState.accountHandles.officialEmail}
                                        onChange={e => handleBankInput('officialEmail', e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                                <button 
                                    type="button"
                                    onClick={() => {
                                        setIsViewingSavedProfile(true);
                                        localStorage.setItem('bookooda_viewing_saved_profile', 'true');
                                    }}
                                    className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-500 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                                >
                                    <Eye size={12} /> View Agency Dossier
                                </button>
                                <button 
                                    type="submit"
                                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow cursor-pointer flex items-center gap-1.5"
                                >
                                    Save & Continue &rarr;
                                </button>
                            </div>
                        </form>
                    )}

                    {/* ──────── SUB TAB 5: LETTERS / DOCUMENTS CENTER ──────── */}
                    {activeSubTab === 'documents' && (
                        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-left animate-fadeIn">
                            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                                <div>
                                    <h3 className="text-base font-extrabold text-slate-850">B2B Travel Letter Templates</h3>
                                    <p className="text-xs text-slate-400 font-bold uppercase mt-1">Review, draft cover letters or edit official travel support statements below</p>
                                </div>
                                <button 
                                    onClick={() => {
                                        setIsViewingSavedProfile(true);
                                        localStorage.setItem('bookooda_viewing_saved_profile', 'true');
                                    }}
                                    className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-500 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                                >
                                    <Eye size={12} /> View Agency Dossier
                                </button>
                            </div>

                            <div className="divide-y divide-slate-150">
                                {portalState.documentsConfig.map((doc, index) => (
                                    <div key={`${doc.id || 'doc'}-${index}`} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="flex items-start gap-3 text-left">
                                            <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center shrink-0">
                                                <FileText size={18} />
                                            </div>
                                            <div>
                                                <h4 className="font-extrabold text-slate-800 text-sm">{doc.name}</h4>
                                                <p className="text-xs text-slate-400 truncate max-w-[200px] sm:max-w-md mt-0.5">{doc.content}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
                                            <span className={`px-2.5 py-0.5 rounded text-[9px] font-black uppercase border
                                                ${doc.status === 'Verified' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>
                                                {doc.status}
                                            </span>

                                            <button 
                                                onClick={() => setEditingDoc(doc)}
                                                className="px-3 py-1.5 border border-slate-200 hover:border-slate-350 hover:bg-white text-[11px] font-bold text-slate-650 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                                            >
                                                <Edit3 size={11} /> Edit
                                            </button>
                                            <button 
                                                onClick={() => setPreviewDoc(doc)}
                                                className="px-3 py-1.5 border border-slate-200 hover:border-slate-350 hover:bg-white text-[11px] font-bold text-slate-650 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                                            >
                                                <Eye size={11} /> Preview
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Final Complete Profile Button */}
                            <div className="flex justify-end items-center pt-5 border-t border-slate-100 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm mt-6">
                                <button 
                                    type="button"
                                    onClick={() => {
                                        setIsViewingSavedProfile(true);
                                        localStorage.setItem('bookooda_viewing_saved_profile', 'true');
                                        showToast('All profile setup steps completed successfully!');
                                    }}
                                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition-all shadow-lg flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
                                >
                                    <CheckCircle size={14} className="stroke-[2.5]" /> Complete & View Profile Dossier &rarr;
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Editing Document Overlay Modal */}
            {editingDoc && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white w-full max-w-2xl rounded-3xl border border-slate-200/50 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-fadeIn text-left">
                        <div className="px-6 py-5 border-b border-slate-100 shrink-0 flex items-center justify-between bg-slate-50/50">
                            <div>
                                <h3 className="font-extrabold text-slate-800 text-base">Edit {editingDoc.name} Template</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Custom Content drafting</p>
                            </div>
                            <button onClick={() => setEditingDoc(null)} className="p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-xl cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="flex-1 p-6 overflow-y-auto">
                            <textarea 
                                value={editingDoc.content}
                                onChange={e => setEditingDoc(prev => ({ ...prev, content: e.target.value }))}
                                rows={12}
                                className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-xs font-semibold font-sans outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 resize-none transition-all"
                            />
                        </div>
                        <div className="px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50 flex justify-end gap-3">
                            <button onClick={() => setEditingDoc(null)} className="px-5 py-2.5 border border-slate-200 hover:border-slate-350 text-xs font-bold text-slate-650 hover:text-slate-800 rounded-xl cursor-pointer">
                                Cancel
                            </button>
                            <button 
                                onClick={handleSaveDocContent}
                                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-750 text-xs font-extrabold text-white rounded-xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Save size={13} /> Save & Verify
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Preview Document Overlay Modal */}
            {previewDoc && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white w-full max-w-xl rounded-3xl border border-slate-200/50 shadow-2xl flex flex-col max-h-[80vh] overflow-hidden animate-fadeIn text-left">
                        <div className="px-6 py-5 border-b border-slate-100 shrink-0 flex items-center justify-between bg-slate-50/50">
                            <div>
                                <h3 className="font-extrabold text-slate-850 text-base">Preview {previewDoc.name}</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Simulated PDF output</p>
                            </div>
                            <button onClick={() => setPreviewDoc(null)} className="p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-xl cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="flex-1 p-8 bg-slate-100 overflow-y-auto flex items-center justify-center">
                            <div className="bg-white w-full max-w-md min-h-[480px] p-8 rounded shadow-lg border border-slate-200 relative flex flex-col justify-between font-serif text-[11px] leading-relaxed text-slate-850 select-none">
                                {/* Letter Head */}
                                <div>
                                    <div className="border-b border-slate-200 pb-4 mb-6 flex justify-between items-center font-sans">
                                        <div>
                                            <h4 className="font-black text-slate-900 uppercase tracking-wide text-xs">Bookooda Verified Agent</h4>
                                            <p className="text-[8px] text-slate-400 mt-0.5">{portalState.personalDetails.fullName} · {portalState.personalDetails.city}</p>
                                        </div>
                                        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black text-[10px]">B</div>
                                    </div>
                                    <div className="space-y-4">
                                        <p className="font-bold font-sans">Date: {new Date().toLocaleDateString()}</p>
                                        <p className="whitespace-pre-wrap">{previewDoc.content}</p>
                                    </div>
                                </div>
                                {/* Footer Seal */}
                                <div className="border-t border-slate-200 pt-4 mt-8 flex justify-between items-center font-sans text-[8px] text-slate-400">
                                    <span>Document generated via Bookooda Enterprise Sandbox</span>
                                    <span className="font-bold text-emerald-600">✓ SECURE & VERIFIED</span>
                                </div>
                            </div>
                        </div>
                        <div className="px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50 flex justify-end gap-3">
                            <button onClick={() => setPreviewDoc(null)} className="px-5 py-2.5 bg-slate-900 hover:bg-slate-850 text-xs font-bold text-white rounded-xl cursor-pointer">
                                Close Preview
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default IndividualAgentProfile;
