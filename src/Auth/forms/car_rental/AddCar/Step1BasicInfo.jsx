import React, { useState } from 'react';
import { FaCar, FaCarSide, FaTruck, FaBus, FaStar } from 'react-icons/fa';
import { FiChevronDown, FiAlertCircle, FiTag, FiHash } from 'react-icons/fi';
import { MdBrandingWatermark } from 'react-icons/md';
import { BsCalendar2Event } from 'react-icons/bs';

const CAR_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Luxury', 'Van'];

const CAR_TYPE_META = {
    Sedan: { icon: FaCarSide, desc: 'Classic 4-door family car' },
    SUV: { icon: FaTruck, desc: 'High clearance, spacious' },
    Hatchback: { icon: FaCar, desc: 'Compact urban vehicle' },
    Luxury: { icon: FaStar, desc: 'Premium experience' },
    Van: { icon: FaBus, desc: 'Group travel ready' },
};

// ─── Field label ──────────────────────────────────────────────────────────────
const FieldLabel = ({ children, required }) => (
    <label className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-widest">
        {children}
        {required && <span className="text-red-500 ml-1">*</span>}
    </label>
);

// ─── Icon Input ───────────────────────────────────────────────────────────────
const InputField = ({ label, value, onChange, placeholder, type = 'text', required, error, icon: Icon, min, max }) => {
    const [focused, setFocused] = useState(false);
    return (
        <div>
            <FieldLabel required={required}>{label}</FieldLabel>
            <div className="relative">
                {Icon && (
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors"
                        style={{ color: focused ? '#3b82f6' : error ? '#f87171' : '#94a3b8' }}>
                        <Icon className="w-4 h-4" />
                    </div>
                )}
                <input
                    type={type}
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    placeholder={placeholder}
                    min={min} max={max}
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
                    <FiAlertCircle className="w-3 h-3 shrink-0" /> {error}
                </p>
            )}
        </div>
    );
};

// ─── Select Field ──────────────────────────────────────────────────────────────
const SelectField = ({ label, value, onChange, options, placeholder, required, error }) => {
    const [focused, setFocused] = useState(false);
    return (
        <div>
            <FieldLabel required={required}>{label}</FieldLabel>
            <div className="relative">
                <select
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    className="w-full appearance-none text-sm font-medium rounded-xl outline-none transition-all duration-200 cursor-pointer"
                    style={{
                        height: 48,
                        paddingLeft: 14,
                        paddingRight: 40,
                        backgroundColor: error ? '#fef2f2' : focused ? '#ffffff' : '#f8fafc',
                        borderWidth: 1.5,
                        borderStyle: 'solid',
                        borderColor: error ? '#fca5a5' : focused ? '#3b82f6' : '#e2e8f0',
                        boxShadow: focused ? '0 0 0 3px rgba(59,130,246,0.08)' : 'none',
                        color: value ? '#0f172a' : '#94a3b8',
                    }}
                >
                    <option value="">{placeholder || 'Select…'}</option>
                    {options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <FiChevronDown className="w-4 h-4" />
                </div>
            </div>
            {error && (
                <p className="mt-1.5 text-xs text-red-500 font-semibold flex items-center gap-1">
                    <FiAlertCircle className="w-3 h-3 shrink-0" /> {error}
                </p>
            )}
        </div>
    );
};

// ─── Step 1: Basic Information ────────────────────────────────────────────────
const Step1BasicInfo = ({ data, errors, onChange }) => {
    const s = (field) => (val) => onChange(field, val);

    return (
        <div className="animate-fadeIn">

            {/* Header */}
            <div className="flex items-center gap-3 mb-7">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center border border-blue-100 shadow-sm">
                    <FaCar className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                    <h2 className="text-xl font-black tracking-tight text-slate-900">Basic Information</h2>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">Tell us about the vehicle you're listing</p>
                </div>
            </div>

            <div className="space-y-5">

                {/* Car Title — wide */}
                <InputField
                    label="Car Title" required
                    value={data.carTitle} placeholder="e.g. Toyota Corolla 2022 — White"
                    onChange={s('carTitle')} error={errors.carTitle}
                    icon={FiTag}
                />

                {/* Car Type — visual card selector */}
                <div>
                    <FieldLabel required>Car Type</FieldLabel>
                    <div className="grid grid-cols-5 gap-2">
                        {CAR_TYPES.map(type => {
                            const meta = CAR_TYPE_META[type] || { icon: FaCar };
                            const sel = data.carType === type;
                            const Icon = meta.icon;
                            return (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => s('carType')(type)}
                                    className={`flex flex-col items-center gap-1.5 py-3 px-1 rounded-2xl border-2 transition-all duration-200 cursor-pointer
                                        ${sel
                                            ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200'
                                            : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50/30'
                                        }`}
                                >
                                    <Icon className={`w-5 h-5 ${sel ? 'text-white' : 'text-slate-400'}`} />
                                    <span className={`text-[10px] font-bold leading-tight text-center ${sel ? 'text-white' : 'text-slate-500'}`}>
                                        {type}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    {errors.carType && (
                        <p className="mt-1.5 text-xs text-red-500 font-semibold flex items-center gap-1">
                            <FiAlertCircle className="w-3 h-3" /> {errors.carType}
                        </p>
                    )}
                </div>

                {/* Brand + Model */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                        label="Brand" required
                        value={data.brand} placeholder="e.g. Toyota"
                        onChange={s('brand')} error={errors.brand}
                        icon={MdBrandingWatermark}
                    />
                    <InputField
                        label="Model" required
                        value={data.model} placeholder="e.g. Corolla"
                        onChange={s('model')} error={errors.model}
                        icon={FiHash}
                    />
                </div>

                {/* Year */}
                <InputField
                    label="Year of Make" required type="number"
                    value={data.year} placeholder="e.g. 2022"
                    min={1990} max={new Date().getFullYear() + 1}
                    onChange={s('year')} error={errors.year}
                    icon={BsCalendar2Event}
                />

                {/* City of Service */}
                <SelectField
                    label="City of Service" required
                    value={data.city} placeholder="Select a city..."
                    options={['Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Peshawar']}
                    onChange={s('city')} error={errors.city}
                />
            </div>
        </div>
    );
};

export default Step1BasicInfo;
