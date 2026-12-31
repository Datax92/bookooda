import React, { useState } from 'react';
import { FiEye, FiEyeOff, FiUser, FiMail, FiPhone, FiLock, FiShield } from 'react-icons/fi';
import LocationPicker, { PRIVATE_NOTE } from '../../../Components/LocationPicker';
import CountrySelect from '../../../Components/Hero/common/CountrySelect';
import { searchCities, findCity } from '../../../data/pakistanCities';

// ── Field label ──────────────────────────────────────────────────────────────
const FieldLabel = ({ label, required }) => (
    <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
    </label>
);

// ── Icon Input ───────────────────────────────────────────────────────────────
const IconInput = ({ label, required, error, type = 'text', placeholder, value, onChange, icon: Icon }) => {
    const [focused, setFocused] = useState(false);
    return (
        <div>
            <FieldLabel label={label} required={required} />
            <div className="relative">
                {Icon && (
                    <div className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200 ${focused ? 'text-blue-500' : error ? 'text-red-400' : 'text-slate-350'}`}
                        style={{ color: focused ? '#3b82f6' : error ? '#f87171' : '#94a3b8' }}>
                        <Icon className="w-4 h-4" />
                    </div>
                )}
                <input
                    type={type}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    className="w-full rounded-xl text-sm font-medium outline-none transition-all duration-200"
                    style={{
                        height: 48,
                        backgroundColor: error ? '#fef2f2' : focused ? '#ffffff' : '#f8fafc',
                        borderWidth: 1.5,
                        borderStyle: 'solid',
                        borderColor: error ? '#fca5a5' : focused ? '#3b82f6' : '#e2e8f0',
                        color: '#0f172a',
                        paddingLeft: Icon ? 40 : 14,
                        paddingRight: 14,
                        boxShadow: focused ? '0 0 0 3px rgba(59,130,246,0.08)' : 'none',
                    }}
                />
            </div>
            {error && (
                <p className="mt-1.5 text-xs font-semibold text-red-500 flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-red-400 inline-block" />
                    {error}
                </p>
            )}
        </div>
    );
};

// ── Password field ────────────────────────────────────────────────────────────
const PasswordInput = ({ label, required, error, placeholder, value, onChange }) => {
    const [show, setShow] = useState(false);
    const [focused, setFocused] = useState(false);
    return (
        <div>
            <FieldLabel label={label} required={required} />
            <div className="relative">
                <div className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200`}
                    style={{ color: focused ? '#3b82f6' : error ? '#f87171' : '#94a3b8' }}>
                    <FiLock className="w-4 h-4" />
                </div>
                <input
                    type={show ? 'text' : 'password'}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    className="w-full rounded-xl text-sm font-medium outline-none transition-all duration-200"
                    style={{
                        height: 48,
                        backgroundColor: error ? '#fef2f2' : focused ? '#ffffff' : '#f8fafc',
                        borderWidth: 1.5,
                        borderStyle: 'solid',
                        borderColor: error ? '#fca5a5' : focused ? '#3b82f6' : '#e2e8f0',
                        color: '#0f172a',
                        paddingLeft: 40,
                        paddingRight: 48,
                        boxShadow: focused ? '0 0 0 3px rgba(59,130,246,0.08)' : 'none',
                    }}
                />
                <button
                    type="button"
                    onClick={() => setShow(s => !s)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-colors hover:bg-slate-100"
                    style={{ color: '#94a3b8' }}
                >
                    {show ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                </button>
            </div>
            {error && (
                <p className="mt-1.5 text-xs font-semibold text-red-500 flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-red-400 inline-block" />
                    {error}
                </p>
            )}
        </div>
    );
};

// ── Divider ───────────────────────────────────────────────────────────────────
const SectionDivider = ({ label }) => (
    <div className="flex items-center gap-3 my-1">
        <div className="flex-1 h-px bg-slate-100" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</span>
        <div className="flex-1 h-px bg-slate-100" />
    </div>
);

// ── Step 1 ────────────────────────────────────────────────────────────────────
const Step1Account = ({ data, errors, onChange }) => {
    const acc = data.account;

    const update = (field, val) =>
        onChange({ target: { name: 'account', value: { ...acc, [field]: val }, type: 'nested' } });

    return (
        <div className="animate-fadeIn">
            {/* Section heading */}
            <div className="mb-7">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center border border-blue-100 shadow-sm">
                        <FiUser className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <h2 className="text-xl font-black tracking-tight text-slate-900">Account Details</h2>
                        <p className="text-xs font-medium text-slate-400 mt-0.5">Create your car rental partner account</p>
                    </div>
                </div>
                {/* Trust strip */}
                <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <FiShield className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <p className="text-[11px] font-semibold text-slate-500">
                        Your information is encrypted and protected by Bookooda's security policy.
                    </p>
                </div>
            </div>

            <div className="space-y-5">
                {/* Full Name */}
                <IconInput
                    label="Full Name" required
                    placeholder="Ahmed Khan"
                    icon={FiUser}
                    value={acc.name || ''}
                    onChange={e => update('name', e.target.value)}
                    error={errors.fullName}
                />

                <SectionDivider label="Contact Information" />

                {/* Email + Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <IconInput
                        label="Email Address" required
                        type="email"
                        placeholder="you@email.com"
                        icon={FiMail}
                        value={acc.email || ''}
                        onChange={e => update('email', e.target.value)}
                        error={errors.email}
                    />
                    <IconInput
                        label="Phone Number" required
                        placeholder="+92 300 0000000"
                        icon={FiPhone}
                        value={acc.phone || ''}
                        onChange={e => update('phone', e.target.value)}
                        error={errors.phone}
                    />
                </div>

                <SectionDivider label="Location" />
                <CountrySelect
                    label="City"
                    id="car-city"
                    placeholder="Select or type a city"
                    value={acc.city || ''}
                    onChange={e => update('city', e.target.value)}
                    search={searchCities}
                    find={findCity}
                    noMatch="No city found. Check the spelling."
                />
                {errors.city && <p className="-mt-3 text-xs font-semibold text-red-500">{errors.city}</p>}
                <LocationPicker
                    label="Your car office on the map"
                    value={acc.pin}
                    onChange={pin => update('pin', pin)}
                    city={acc.city}
                    note={PRIVATE_NOTE}
                    error={errors.pin}
                />

                <SectionDivider label="Set Password" />

                {/* Password + Confirm */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <PasswordInput
                        label="Password" required
                        placeholder="Min. 8 characters"
                        value={acc.password || ''}
                        onChange={e => update('password', e.target.value)}
                        error={errors.password}
                    />
                    <PasswordInput
                        label="Confirm Password" required
                        placeholder="Repeat your password"
                        value={acc.confirmPassword || ''}
                        onChange={e => update('confirmPassword', e.target.value)}
                        error={errors.confirmPassword}
                    />
                </div>

                {/* Password hint */}
                <p className="text-[11px] text-slate-400 font-medium -mt-2">
                    Use at least 8 characters with a mix of letters and numbers.
                </p>
            </div>
        </div>
    );
};

export default Step1Account;
