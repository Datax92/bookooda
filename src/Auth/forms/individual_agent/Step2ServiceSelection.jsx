import React from 'react';
import { Briefcase, FileText, Mail, MapPin, Check } from 'lucide-react';

const SERVICES_CATALOG = [
    {
        id: 'visaProcess',
        icon: Briefcase,
        title: 'Visa Processing',
        description: 'Manage end-to-end visa handling, drop-box submissions, and agency-level application management for clients.',
        color: 'blue'
    },
    {
        id: 'visaFiling',
        icon: FileText,
        title: 'Visa Filing',
        description: 'Assist with document review, form filling, cover letters, itinerary drafting, and placeholder hotel/flight bookings.',
        color: 'violet'
    },
    {
        id: 'requestLetter',
        icon: Mail,
        title: 'Request Letter',
        description: 'Provide official travel support letters, including NOCs, invitation letters, sponsor statements, and cover letters.',
        color: 'indigo'
    },
    {
        id: 'travelGuide',
        icon: MapPin,
        title: 'Travel Guide (Local)',
        description: 'Offer destination guidance, regional tour coordination, local itineraries, and personalized travel expertise.',
        color: 'orange'
    }
];

const Step2ServiceSelection = ({ data, errors, onChange }) => {
    const selected = Array.isArray(data.selectedServices) ? data.selectedServices : [];

    const handleToggle = (id) => {
        const next = selected.includes(id)
            ? selected.filter(s => s !== id)
            : [...selected, id];
        onChange({ target: { name: 'selectedServices', value: next } });
    };

    return (
        <div className="w-full animate-fadeIn text-left">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Choose Your Services</h2>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                    Select the professional travel and visa services you wish to offer on Bookooda. You can configure individual pricing and settings for each service in the next step.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                {SERVICES_CATALOG.map((svc) => {
                    const Icon = svc.icon;
                    const isSelected = selected.includes(svc.id);

                    return (
                        <div
                            key={svc.id}
                            onClick={() => handleToggle(svc.id)}
                            className={`group relative flex flex-col p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 select-none
                                ${isSelected
                                    ? 'bg-blue-50/30 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.04)]'
                                    : 'bg-slate-50/50 border-slate-200 hover:border-slate-300/80 hover:bg-slate-50'
                                }`}
                        >
                            {/* Header Row */}
                            <div className="flex justify-between items-start mb-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300
                                    ${isSelected
                                        ? 'bg-blue-100 text-blue-600'
                                        : 'bg-slate-100 text-slate-500 group-hover:text-slate-700'
                                    }`}
                                >
                                    <Icon size={24} />
                                </div>

                                {/* Custom Checkbox Selector */}
                                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200
                                    ${isSelected
                                        ? 'bg-blue-600 border-blue-600 shadow-md shadow-blue-500/10'
                                        : 'border-slate-300 bg-white group-hover:border-slate-400'
                                    }`}
                                >
                                    {isSelected && <Check size={14} className="text-white stroke-[3px]" />}
                                </div>
                            </div>

                            {/* Details */}
                            <h3 className={`font-bold text-lg mb-1.5 transition-colors
                                ${isSelected ? 'text-slate-900' : 'text-slate-700 group-hover:text-slate-900'}`}
                            >
                                {svc.title}
                            </h3>
                            <p className="text-xs text-slate-500 leading-relaxed font-normal flex-1">
                                {svc.description}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Bottom Summary Banner */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shrink-0"></div>
                    <span className="text-xs sm:text-sm text-slate-600 font-medium">
                        Selected Services:{' '}
                        <span className="font-extrabold text-blue-600 font-mono">{selected.length}</span>
                    </span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium hidden sm:inline-block">
                    A personalized setup dashboard will be generated in Step 4.
                </span>
            </div>

            {/* Error Message */}
            {errors.selectedServices && (
                <div className="mt-5 flex items-start gap-3 bg-red-50 border border-red-200 text-red-600 px-4 py-3.5 rounded-xl animate-shake">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mt-0.5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm font-semibold">{errors.selectedServices}</p>
                </div>
            )}
        </div>
    );
};

export default Step2ServiceSelection;
