import React, { useState } from 'react';
import Input from '../../../components/Input';
import FileUpload from '../../../components/FileUpload';
import { Briefcase, Globe2, Search, AlertTriangle, ShieldCheck } from 'lucide-react';

// Comprehensive list categorized by continent
const CONTINENT_DATA = {
    "North America": [
        { name: 'Canada', code: 'ca' }, { name: 'USA', code: 'us' }, { name: 'Mexico', code: 'mx' }, { name: 'Panama', code: 'pa' }, { name: 'Jamaica', code: 'jm' }
    ],
    "Europe": [
        { name: 'France', code: 'fr' }, { name: 'Germany', code: 'de' }, { name: 'Italy', code: 'it' }, { name: 'United Kingdom', code: 'gb' }, { name: 'Turkey', code: 'tr' }, { name: 'Spain', code: 'es' }, { name: 'Netherlands', code: 'nl' }, { name: 'Switzerland', code: 'ch' }, { name: 'Austria', code: 'at' }, { name: 'Belgium', code: 'be' }, { name: 'Denmark', code: 'dk' }, { name: 'Finland', code: 'fi' }, { name: 'Greece', code: 'gr' }, { name: 'Norway', code: 'no' }, { name: 'Poland', code: 'pl' }, { name: 'Portugal', code: 'pt' }, { name: 'Sweden', code: 'se' }
    ],
    "Asia & Middle East": [
        { name: 'Saudi Arabia', code: 'sa' }, { name: 'UAE', code: 'ae' }, { name: 'Qatar', code: 'qa' }, { name: 'Kuwait', code: 'kw' }, { name: 'Oman', code: 'om' }, { name: 'Bahrain', code: 'bh' }, { name: 'Turkey', code: 'tr' }, { name: 'China', code: 'cn' }, { name: 'Japan', code: 'jp' }, { name: 'Malaysia', code: 'my' }, { name: 'Thailand', code: 'th' }, { name: 'Singapore', code: 'sg' }, { name: 'South Korea', code: 'kr' }, { name: 'Indonesia', code: 'id' }, { name: 'Vietnam', code: 'vn' }, { name: 'Philippines', code: 'ph' }, { name: 'Uzbekistan', code: 'uz' }, { name: 'Azerbaijan', code: 'az' }
    ],
    "Africa": [
        { name: 'Egypt', code: 'eg' }, { name: 'South Africa', code: 'za' }, { name: 'Morocco', code: 'ma' }, { name: 'Kenya', code: 'ke' }, { name: 'Nigeria', code: 'ng' }
    ],
    "Oceania": [
        { name: 'Australia', code: 'au' }, { name: 'New Zealand', code: 'nz' }, { name: 'Fiji', code: 'fj' }
    ]
};

