import React, { useState } from 'react';
import Input from '../../../components/Input';
import FileUpload from '../../../components/FileUpload';
import { FileText, Globe2, Search, Check, AlertCircle, Info, ShieldCheck } from 'lucide-react';

const CONTINENT_DATA = {
    "North America": [
        { name: 'Canada', code: 'ca' }, { name: 'USA', code: 'us' }
    ],
    "Europe": [
        { name: 'France', code: 'fr' }, { name: 'Germany', code: 'de' }, { name: 'Italy', code: 'it' }, { name: 'United Kingdom', code: 'gb' }, { name: 'Turkey', code: 'tr' }, { name: 'Schengen Area (Multiple)', code: 'eu' }, { name: 'Poland', code: 'pl' }, { name: 'Spain', code: 'es' }, { name: 'Sweden', code: 'se' }, { name: 'Switzerland', code: 'ch' }
    ],
    "Asia & Middle East": [
        { name: 'Saudi Arabia', code: 'sa' }, { name: 'UAE', code: 'ae' }, { name: 'Qatar', code: 'qa' }, { name: 'China', code: 'cn' }, { name: 'Japan', code: 'jp' }, { name: 'Malaysia', code: 'my' }, { name: 'Thailand', code: 'th' }, { name: 'Singapore', code: 'sg' }, { name: 'Russia', code: 'ru' }, { name: 'South Korea', code: 'kr' }, { name: 'Vietnam', code: 'vn' }, { name: 'Uzbekistan', code: 'uz' }, { name: 'Kyrgyzstan', code: 'kg' }
    ],
    "Africa": [
        { name: 'Egypt', code: 'eg' }, { name: 'South Africa', code: 'za' }, { name: 'Morocco', code: 'ma' }, { name: 'Kenya', code: 'ke' }
    ],
    "Oceania": [
        { name: 'Australia', code: 'au' }, { name: 'New Zealand', code: 'nz' }
    ]
};

const FILING_SERVICES_OFFERED = [
    { label: 'Online Form Filling', hint: 'Complete digital application forms' },
    { label: 'Document Review & Verification', hint: 'Checking docs for correctness' },
    { label: 'Cover Letter / Itinerary Drafting', hint: 'Writing custom itineraries' },
    { label: 'Flight & Hotel Dummy Booking', hint: 'Generating reservation proofs' },
    { label: 'Travel Insurance Booking', hint: 'Processing mandatory insurance' },
];

