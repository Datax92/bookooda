import React, { useState } from 'react';
import Input from '../../../components/Input';
import { MapPin, Languages, Users, Car, Check } from 'lucide-react';

const POPULAR_REGIONS = [
    'Gilgit-Baltistan', 'KPK', 'Azad Kashmir', 'Lahore', 'Islamabad', 'Sindh', 'Balochistan'
];

const COMMON_LANGUAGES = [
    'English', 'Urdu', 'Punjabi', 'Pashto', 'Shina', 'Balti', 'Saraiki', 'Sindhi', 'Hindko', 'Kohistani'
];

const StepTravelGuide = ({ data, errors, onChange }) => {
    const [customRegion, setCustomRegion] = useState('');
    const [showCustomInput, setShowCustomInput] = useState(false);

    const toggleRegion = (region) => {
        const current = data.tgRegion || [];
        const next = current.includes(region)
            ? current.filter(r => r !== region)
            : [...current, region];
        onChange({ target: { name: 'tgRegion', value: next } });
    };

    const handleCustomRegionAdd = () => {
        if (customRegion.trim()) {
            const current = data.tgRegion || [];
            if (!current.includes(customRegion.trim())) {
                onChange({ target: { name: 'tgRegion', value: [...current, customRegion.trim()] } });
            }
            setCustomRegion('');
            setShowCustomInput(false);
        }
    };

    const toggleLanguage = (lang) => {
        const current = data.tgLanguages || [];
        const next = current.includes(lang)
            ? current.filter(l => l !== lang)
            : [...current, lang];
        onChange({ target: { name: 'tgLanguages', value: next } });
    };

    return (
        <div className="w-full animate-fadeIn">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Travel Guide Verification</h2>
                    <p className="mt-1 text-sm text-gray-500">Provide details for your local destination expertise.</p>
                </div>
            </div>

            <div className="space-y-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">

                {/* ── Regions of Expertise ── */}
                <div>
                    <div className="flex items-center gap-2 mb-4 text-slate-400">
                        <MapPin className="w-5 h-5" />
                        <h3 className="text-sm font-bold uppercase tracking-wider">City/Region of Expertise</h3>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                        {POPULAR_REGIONS.map(region => {
                            const isSelected = (data.tgRegion || []).includes(region);
                            return (
                                <button
                                    key={region}
                                    type="button"
                                    onClick={() => toggleRegion(region)}
                                    className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${isSelected
                                        ? 'bg-orange-50 border-orange-400 text-orange-700'
                                        : 'bg-white border-slate-200 text-slate-600 hover:border-orange-300'
                                        }`}
                                >
                                    {region}
                                </button>
                            );
                        })}
                        <button
                            type="button"
                            onClick={() => setShowCustomInput(!showCustomInput)}
                            className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${showCustomInput ? 'bg-slate-900 border-slate-900 text-white' : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            + Custom
                        </button>
                    </div>

                    {showCustomInput && (
                        <div className="flex gap-2 max-w-sm animate-slideDown mb-4">
                            <input
                                type="text"
                                value={customRegion}
                                onChange={(e) => setCustomRegion(e.target.value)}
                                placeholder="Enter custom region..."
                                className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                            />
                            <button
                                type="button"
                                onClick={handleCustomRegionAdd}
                                className="px-4 py-2 bg-orange-600 text-white text-sm font-bold rounded-xl hover:bg-orange-700"
                            >
                                Add
                            </button>
                        </div>
                    )}
                    {errors.tgRegion && <p className="text-xs text-red-500 mt-1">{errors.tgRegion}</p>}
                </div>

                <hr className="border-slate-100" />

                {/* ── Languages ── */}
                <div>
                    <div className="flex items-center gap-2 mb-4 text-slate-400">
                        <Languages className="w-5 h-5" />
                        <h3 className="text-sm font-bold uppercase tracking-wider">Languages Spoken</h3>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {COMMON_LANGUAGES.map(lang => {
                            const isChecked = (data.tgLanguages || []).includes(lang);
                            return (
                                <button
                                    key={lang}
                                    type="button"
                                    onClick={() => toggleLanguage(lang)}
                                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left group ${isChecked
                                        ? 'bg-orange-50 border-orange-400 text-orange-700'
                                        : 'bg-slate-50/10 border-slate-200 text-slate-600 hover:bg-white hover:border-orange-300 shadow-sm'
                                        }`}
                                >
                                    <div className={`shrink-0 w-5 h-5 rounded flex items-center justify-center transition-all ${isChecked ? 'bg-orange-600' : 'bg-white border-2 border-slate-200 group-hover:border-orange-400'
                                        }`}>
                                        {isChecked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={4} />}
                                    </div>
                                    <span className={`text-sm font-bold ${isChecked ? 'text-orange-900' : 'text-slate-800'}`}>{lang}</span>
                                </button>
                            );
                        })}
                    </div>
                    {errors.tgLanguages && <p className="text-xs text-red-500 mt-1">{errors.tgLanguages}</p>}
                </div>

                <hr className="border-slate-100" />

                {/* ── Group Types & Vehicle ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <div className="flex items-center gap-2 mb-4 text-slate-400">
                            <Users className="w-5 h-5" />
                            <h3 className="text-sm font-bold uppercase tracking-wider">Group Types Supported</h3>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {['Solo', 'Couples', 'Families', 'Corporate'].map(type => {
                                const isChecked = (data.tgGroups || []).includes(type);
                                return (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => {
                                            const current = data.tgGroups || [];
                                            const next = isChecked ? current.filter(t => t !== type) : [...current, type];
                                            onChange({ target: { name: 'tgGroups', value: next } });
                                        }}
                                        className={`px-4 py-2 text-sm rounded-xl border transition-all ${isChecked
                                            ? 'bg-orange-50 border-orange-400 text-orange-700 font-medium'
                                            : 'bg-white border-slate-200 text-slate-600 hover:border-orange-300'
                                            }`}
                                    >
                                        {type}
                                    </button>
                                );
                            })}
                        </div>
                        {errors.tgGroups && <p className="text-xs text-red-500 mt-1">{errors.tgGroups}</p>}
                    </div>

                    <div>
                        <div className="flex items-center gap-2 mb-4 text-slate-400">
                            <Car className="w-5 h-5" />
                            <h3 className="text-sm font-bold uppercase tracking-wider">Vehicle Provision</h3>
                        </div>
                        <div className="flex gap-4">
                            {['Yes', 'No'].map(opt => (
                                <label key={opt} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="tgVehicle"
                                        value={opt === 'Yes'}
                                        checked={data.tgVehicle === (opt === 'Yes')}
                                        onChange={(e) => onChange({ target: { name: 'tgVehicle', value: e.target.value === 'true' } })}
                                        className="text-orange-600 focus:ring-orange-500"
                                    />
                                    {opt}
                                </label>
                            ))}
                        </div>
                        {errors.tgVehicle && <p className="text-xs text-red-500 mt-1">{errors.tgVehicle}</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StepTravelGuide;
