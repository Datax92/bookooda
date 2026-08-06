import React, { useState } from 'react';
import { FiMapPin, FiSearch, FiPlus, FiX, FiGlobe } from 'react-icons/fi';

const PAKISTAN_CITIES = [
    "Bahawalpur", "Faisalabad", "Gilgit", "Gujranwala", "Hyderabad",
    "Islamabad", "Karachi", "Lahore", "Larkana", "Multan",
    "Peshawar", "Quetta", "Rawalpindi", "Sargodha", "Sheikhupura",
    "Sialkot", "Sukkur"
];

const Step6OperatingLocations = ({ selectedCities, onChange, error }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [focused, setFocused] = useState(false);
    const safe = selectedCities || [];

    const toggleCity = (city) => {
        const newValue = safe.includes(city)
            ? safe.filter(item => item !== city)
            : [...safe, city];
        onChange({ target: { name: 'operatingCities', value: newValue } });
    };

    const filteredCities = PAKISTAN_CITIES.filter(city =>
        city.toLowerCase().includes(searchTerm.toLowerCase()) && !safe.includes(city)
    );

    return (
        <div className="animate-fadeIn">

            {/* Header */}
            <div className="flex items-center gap-3 mb-7">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center border border-indigo-100 shadow-sm">
                    <FiGlobe className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                    <h2 className="text-xl font-black tracking-tight text-slate-900">Operating Locations</h2>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">Select cities where you offer your rental services</p>
                </div>
                {safe.length > 0 && (
                    <div className="ml-auto px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full shrink-0">
                        <span className="text-xs font-bold text-indigo-600">{safe.length} {safe.length === 1 ? 'city' : 'cities'}</span>
                    </div>
                )}
            </div>

            <div className="space-y-5">

                {/* Search field */}
                <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-widest">Add City</label>
                    <div className="relative">
                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            style={{ color: focused ? '#6366f1' : '#94a3b8' }}>
                            <FiSearch className="w-4 h-4" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search for a city..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onFocus={() => setFocused(true)}
                            onBlur={() => setTimeout(() => setFocused(false), 150)}
                            className="w-full text-sm font-medium rounded-xl outline-none transition-all duration-200"
                            style={{
                                height: 48,
                                paddingLeft: 40,
                                paddingRight: 14,
                                backgroundColor: focused ? '#ffffff' : '#f8fafc',
                                borderWidth: 1.5,
                                borderStyle: 'solid',
                                borderColor: focused ? '#6366f1' : '#e2e8f0',
                                boxShadow: focused ? '0 0 0 3px rgba(99,102,241,0.08)' : 'none',
                                color: '#0f172a',
                            }}
                        />

                        {/* Dropdown */}
                        {searchTerm && (
                            <div className="absolute top-full left-0 w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 max-h-52 overflow-y-auto p-1.5 animate-fadeIn">
                                {filteredCities.length > 0 ? (
                                    filteredCities.map(city => (
                                        <button
                                            key={city}
                                            type="button"
                                            onClick={() => { toggleCity(city); setSearchTerm(''); }}
                                            className="w-full text-left px-4 py-2.5 rounded-xl hover:bg-indigo-50 text-slate-700 text-sm font-semibold transition-colors flex items-center justify-between group"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <FiMapPin className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                                                {city}
                                            </div>
                                            <FiPlus className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                                        </button>
                                    ))
                                ) : (
                                    <div className="py-4 text-center">
                                        <p className="text-sm text-slate-400 font-medium">No cities found</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Selected cities */}
                <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-widest">
                        Selected Cities <span className="text-indigo-500 normal-case">({safe.length})</span>
                    </label>
                    {safe.length > 0 ? (
                        <div className="flex flex-wrap gap-2 p-4 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl min-h-[80px]">
                            {safe.map(city => (
                                <span
                                    key={city}
                                    className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white border border-slate-200 text-slate-800 rounded-full text-xs font-bold shadow-sm hover:border-indigo-300 hover:bg-indigo-50/40 transition-all animate-fadeIn group"
                                >
                                    <FiMapPin className="w-3 h-3 text-indigo-500 shrink-0" />
                                    {city}
                                    <button
                                        type="button"
                                        onClick={() => toggleCity(city)}
                                        className="ml-0.5 text-slate-400 hover:text-red-500 transition-colors group-hover:text-slate-500"
                                    >
                                        <FiX className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center p-8 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl">
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-300 mb-2.5 border border-slate-100 shadow-sm">
                                <FiMapPin className="w-6 h-6" />
                            </div>
                            <p className="text-sm text-slate-400 font-semibold">No locations added yet</p>
                            <p className="text-xs text-slate-400 mt-0.5">Search above to add cities</p>
                        </div>
                    )}
                </div>

                {error && (
                    <p className="text-sm text-red-500 font-bold text-center">{error}</p>
                )}
            </div>
        </div>
    );
};

export default Step6OperatingLocations;