const StepVisaFiling = ({ data, errors, onChange }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const selectedCountries = Array.isArray(data.vfCountries) ? data.vfCountries : [];
    const specificServices = Array.isArray(data.vfSpecificServices) ? data.vfSpecificServices : [];

    const toggleCountry = (countryName) => {
        const next = selectedCountries.includes(countryName)
            ? selectedCountries.filter(c => c !== countryName)
            : [...selectedCountries, countryName];
        onChange({ target: { name: 'vfCountries', value: next } });
    };

    const toggleService = (service) => {
        const next = specificServices.includes(service)
            ? specificServices.filter(s => s !== service)
            : [...specificServices, service];
        onChange({ target: { name: 'vfSpecificServices', value: next } });
    };

    return (
        <div className="w-full animate-fadeIn">
            {/* ── Header ── */}
            <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
                    <FileText className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Visa Filing Services</h2>
                    <p className="mt-1 text-sm text-gray-500">Provide details for document preparation, filing, and booking services.</p>
                </div>
            </div>

            {/* Warning Message */}
            <div className="mb-6 px-5 py-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl flex items-start gap-4">
                <AlertCircle className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                    <h4 className="text-sm font-bold text-indigo-900">Important: Filing Accuracy</h4>
                    <p className="text-xs text-indigo-800 leading-relaxed mt-1">
                        Ensure all preparation times and filing methods are feasible. Inaccurate prep times can lead to customer complaints and penalties on your rating.
                    </p>
                </div>
            </div>

            <div className="space-y-6 bg-white p-6 rounded-2xl border border-slate-200">
                {/* ── Supported Countries ── */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Globe2 className="w-5 h-5 text-slate-400" />
                            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Supported Countries</h3>
                        </div>
                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{selectedCountries.length} Selected</span>
                    </div>

                    <div className="relative mb-5">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Enter country name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/5 transition-all"
                        />
                    </div>

                    <div className="flex flex-wrap gap-2 max-h-[180px] overflow-y-auto pr-2 custom-scrollbar">
                        {Object.values(CONTINENT_DATA).flat().filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase())).map(c => {
                             const isSelected = selectedCountries.includes(c.name);
                             return (
                                <button key={c.code} type="button" onClick={() => toggleCountry(c.name)}
                                    className={`flex items-center px-3 py-1.5 text-xs rounded-lg border font-medium transition-all duration-200 
                                    ${isSelected ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100' : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'}`}>
                                    <img src={`https://flagcdn.com/w20/${c.code}.png`} width="16" alt={c.name} className="mr-2 rounded-[2px]" />
                                    {c.name}
                                </button>
                             );
                        })}
                    </div>
                    {errors.vfCountries && <p className="mt-2 text-xs text-red-500 font-bold animate-pulse px-1">Please select at least one country.</p>}
                </div>

                <hr className="border-slate-100" />

                {/* ── Services Offered ── */}
                <div>
                   <div className="flex items-center justify-between mb-4 px-1">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Services Offered</h3>
                        <span className="text-[10px] font-bold text-slate-400">Min 1 Required</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {FILING_SERVICES_OFFERED.map(opt => {
                            const isOn = specificServices.includes(opt.label);
                            return (
                                <button key={opt.label} type="button" onClick={() => toggleService(opt.label)}
                                    className={`flex items-start gap-2.5 px-4 py-3 rounded-xl border-2 font-medium transition-all text-left 
                                    ${isOn ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200 hover:bg-slate-50'}`}>
                                    <span className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 border ${isOn ? 'bg-indigo-500 border-indigo-500 shadow-sm shadow-indigo-200' : 'border-slate-300 bg-white'}`}>
                                        {isOn && <Check size={11} className="text-white" strokeWidth={4} />}
                                    </span>
                                    <div>
                                        <p className="text-[13px] leading-tight font-bold">{opt.label}</p>
                                        <p className="text-[10px] font-medium leading-tight text-slate-400 mt-0.5">{opt.hint}</p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                    {errors.vfSpecificServices && <p className="mt-2 text-xs text-red-500 font-bold px-1">Please select at least one service.</p>}
                </div>

                <hr className="border-slate-100" />

                {/* ── Details ── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Input
                        label="File Prep Time (Working Days)"
                        name="vfPrepTime"
                        type="number"
                        placeholder="e.g. 3"
                        value={data.vfPrepTime || ''}
                        onChange={onChange}
                        error={errors.vfPrepTime}
                        required
                    />
                    <Input
                        label="Filing Method/Channel"
                        name="vfMethod"
                        placeholder="e.g. Online, DropBox, Courier"
                        value={data.vfMethod || ''}
                        onChange={onChange}
                        error={errors.vfMethod}
                        required
                    />
                </div>

                <hr className="border-slate-100" />

                {/* ── Portfolio ── */}
                <div>
                    <div className="flex items-center gap-2 mb-4 px-1">
                        <ShieldCheck className="w-5 h-5 text-emerald-500" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Portfolio & Samples</h3>
                    </div>
                    <FileUpload
                        label="Sample Filing / Travel Itinerary"
                        name="vfSampleDocs"
                        onChange={onChange}
                        accept=".pdf,.jpg,.jpeg,.png"
                        error={errors.vfSampleDocs}
                        hint="Optional: Example of custom work done previously"
                    />
                </div>
            </div>
            
            <div className="mt-4 p-4 border border-dashed border-slate-300 rounded-xl bg-slate-50/50">
                <div className="flex gap-3">
                    <Info className="w-5 h-5 text-slate-400 shrink-0" />
                    <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                        You can add <span className="font-bold underline">Custom Countries</span> and specific pricing for each service in your agency dashboard once verified by our team.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default StepVisaFiling;
