import React, { useState } from 'react';
import { FaCar, FaGasPump, FaBatteryHalf, FaCarSide, FaTruck, FaBus, FaStar } from 'react-icons/fa';
import { FiAlertCircle, FiZap, FiDroplet, FiCpu, FiSliders, FiHash, FiCalendar, FiUsers, FiAnchor } from 'react-icons/fi';
import { MdOutlineColorLens } from 'react-icons/md';

const CAR_CATEGORIES = [
    { id: 'Economy',        label: 'Economy',       icon: FaCar },
    { id: 'Sedan',          label: 'Sedan',         icon: FaCarSide },
    { id: 'SUV',            label: 'SUV',           icon: FaTruck },
    { id: 'Luxury',         label: 'Luxury',        icon: FaStar },
    { id: 'Van',            label: 'Van',           icon: FaBus },
    { id: 'Hatchback',      label: 'Hatchback',     icon: FaCar },
    { id: '4x4 / Off-road', label: '4x4 / Off-road',icon: FiAnchor },
];

const TRANSMISSION_TYPES = [
    { id: 'Manual',    label: 'Manual',    icon: <FiSliders className="w-4 h-4" /> },
    { id: 'Automatic', label: 'Automatic', icon: <FiCpu className="w-4 h-4" /> },
];

const FUEL_TYPES = [
    { id: 'Petrol',   label: 'Petrol',   icon: <FaGasPump className="w-4 h-4" /> },
    { id: 'Diesel',   label: 'Diesel',   icon: <FiDroplet className="w-4 h-4" /> },
    { id: 'Hybrid',   label: 'Hybrid',   icon: <FaBatteryHalf className="w-4 h-4" /> },
    { id: 'Electric', label: 'Electric', icon: <FiZap className="w-4 h-4" /> },
];

// ─── Field Label ────────────────────────────────────────────────────────────
const FieldLabel = ({ children, required }) => (
    <label className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-widest">
        {children}
        {required && <span className="text-red-500 ml-1">*</span>}
    </label>
);

// ─── Icon Input ────────────────────────────────────────────────────────────
const IconInput = ({ label, name, value, onChange, placeholder, type = 'text', required, error, icon: Icon }) => {
    const [focused, setFocused] = useState(false);
    return (
        <div>
            <FieldLabel required={required}>{label}</FieldLabel>
            <div className="relative">
                {Icon && (
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: focused ? '#3b82f6' : error ? '#f87171' : '#94a3b8' }}>
                        <Icon className="w-4 h-4" />
                    </div>
                )}
                <input
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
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
            {error && (
                <p className="mt-1.5 text-xs text-red-500 font-semibold flex items-center gap-1">
                    <FiAlertCircle className="w-3 h-3 shrink-0" />
                    {error}
                </p>
            )}
        </div>
    );
};

// ─── Pill toggle ───────────────────────────────────────────────────────────
const PillToggle = ({ option, selected, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-bold border-2 transition-all duration-200
            ${selected
                ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200'
                : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50/40'
            }`}
    >
        <span className={selected ? 'text-white' : 'text-slate-400'}>{option.icon}</span>
        {option.label}
    </button>
);

// ─── Step 2: Car Information ────────────────────────────────────────────────
const Step2CarInfo = ({ car, errors, onChange }) => {
    return (
        <div className="animate-fadeIn">

            {/* Header */}
            <div className="flex items-center gap-3 mb-7">
                <div className="w-10 h-10 rounded-2xl bg-violet-50 flex items-center justify-center border border-violet-100 shadow-sm">
                    <FaCar className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                    <h2 className="text-xl font-black tracking-tight text-slate-900">Car Information</h2>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">Provide accurate details to help customers find your vehicle</p>
                </div>
            </div>

            <div className="space-y-6">

                {/* Car Category — visual card grid */}
                <div>
                    <FieldLabel required>Car Category</FieldLabel>
                    <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                        {CAR_CATEGORIES.map(cat => {
                            const sel = car.category === cat.id;
                            const Icon = cat.icon;
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => onChange({ target: { name: 'category', value: cat.id } })}
                                    className={`flex flex-col items-center gap-1.5 py-3 px-1 rounded-2xl border-2 transition-all duration-200 cursor-pointer
                                        ${sel
                                            ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200'
                                            : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50/30'
                                        }`}
                                >
                                    <Icon className={`w-5 h-5 ${sel ? 'text-white' : 'text-slate-400'}`} />
                                    <span className={`text-[10px] font-bold leading-tight text-center ${sel ? 'text-white' : 'text-slate-500'}`}>
                                        {cat.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    {errors.category && (
                        <p className="mt-1.5 text-xs text-red-500 font-semibold flex items-center gap-1">
                            <FiAlertCircle className="w-3 h-3" /> {errors.category}
                        </p>
                    )}
                </div>

                {/* Brand + Model */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <IconInput
                        label="Car Brand" name="brand" required
                        value={car.brand} onChange={onChange}
                        error={errors.brand} placeholder="e.g. Toyota"
                        icon={FaCar}
                    />
                    <IconInput
                        label="Car Model" name="model" required
                        value={car.model} onChange={onChange}
                        error={errors.model} placeholder="e.g. Corolla"
                        icon={FaCar}
                    />
                </div>

                {/* Year + Color */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <IconInput
                        label="Year of Make" name="year" type="number"
                        value={car.year} onChange={onChange}
                        error={errors.year} placeholder="e.g. 2022"
                        icon={FiCalendar} required
                    />
                    <IconInput
                        label="Color" name="color"
                        value={car.color} onChange={onChange}
                        error={errors.color} placeholder="e.g. Silver"
                        icon={MdOutlineColorLens}
                    />
                </div>

                {/* Seats + Registration */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <IconInput
                        label="Number of Seats" name="seats" type="number"
                        value={car.seats} onChange={onChange}
                        error={errors.seats} placeholder="e.g. 5"
                        icon={FiUsers}
                    />
                    <IconInput
                        label="Registration Number" name="registrationNumber"
                        value={car.registrationNumber} onChange={onChange}
                        error={errors.registrationNumber} placeholder="e.g. LE-1234"
                        icon={FiHash}
                    />
                </div>

                {/* Transmission */}
                <div>
                    <FieldLabel>Transmission Type</FieldLabel>
                    <div className="grid grid-cols-2 gap-3">
                        {TRANSMISSION_TYPES.map(t => (
                            <PillToggle
                                key={t.id}
                                option={t}
                                selected={car.transmission === t.id}
                                onClick={() => onChange({ target: { name: 'transmission', value: t.id } })}
                            />
                        ))}
                    </div>
                    {errors.transmission && (
                        <p className="mt-1.5 text-xs text-red-500 font-semibold">{errors.transmission}</p>
                    )}
                </div>

                {/* Fuel Type */}
                <div>
                    <FieldLabel>Fuel Type</FieldLabel>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {FUEL_TYPES.map(t => (
                            <PillToggle
                                key={t.id}
                                option={t}
                                selected={car.fuelType === t.id}
                                onClick={() => onChange({ target: { name: 'fuelType', value: t.id } })}
                            />
                        ))}
                    </div>
                    {errors.fuelType && (
                        <p className="mt-1.5 text-xs text-red-500 font-semibold">{errors.fuelType}</p>
                    )}
                </div>

            </div>
        </div>
    );
};

export default Step2CarInfo;
