import React from 'react';
import { Briefcase, FileText, Landmark, Route, Car, Building2, Map, Check } from 'lucide-react';

const INTERESTS = [
    { id: 'visaProcessing', label: 'Visa Processing', icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'visaFiling', label: 'Visa Filing', icon: FileText, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { id: 'groupTours', label: 'Group Tours', icon: Route, color: 'text-amber-600', bg: 'bg-amber-50' },
    { id: 'umrahServices', label: 'Umrah & Hajj', icon: Landmark, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { id: 'carRentals', label: 'Car Rental', icon: Car, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'hotelBookings', label: 'Hotels & Stays', icon: Building2, color: 'text-rose-600', bg: 'bg-rose-50' },
    { id: 'travelGuides', label: 'Travel Guides', icon: Map, color: 'text-orange-600', bg: 'bg-orange-50' },
];

const Step3Interests = ({ data, errors, onChange }) => {
    const handleToggle = (id) => {
        const next = { ...data.interests, [id]: !data.interests[id] };
        onChange({ target: { name: 'interests', value: next, type: 'nested' } });
    };

    return (
        <div className="animate-fadeIn">
            <div className="mb-8">
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">What are you looking for?</h2>
                <p className="mt-2 text-sm text-slate-500 font-medium">Select your interests to personalize your experience on Bookooda.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4">
                {INTERESTS.map((int) => {
                    const isSelected = data.interests[int.id];
                    const Icon = int.icon;
                    return (
                        <button
                            key={int.id}
                            type="button"
                            onClick={() => handleToggle(int.id)}
                            className={`group relative flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-300 text-left 
                            ${isSelected ? 'border-primary-500 bg-white shadow-lg' : 'border-slate-100 bg-slate-50/50 hover:border-slate-200'}`}
                        >
                            <div className={`shrink-0 w-12 h-12 rounded-xl ${int.bg} ${int.color} flex items-center justify-center transition-transform group-hover:scale-110`}>
                                <Icon className="w-6 h-6" />
                            </div>
                            <div className="flex-1">
                                <h3 className={`font-bold text-sm ${isSelected ? 'text-slate-900' : 'text-slate-600'}`}>{int.label}</h3>
                                <p className="text-[10px] font-medium text-slate-400 mt-1 uppercase tracking-wider">Tap to select</p>
                            </div>
                            <div className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${isSelected ? 'bg-primary-500 text-white scale-110' : 'border-2 border-slate-200 opacity-20'}`}>
                                <Check className="w-3.5 h-3.5" strokeWidth={4} />
                            </div>
                        </button>
                    );
                })}
            </div>
            {errors.interests && <p className="mt-2 text-center text-xs text-red-500 font-bold p-2">{errors.interests}</p>}
        </div>
    );
};

export default Step3Interests;
