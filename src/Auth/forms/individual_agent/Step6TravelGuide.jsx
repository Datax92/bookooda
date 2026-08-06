import React from 'react';
import { MapPin, Globe } from 'lucide-react';

const Step6TravelGuide = ({ data, errors, onChange }) => {
    const handleToggleVehicle = (value) => {
        onChange({ target: { name: 'tgVehicle', value } });
    };

    return (
        <div className="w-full animate-fadeIn text-left">
            {/* ── Sub-header ── */}
            <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Travel guide service</h3>
                <p className="mt-1 text-sm text-slate-500 leading-normal">
                    Provide details for your local destination and guide services
                </p>
            </div>

            <div className="space-y-6">
                <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
                    
                    {/* Destination Region */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                            City / Region of Expertise <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="tgRegion"
                            placeholder="e.g. Islamabad, Northern Areas, Hunza"
                            value={data.tgRegion || ''}
                            onChange={onChange}
                            className={`w-full px-4 py-3 bg-white border ${errors.tgRegion ? 'border-red-500 focus:ring-red-500/30' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all`}
                        />
                        {errors.tgRegion && <p className="mt-1 text-xs text-red-500">{errors.tgRegion}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* Daily Rate */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                                Daily Guide Rate (PKR) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="tgRate"
                                placeholder="e.g. 5000"
                                value={data.tgRate || ''}
                                onChange={onChange}
                                className={`w-full px-4 py-3 bg-white border ${errors.tgRate ? 'border-red-500 focus:ring-red-500/30' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all`}
                            />
                            {errors.tgRate && <p className="mt-1 text-xs text-red-500">{errors.tgRate}</p>}
                        </div>

                        {/* Languages Spoken */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                                Languages spoken <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="tgLanguages"
                                placeholder="e.g. English, Urdu, Pashto"
                                value={data.tgLanguages || ''}
                                onChange={onChange}
                                className={`w-full px-4 py-3 bg-white border ${errors.tgLanguages ? 'border-red-500 focus:ring-red-500/30' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all`}
                            />
                            {errors.tgLanguages && <p className="mt-1 text-xs text-red-500">{errors.tgLanguages}</p>}
                        </div>
                    </div>

                    {/* Vehicle Toggle */}
                    <div className="flex items-center justify-between py-3 border-t border-slate-200">
                        <div>
                            <h4 className="text-sm font-semibold text-slate-900">Do you provide a vehicle?</h4>
                            <p className="text-[11px] text-slate-500 mt-0.5">Transportation included in daily guide fee</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => handleToggleVehicle(!data.tgVehicle)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none
                                ${data.tgVehicle ? 'bg-emerald-500' : 'bg-slate-200'}`}
                        >
                            <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                                    ${data.tgVehicle ? 'translate-x-5' : 'translate-x-0'}`}
                            />
                        </button>
                    </div>

                    {/* Group Types Supported */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">
                            Group Types Supported <span className="text-red-500">*</span>
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {['Solo', 'Couples', 'Families', 'Corporate'].map(type => {
                                const currentGroups = Array.isArray(data.tgGroups) ? data.tgGroups : [];
                                const isChecked = currentGroups.includes(type);
                                return (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => {
                                            const next = isChecked
                                                ? currentGroups.filter(t => t !== type)
                                                : [...currentGroups, type];
                                            onChange({ target: { name: 'tgGroups', value: next } });
                                        }}
                                        className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all select-none
                                            ${isChecked
                                                ? 'bg-blue-50/40 border-blue-500 text-blue-600 font-semibold'
                                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-350 hover:text-slate-900'
                                            }`}
                                    >
                                        {type}
                                    </button>
                                );
                            })}
                        </div>
                        {errors.tgGroups && <p className="mt-1 text-xs text-red-500">{errors.tgGroups}</p>}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Step6TravelGuide;
