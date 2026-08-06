import React, { useState } from 'react';
import { Globe2, Search, Building2 } from 'lucide-react';

const CONTINENT_DATA = {
    "Europe & Americas": [
        { name: 'Canada', code: 'ca' }, { name: 'USA', code: 'us' }, { name: 'United Kingdom', code: 'gb' },
        { name: 'Germany', code: 'de' }, { name: 'France', code: 'fr' }, { name: 'Italy', code: 'it' },
        { name: 'Spain', code: 'es' }, { name: 'Turkey', code: 'tr' }
    ],
    "Asia & Middle East": [
        { name: 'Saudi Arabia', code: 'sa' }, { name: 'UAE', code: 'ae' }, { name: 'Malaysia', code: 'my' },
        { name: 'Thailand', code: 'th' }, { name: 'Singapore', code: 'sg' }, { name: 'China', code: 'cn' }
    ]
};

const Step3VisaProcess = ({ data, errors, onChange }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const selectedCountries = Array.isArray(data.vpCountries) ? data.vpCountries : [];

    const toggleCountry = (countryName) => {
        const next = selectedCountries.includes(countryName)
            ? selectedCountries.filter(c => c !== countryName)
            : [...selectedCountries, countryName];
        onChange({ target: { name: 'vpCountries', value: next } });
    };

    const handleToggleUrgent = () => {
        onChange({ target: { name: 'vpUrgent', value: !data.vpUrgent } });
    };

    return (
        <div className="w-full animate-fadeIn text-left">
            {/* ── Sub-header ── */}
            <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Visa processing service</h3>
                <p className="mt-1 text-sm text-slate-500 leading-normal">
                    Select countries you process, fees, and requirements
                </p>
            </div>

            <div className="space-y-6">
                {/* ── Supported Countries (Searchable) ── */}
                <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-5 space-y-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                        <Globe2 className="w-5 h-5 text-blue-600" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Supported Countries</h4>
                    </div>

                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search countries..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all placeholder-slate-400"
                        />
                    </div>

                    <div className="space-y-4 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                        {Object.entries(CONTINENT_DATA).map(([continent, countries]) => {
                            const filtered = countries.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
                            if (filtered.length === 0) return null;

                            return (
                                <div key={continent} className="space-y-2">
                                    <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{continent}</h5>
                                    <div className="flex flex-wrap gap-2">
                                        {filtered.map((country) => {
                                            const isSelected = selectedCountries.includes(country.name);
                                            return (
                                                <button
                                                    key={country.code}
                                                    type="button"
                                                    onClick={() => toggleCountry(country.name)}
                                                    className={`flex items-center px-3 py-1.5 text-xs rounded-lg border font-medium transition-all duration-200 select-none
                                                        ${isSelected
                                                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-500/10'
                                                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}
                                                >
                                                    <img
                                                        src={`https://flagcdn.com/w20/${country.code}.png`}
                                                        width="16"
                                                        alt={`${country.name} flag`}
                                                        className="mr-2 rounded-[2px] shadow-sm bg-slate-100"
                                                    />
                                                    {country.name}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    {errors.vpCountries && <p className="mt-1 text-xs text-red-500">{errors.vpCountries}</p>}
                </div>

                {/* ── Authority and Reg Details ── */}
                <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-5 space-y-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                        <Building2 className="w-5 h-5 text-blue-600" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Credentials & Authority</h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* DTS License Number */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                                DTS License Number <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="vpLicenseNumber"
                                placeholder="e.g. DTS-L-5120"
                                value={data.vpLicenseNumber || ''}
                                onChange={onChange}
                                className={`w-full px-4 py-3 bg-white border ${errors.vpLicenseNumber ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-blue-500/80 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all placeholder-slate-400`}
                            />
                            {errors.vpLicenseNumber && <p className="mt-1 text-xs text-red-500">{errors.vpLicenseNumber}</p>}
                        </div>

                        {/* Authority Agency */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                                Licensing Authority <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="vpLicensingAuthority"
                                placeholder="e.g. Department of Tourist Services"
                                value={data.vpLicensingAuthority || ''}
                                onChange={onChange}
                                className={`w-full px-4 py-3 bg-white border ${errors.vpLicensingAuthority ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-blue-500/80 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all placeholder-slate-400`}
                            />
                            {errors.vpLicensingAuthority && <p className="mt-1 text-xs text-red-500">{errors.vpLicensingAuthority}</p>}
                        </div>
                    </div>
                </div>

                {/* ── Pricing and Processing Details ── */}
                <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-5 space-y-5 shadow-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* Fee per processing */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                                Standard Processing Fee (PKR) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="vpServiceFee"
                                placeholder="e.g. 15000"
                                value={data.vpServiceFee || ''}
                                onChange={onChange}
                                className={`w-full px-4 py-3 bg-white border ${errors.vpServiceFee ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-blue-500/80 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all placeholder-slate-400`}
                            />
                            {errors.vpServiceFee && <p className="mt-1 text-xs text-red-500">{errors.vpServiceFee}</p>}
                        </div>

                        {/* Processing Time */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                                Processing Time <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="vpProcessingTime"
                                value={data.vpProcessingTime || ''}
                                onChange={onChange}
                                className={`w-full px-4 py-3 bg-white border ${errors.vpProcessingTime ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-blue-500/80 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all cursor-pointer`}
                            >
                                <option value="" className="text-slate-400">Select Processing Time</option>
                                <option value="3-5 days">3-5 business days</option>
                                <option value="5-7 days">5-7 business days</option>
                                <option value="10-15 days">10-15 business days</option>
                                <option value="15-20 days">15-20 business days</option>
                            </select>
                            {errors.vpProcessingTime && <p className="mt-1 text-xs text-red-500">{errors.vpProcessingTime}</p>}
                        </div>
                    </div>

                    {/* Urgent Toggle */}
                    <div className="flex items-center justify-between py-3 border-t border-slate-200/60">
                        <div>
                            <h4 className="text-sm font-semibold text-slate-900">Urgent Visa Processing available</h4>
                            <p className="text-[11px] text-slate-500 mt-0.5">Expedited submission to embassy/portal</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleToggleUrgent}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none
                                ${data.vpUrgent ? 'bg-emerald-500' : 'bg-slate-300'}`}
                        >
                            <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                                    ${data.vpUrgent ? 'translate-x-5' : 'translate-x-0'}`}
                            />
                        </button>
                    </div>

                    {/* Additional Notes Textarea */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                            Additional notes
                        </label>
                        <textarea
                            name="vpNotes"
                            rows="4"
                            placeholder="Embassy requirement notes, drop-box centers, etc..."
                            value={data.vpNotes || ''}
                            onChange={onChange}
                            className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-blue-500/80 focus:ring-blue-500/20 focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all resize-none placeholder-slate-400"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Step3VisaProcess;