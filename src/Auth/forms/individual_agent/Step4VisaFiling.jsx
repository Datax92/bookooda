import React, { useState } from 'react';
import { Globe2, Search, Check } from 'lucide-react';

const COUNTRIES = [
    { name: 'Schengen countries', code: 'eu' },
    { name: 'United Kingdom', code: 'gb' },
    { name: 'USA', code: 'us' },
    { name: 'Canada', code: 'ca' },
    { name: 'Malaysia', code: 'my' },
    { name: 'Thailand', code: 'th' },
    { name: 'Singapore', code: 'sg' },
    { name: 'Saudi Arabia', code: 'sa' }
];

const INITIAL_SUB_SERVICES = [
    { name: 'Form filling', key: 'formFilling', defaultFee: 2000, defaultTime: '1 day' },
    { name: 'Document review', key: 'docReview', defaultFee: 1500, defaultTime: 'Same day' },
    { name: 'Cover letter drafting', key: 'coverLetter', defaultFee: 1000, defaultTime: '1 day' },
    { name: 'Itinerary drafting', key: 'itinerary', defaultFee: 1500, defaultTime: '1 day' },
    { name: 'Flight booking', key: 'flightBooking', defaultFee: 800, defaultTime: 'Same day' },
    { name: 'Hotel booking', key: 'hotelBooking', defaultFee: 800, defaultTime: 'Same day' },
    { name: 'Embassy assistance', key: 'embassyAssistance', defaultFee: 3000, defaultTime: '2 days' }
];

const Step4VisaFiling = ({ data, errors, onChange }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const selectedCountries = Array.isArray(data.vfCountries) ? data.vfCountries : [];
    
    // Sub-services from form data or initialize
    const vfServices = data.vfServices || INITIAL_SUB_SERVICES.map(s => ({
        name: s.name,
        key: s.key,
        fee: s.defaultFee,
        time: s.defaultTime,
        active: true
    }));

    const updateServiceField = (key, field, value) => {
        const next = vfServices.map(s => {
            if (s.key === key) {
                return { ...s, [field]: value };
            }
            return s;
        });
        onChange({ target: { name: 'vfServices', value: next } });
    };

    const toggleCountry = (countryName) => {
        const next = selectedCountries.includes(countryName)
            ? selectedCountries.filter(c => c !== countryName)
            : [...selectedCountries, countryName];
        onChange({ target: { name: 'vfCountries', value: next } });
    };

    const filteredCountries = COUNTRIES.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="w-full animate-fadeIn text-left">
            {/* ── Sub-header ── */}
            <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Visa filing service</h3>
                <p className="mt-1 text-sm text-slate-500 leading-normal">
                    Set up your supported countries and interactive pricing table for sub-services
                </p>
            </div>

            <div className="space-y-6">
                {/* ── Supported Countries (Searchable) ── */}
                <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 mb-1">
                        <Globe2 className="w-5 h-5 text-blue-500" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Supported Countries</h4>
                    </div>

                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search countries..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all"
                        />
                    </div>

                    <div className="flex flex-wrap gap-2 max-h-[150px] overflow-y-auto pr-1 custom-scrollbar">
                        {filteredCountries.map((country) => {
                            const isSelected = selectedCountries.includes(country.name);
                            return (
                                <button
                                    key={country.name}
                                    type="button"
                                    onClick={() => toggleCountry(country.name)}
                                    className={`flex items-center px-3 py-1.5 text-xs rounded-lg border font-medium transition-all duration-200 select-none
                                        ${isSelected
                                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-500/10'
                                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}
                                >
                                    {country.code !== 'eu' && (
                                        <img
                                            src={`https://flagcdn.com/w20/${country.code}.png`}
                                            width="16"
                                            alt={`${country.name} flag`}
                                            className="mr-2 rounded-[2px] shadow-sm bg-slate-100"
                                        />
                                    )}
                                    {country.code === 'eu' && <span className="mr-2">🇪🇺</span>}
                                    {country.name}
                                </button>
                            );
                        })}
                    </div>
                    {errors.vfCountries && <p className="mt-1 text-xs text-red-500">{errors.vfCountries}</p>}
                </div>

                {/* ── Sub-Services Table ── */}
                <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-4 overflow-hidden">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">📊</span>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Filing Sub-Services Pricing</h4>
                    </div>

                    <div className="overflow-x-auto w-full">
                        <table className="w-full text-left text-xs sm:text-sm text-slate-700">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                                    <th className="py-3 px-2">Sub-Service</th>
                                    <th className="py-3 px-2">Fee (PKR)</th>
                                    <th className="py-3 px-2">Prep Time</th>
                                    <th className="py-3 px-2 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/60">
                                {vfServices.map((svc) => (
                                    <tr key={svc.key} className={`transition-all duration-200 ${svc.active ? 'opacity-100' : 'opacity-40'}`}>
                                        <td className="py-4 px-2 font-semibold text-slate-850 min-w-[140px]">{svc.name}</td>
                                        <td className="py-3 px-2">
                                            <input
                                                type="number"
                                                value={svc.fee}
                                                disabled={!svc.active}
                                                onChange={(e) => updateServiceField(svc.key, 'fee', parseInt(e.target.value) || 0)}
                                                className="w-24 px-2.5 py-1.5 bg-white border border-slate-200 text-slate-900 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 font-mono text-right"
                                            />
                                        </td>
                                        <td className="py-3 px-2">
                                            <select
                                                value={svc.time}
                                                disabled={!svc.active}
                                                onChange={(e) => updateServiceField(svc.key, 'time', e.target.value)}
                                                className="w-28 px-2 py-1.5 bg-white border border-slate-200 text-slate-900 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 cursor-pointer text-xs"
                                            >
                                                <option value="Same day">Same day</option>
                                                <option value="1 day">1 day</option>
                                                <option value="2 days">2 days</option>
                                                <option value="3 days">3 days</option>
                                                <option value="5 days">5 days</option>
                                            </select>
                                        </td>
                                        <td className="py-3 px-2 text-right">
                                            <button
                                                type="button"
                                                onClick={() => updateServiceField(svc.key, 'active', !svc.active)}
                                                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none align-middle
                                                    ${svc.active ? 'bg-emerald-500' : 'bg-slate-200'}`}
                                            >
                                                <span
                                                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ease-in-out
                                                        ${svc.active ? 'translate-x-4' : 'translate-x-0'}`}
                                                />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* ── Additional Notes ── */}
                <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-5 space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                            Additional terms & conditions
                        </label>
                        <textarea
                            name="vfNotes"
                            rows="4"
                            placeholder="Any custom terms, document checklists, or requirements..."
                            value={data.vfNotes || ''}
                            onChange={onChange}
                            className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all resize-none"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Step4VisaFiling;