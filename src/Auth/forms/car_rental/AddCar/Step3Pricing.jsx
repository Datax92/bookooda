import React, { useState } from 'react';
import { FiDollarSign, FiCheckCircle, FiSlash, FiCalendar, FiPercent, FiTag } from 'react-icons/fi';

const AVAILABILITY_OPTS = ['Available', 'Unavailable'];

// ─── Field label ──────────────────────────────────────────────────────────────
const FieldLabel = ({ children, required }) => (
    <label className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-widest">
        {children}
        {required && <span className="text-red-500 ml-1">*</span>}
    </label>
);

// ─── Icon Number Input ────────────────────────────────────────────────────────
const NumberInput = ({ label, value, onChange, placeholder, required, error, min, max, prefix, icon: Icon, suffix }) => {
    const [focused, setFocused] = useState(false);
    return (
        <div>
            <FieldLabel required={required}>{label}</FieldLabel>
            <div className="relative">
                {prefix && (
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold pointer-events-none select-none">
                        {prefix}
                    </span>
                )}
                {Icon && !prefix && (
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: focused ? '#3b82f6' : '#94a3b8' }}>
                        <Icon className="w-4 h-4" />
                    </div>
                )}
                <input
                    type="number" value={value} min={min} max={max} placeholder={placeholder}
                    onChange={e => onChange(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    className="w-full text-sm font-medium rounded-xl outline-none transition-all duration-200"
                    style={{
                        height: 48,
                        paddingLeft: prefix ? 28 : Icon ? 40 : 14,
                        paddingRight: suffix ? 36 : 14,
                        backgroundColor: error ? '#fef2f2' : focused ? '#ffffff' : '#f8fafc',
                        borderWidth: 1.5,
                        borderStyle: 'solid',
                        borderColor: error ? '#fca5a5' : focused ? '#3b82f6' : '#e2e8f0',
                        boxShadow: focused ? '0 0 0 3px rgba(59,130,246,0.08)' : 'none',
                        color: '#0f172a',
                    }}
                />
                {suffix && (
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold pointer-events-none">
                        {suffix}
                    </span>
                )}
            </div>
            {error && <p className="mt-1.5 text-xs text-red-500 font-semibold">{error}</p>}
        </div>
    );
};

const calcFinalPrice = (price, discount) => {
    const p = parseFloat(price);
    const d = parseFloat(discount);
    if (isNaN(p) || p < 0) return null;
    const disc = isNaN(d) ? 0 : Math.min(100, Math.max(0, d));
    return (p - p * disc / 100).toFixed(2);
};

// ─── Step 3 ───────────────────────────────────────────────────────────────────
const Step3Pricing = ({ data, errors, onChange }) => {
    const s = (field) => (val) => onChange(field, val);
    const finalPrice = calcFinalPrice(data.pricePerDay, data.discount);

    return (
        <div className="animate-fadeIn">

            {/* Header */}
            <div className="flex items-center gap-3 mb-7">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center border border-emerald-100 shadow-sm">
                    <FiDollarSign className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                    <h2 className="text-xl font-black tracking-tight text-slate-900">Pricing & Availability</h2>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">Set competitive rates to attract more bookings</p>
                </div>
            </div>

            <div className="space-y-5">

                {/* Price + Discount + Final Price row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <NumberInput
                        label="Price Per Day" required min={0} prefix="₨"
                        value={data.pricePerDay} placeholder="5000"
                        onChange={s('pricePerDay')} error={errors.pricePerDay}
                    />
                    <NumberInput
                        label="Launch Discount" min={0} max={100}
                        value={data.discount} placeholder="0"
                        onChange={s('discount')} error={errors.discount}
                        suffix="%" icon={FiPercent}
                    />
                    {/* Calculated final price */}
                    <div>
                        <FieldLabel>Final Price / Day</FieldLabel>
                        <div className={`flex items-center gap-2 rounded-xl transition-all duration-300`}
                            style={{
                                height: 48,
                                paddingLeft: 14,
                                paddingRight: 14,
                                backgroundColor: finalPrice !== null ? '#eff6ff' : '#f8fafc',
                                borderWidth: 1.5,
                                borderStyle: 'solid',
                                borderColor: finalPrice !== null ? '#bfdbfe' : '#e2e8f0',
                            }}>
                            <FiTag className="w-4 h-4 text-blue-400 shrink-0" />
                            <span className={`text-sm font-bold ${finalPrice !== null ? 'text-blue-800' : 'text-slate-400'}`}>
                                {finalPrice !== null ? `₨ ${parseFloat(finalPrice).toLocaleString()}` : '—'}
                            </span>
                        </div>
                        {finalPrice !== null && data.discount > 0 && (
                            <p className="mt-1.5 text-[11px] text-emerald-600 font-semibold">
                                Saving ₨ {(parseFloat(data.pricePerDay) - parseFloat(finalPrice)).toFixed(2)}
                            </p>
                        )}
                    </div>
                </div>

                {/* Availability + Min days */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <FieldLabel>Availability Status</FieldLabel>
                        <div className="grid grid-cols-2 gap-3">
                            {AVAILABILITY_OPTS.map(opt => {
                                const sel = data.availability === opt;
                                const isAvail = opt === 'Available';
                                return (
                                    <button
                                        key={opt} type="button"
                                        onClick={() => s('availability')(opt)}
                                        className={`h-12 px-4 rounded-xl text-sm font-bold border-2 flex items-center justify-center gap-2 transition-all duration-200
                                            ${sel
                                                ? isAvail
                                                    ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-200'
                                                    : 'bg-red-500 border-red-500 text-white shadow-sm shadow-red-200'
                                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                                            }`}
                                    >
                                        {isAvail
                                            ? <FiCheckCircle className="w-4 h-4" />
                                            : <FiSlash className="w-4 h-4" />
                                        }
                                        {opt}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <NumberInput
                        label="Minimum Rental Days" min={1} icon={FiCalendar}
                        value={data.minRentalDays} placeholder="1"
                        onChange={s('minRentalDays')}
                    />
                </div>

                {/* Pricing summary card */}
                {data.pricePerDay && (
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-5 h-5 rounded-md bg-blue-100 flex items-center justify-center">
                                <FiDollarSign className="w-3 h-3 text-blue-600" />
                            </div>
                            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Pricing Summary</p>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {[
                                { label: 'Per Day',  value: `₨ ${parseFloat(data.pricePerDay || 0).toLocaleString()}` },
                                { label: 'Discount', value: data.discount ? `${data.discount}%` : 'None' },
                                { label: 'Final',    value: finalPrice ? `₨ ${parseFloat(finalPrice).toLocaleString()}` : '—' },
                                { label: 'Min Days', value: data.minRentalDays || '1' },
                            ].map(item => (
                                <div key={item.label} className="bg-white rounded-xl p-3 text-center border border-slate-100 shadow-sm">
                                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{item.label}</p>
                                    <p className="text-sm font-bold text-slate-800 mt-1">{item.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Step3Pricing;