const StepVisaProcess = ({ data, errors, onChange }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const selectedCountries = Array.isArray(data.vpCountries) ? data.vpCountries : [];

    const toggleCountry = (countryName) => {
        const next = selectedCountries.includes(countryName)
            ? selectedCountries.filter(c => c !== countryName)
            : [...selectedCountries, countryName];
        onChange({ target: { name: 'vpCountries', value: next } });
    };

    const toggleContinent = (filteredCountries) => {
        const countryNames = filteredCountries.map(c => c.name);
        const allSelected = countryNames.every(c => selectedCountries.includes(c));
        const next = allSelected 
            ? selectedCountries.filter(c => !countryNames.includes(c)) 
            : [...new Set([...selectedCountries, ...countryNames])];
        onChange({ target: { name: 'vpCountries', value: next } });
    };

    return (
        <div className="w-full animate-fadeIn">
            <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                    <Briefcase className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Visa Process Details</h2>
                    <p className="mt-1 text-sm text-gray-500">Provide details for your end-to-end visa handling service.</p>
                </div>
            </div>

            {/* Warning Message */}
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                    <h4 className="text-sm font-bold text-amber-800">Cautions & Accuracy</h4>
                    <p className="text-xs text-amber-700 leading-relaxed mt-1">
                        Please ensure all processing times and handling details are 100% accurate. Misleading information or forged documents will lead to immediate profile suspension.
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
                        {selectedCountries.length > 0 && (
                            <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full uppercase tracking-wider">
                                {selectedCountries.length} Selected
                            </span>
                        )}
                    </div>
                    
                    <div className="relative mb-5">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search countries..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/5 transition-all"
                        />
                    </div>

                    <div className="space-y-5 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                        {Object.entries(CONTINENT_DATA).map(([continent, countries]) => {
                            const filtered = countries.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
                            if (filtered.length === 0) return null;
                            const allSelected = filtered.every(c => selectedCountries.includes(c.name));
                            return (
                                <div key={continent}>
                                    <div className="flex items-center justify-between mb-2 px-1">
                                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{continent}</h4>
                                        <button type="button" onClick={() => toggleContinent(filtered)} className="text-[10px] font-bold text-blue-600 hover:text-blue-700 uppercase tracking-wider transition-colors">
                                            {allSelected ? 'Clear All' : 'Select All'}
                                        </button>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {filtered.map(country => {
                                            const isSelected = selectedCountries.includes(country.name);
                                            return (
                                                <button key={country.code} type="button" onClick={() => toggleCountry(country.name)}
                                                    className={`flex items-center px-3 py-1.5 text-xs rounded-lg border font-medium transition-all duration-200 
                                                    ${isSelected ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200 scale-[1.02]' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-slate-50'}`}>
                                                    <img src={`https://flagcdn.com/w20/${country.code}.png`} width="16" alt={country.name} className="mr-2 rounded-[2px] shadow-sm" />
                                                    {country.name}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                        {searchTerm && Object.values(CONTINENT_DATA).flat().filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 && (
                            <p className="text-center py-4 text-sm text-slate-400 font-medium italic">No countries match your search.</p>
                        )}
                    </div>
                </div>

                <hr className="border-slate-100" />

                {/* ── Process Details ── */}
                <div className="space-y-5">
                    <Input
                        label="Average Processing Time (Days)"
                        name="vpProcessingTime"
                        type="number"
                        placeholder="e.g. 15"
                        value={data.vpProcessingTime || ''}
                        onChange={onChange}
                        error={errors.vpProcessingTime}
                        required
                    />

                    <div>
                        <div className="flex items-center justify-between mb-1.5 px-1">
                            <label className="text-sm font-semibold text-slate-700">Service Description & Inclusions</label>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Min 50 chars</span>
                        </div>
                        <textarea
                            name="vpDescription"
                            rows="4"
                            placeholder="Describe what's included in your process: document review, appointment collection, embassy drops, etc."
                            value={data.vpDescription || ''}
                            onChange={onChange}
                            className={`w-full px-4 py-3 rounded-xl border text-sm transition-all resize-none outline-none focus:ring-4 focus:ring-blue-500/5 
                                ${errors.vpDescription ? 'border-red-500' : 'border-slate-200 focus:border-blue-500'}`}
                        ></textarea>
                        {errors.vpDescription && <p className="mt-1 text-xs text-red-500 font-medium px-1 animate-pulse">{errors.vpDescription}</p>}
                    </div>
                </div>

                <hr className="border-slate-100" />

                {/* ── Documents ── */}
                <div>
                    <div className="flex items-center gap-2 mb-4 px-1">
                        <ShieldCheck className="w-5 h-5 text-emerald-500" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Verification Proofs</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <FileUpload
                            label="License / Certifications"
                            name="vpCertificates"
                            onChange={onChange}
                            accept=".pdf,.jpg,.jpeg,.png"
                            error={errors.vpCertificates}
                            hint="Upload official license for visa handling"
                            required
                        />
                        <FileUpload
                            label="Success Portfolio (Optional)"
                            name="vpSuccessDocs"
                            onChange={onChange}
                            accept=".pdf,.jpg,.jpeg,.png"
                            error={errors.vpSuccessDocs}
                            hint="Proof of previous successful visas"
                        />
                    </div>
                </div>
            </div>
            
            <div className="mt-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                <p className="text-[11px] text-blue-700 text-center leading-relaxed">
                    Once verified, you will be able to set category-wise prices from your agency dashboard.
                </p>
            </div>
        </div>
    );
};

export default StepVisaProcess;
