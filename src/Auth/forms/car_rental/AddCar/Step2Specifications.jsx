import React, { useState } from 'react';
import { FiSettings, FiDroplet, FiZap, FiCpu, FiSliders, FiUsers } from 'react-icons/fi';
import { FaGasPump, FaBatteryHalf, FaTachometerAlt } from 'react-icons/fa';

const FUEL_TYPES        = ['Petrol', 'Diesel', 'Hybrid', 'Electric'];
const TRANSMISSION_OPTS = ['Automatic', 'Manual'];

const FUEL_META = {
    Petrol:   { icon: FaGasPump     },
    Diesel:   { icon: FiDroplet     },
    Hybrid:   { icon: FaBatteryHalf },
    Electric: { icon: FiZap         },
};
const TRANS_META = {
    Automatic: { icon: FiCpu     },
    Manual:    { icon: FiSliders },
};

// ─── Field label ──────────────────────────────────────────────────────────────
const FieldLabel = ({ children, required }) => (
    <label className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-widest">
        {children}
        {required && <span className="text-red-500 ml-1">*</span>}
    </label>
);

// ─── Icon Number Input ────────────────────────────────────────────────────────
const InputField = ({ label, value, onChange, placeholder, type = 'text', required, error, min, icon: Icon }) => {
    const [focused, setFocused] = useState(false);
    return (
        <div>
            <FieldLabel required={required}>{label}</FieldLabel>
            <div className="relative">
                {Icon && (
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: focused ? '#3b82f6' : '#94a3b8' }}>
                        <Icon className="w-4 h-4" />
                    </div>
                )}
                <input
                    type={type} value={value} min={min} placeholder={placeholder}
                    onChange={e => onChange(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    className="w-full text-sm font-medium rounded-xl outline-none transition-all duration-200"
                    style={{
                        height: 48,
                        paddingLeft: Icon ? 40 : 14,
                        paddingRight: 14,
                        backgroundColor: error ? '#fef2f2' : focused ? '#ffffff' : '#f8fafc',
                        borderWidth: 1.5,
                        borderStyle: 'solid',
                        borderColor: error ? '#fca5a5' : focused ? '#3b82f6' : '#e2e8f0',
                        boxShadow: focused ? '0 0 0 3px rgba(59,130,246,0.08)' : 'none',
                        color: '#0f172a',
                    }}
                />
            </div>
            {error && <p className="mt-1.5 text-xs text-red-500 font-semibold">{error}</p>}
        </div>
    );
};

// ─── Visual Pill Card ────────────────────────────────────────────────────────
const PillCard = ({ label, icon: Icon, selected, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-2xl border-2 transition-all duration-200 cursor-pointer
            ${selected
                ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200'
                : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50/30'
            }`}
    >
        {Icon && <Icon className={`w-5 h-5 ${selected ? 'text-white' : 'text-slate-400'}`} />}
        <span className={`text-[10px] font-bold leading-tight text-center ${selected ? 'text-white' : 'text-slate-500'}`}>
            {label}
        </span>
    </button>
);

// ─── Toggle switch ────────────────────────────────────────────────────────────
const ToggleSwitch = ({ label, desc, checked, onChange }) => (
    <label className={`flex items-center justify-between gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 select-none
        ${checked ? 'bg-blue-50/40 border-blue-200' : 'bg-white border-slate-200 hover:border-blue-200 hover:bg-blue-50/20'}`}>
        <div>
            <p className={`text-sm font-bold ${checked ? 'text-blue-800' : 'text-slate-700'}`}>{label}</p>
            {desc && <p className="text-xs text-slate-400 mt-0.5 font-medium">{desc}</p>}
        </div>
        <div
            onClick={e => { e.preventDefault(); onChange(!checked); }}
            className={`relative w-12 h-6 rounded-full flex-shrink-0 transition-all duration-300
                ${checked ? 'bg-blue-600 shadow-md shadow-blue-300/40' : 'bg-slate-200'}`}
        >
            <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300
                ${checked ? 'translate-x-6' : 'translate-x-0'}`} />
        </div>
    </label>
);

// ─── Step 2 ───────────────────────────────────────────────────────────────────
const Step2Specifications = ({ data, errors, onChange }) => {
    const s = (field) => (val) => onChange(field, val);

    return (
        <div className="animate-fadeIn">

            {/* Header */}
            <div className="flex items-center gap-3 mb-7">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center border border-slate-200 shadow-sm">
                    <FiSettings className="w-5 h-5 text-slate-600" />
                </div>
                <div>
                    <h2 className="text-xl font-black tracking-tight text-slate-900">Car Specifications</h2>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">Technical details help renters make informed decisions</p>
                </div>
            </div>

            <div className="space-y-6">

                {/* Seating + Mileage */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                        label="Seating Capacity" required type="number"
                        value={data.seatingCapacity} placeholder="e.g. 5" min={1}
                        onChange={s('seatingCapacity')} error={errors.seatingCapacity}
                        icon={FiUsers}
                    />
                    <InputField
                        label="Mileage (km/l)" type="number"
                        value={data.mileage} placeholder="e.g. 15" min={0}
                        onChange={s('mileage')}
                        icon={FaTachometerAlt}
                    />
                </div>

                {/* Fuel Type — visual cards */}
                <div>
                    <FieldLabel>Fuel Type</FieldLabel>
                    <div className="grid grid-cols-4 gap-3">
                        {FUEL_TYPES.map(type => (
                            <PillCard
                                key={type}
                                label={type}
                                icon={FUEL_META[type]?.icon}
                                selected={data.fuelType === type}
                                onClick={() => s('fuelType')(type)}
                            />
                        ))}
                    </div>
                </div>

                {/* Transmission — visual cards */}
                <div>
                    <FieldLabel>Transmission</FieldLabel>
                    <div className="grid grid-cols-2 gap-3">
                        {TRANSMISSION_OPTS.map(type => (
                            <PillCard
                                key={type}
                                label={type}
                                icon={TRANS_META[type]?.icon}
                                selected={data.transmission === type}
                                onClick={() => s('transmission')(type)}
                            />
                        ))}
                    </div>
                </div>

                {/* Air Conditioning toggle */}
                <ToggleSwitch
                    label="Air Conditioning"
                    desc="Vehicle has a working AC unit"
                    checked={data.airConditioning}
                    onChange={s('airConditioning')}
                />
            </div>
        </div>
    );
};

export default Step2Specifications;
