import React from 'react';
import { FiNavigation, FiBluetooth, FiWind, FiCamera, FiWifi, FiSun, FiShield, FiAward, FiCheckCircle } from 'react-icons/fi';
import { FaCar, FaUsb, FaBaby } from 'react-icons/fa';

const CAR_FEATURES = [
    { id: 'gps',          label: 'GPS navigation',   icon: <FiNavigation className="w-5 h-5" /> },
    { id: 'bluetooth',    label: 'Bluetooth',         icon: <FiBluetooth className="w-5 h-5" /> },
    { id: 'ac',           label: 'Air conditioning',  icon: <FiWind className="w-5 h-5" /> },
    { id: 'backup_cam',   label: 'Backup camera',     icon: <FiCamera className="w-5 h-5" /> },
    { id: 'cruise',       label: 'Cruise control',    icon: <FaCar className="w-5 h-5" /> },
    { id: 'wifi',         label: 'WiFi hotspot',      icon: <FiWifi className="w-5 h-5" /> },
    { id: 'usb',          label: 'USB charging',      icon: <FaUsb className="w-5 h-5" /> },
    { id: 'sunroof',      label: 'Sunroof',           icon: <FiSun className="w-5 h-5" /> },
    { id: 'child_seat',   label: 'Child seat',        icon: <FaBaby className="w-5 h-5" /> },
    { id: 'anti_theft',   label: 'Anti-theft system', icon: <FiShield className="w-5 h-5" /> },
];

const POLICIES = [
    { id: 'driverLicenseRequired', label: 'Driver license required', desc: 'Renter must provide a valid national driving license' },
    { id: 'insuranceIncluded',     label: 'Insurance included',      desc: 'Basic insurance coverage included in the daily rate' },
    { id: 'fullToFullFuel',        label: 'Full-to-full fuel policy', desc: 'Renter returns the car with the same fuel level' },
    { id: 'cityLimitsOnly',        label: 'City limits only',        desc: 'Car must not be taken outside city limits' },
    { id: 'noSmoking',             label: 'No smoking policy',       desc: 'Smoking inside the vehicle is strictly prohibited' },
];

const ToggleRow = ({ label, desc, checked, onChange }) => (
    <label className={`flex items-center justify-between gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 select-none
        ${checked ? 'bg-blue-50/40 border-blue-200' : 'bg-white border-slate-200 hover:border-blue-200 hover:bg-blue-50/10'}`}>
        <div className="flex items-start gap-3">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors
                ${checked ? 'bg-blue-100' : 'bg-slate-100'}`}>
                <FiCheckCircle className={`w-4 h-4 ${checked ? 'text-blue-600' : 'text-slate-400'}`} />
            </div>
            <div>
                <p className={`text-sm font-bold ${checked ? 'text-blue-900' : 'text-slate-700'}`}>{label}</p>
                {desc && <p className="text-xs text-slate-400 mt-0.5 font-medium leading-snug">{desc}</p>}
            </div>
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

const Step4Features = ({ data, errors, onChange }) => {
    const toggleFeature = id => {
        const features = data.features || [];
        const next = features.includes(id)
            ? features.filter(f => f !== id)
            : [...features, id];
        onChange('features', next);
    };

    const togglePolicy = id => {
        const policies = data.policies || {};
        onChange('policies', { ...policies, [id]: !policies[id] });
    };

    return (
        <div className="animate-fadeIn">
            <div className="flex items-center gap-3 mb-7">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center border border-blue-100 shadow-sm">
                    <FiAward className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                    <h2 className="text-xl font-black tracking-tight text-slate-900">Features & Policies</h2>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">Select car features and set your rental policies</p>
                </div>
            </div>

            <div className="space-y-6">
                {/* Car features */}
                <div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-3">Car Features</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {CAR_FEATURES.map(feat => {
                            const sel = (data.features || []).includes(feat.id);
                            return (
                                <button
                                    key={feat.id} type="button"
                                    onClick={() => toggleFeature(feat.id)}
                                    className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 text-left transition-all duration-200
                                        ${sel
                                            ? 'bg-blue-50 border-blue-500 shadow-sm shadow-blue-100'
                                            : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-blue-50/20'
                                        }`}
                                >
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200
                                        ${sel ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'bg-slate-100 text-slate-500'}`}>
                                        {feat.icon}
                                    </div>
                                    <span className={`text-sm font-semibold flex-1 ${sel ? 'text-blue-900' : 'text-slate-700'}`}>
                                        {feat.label}
                                    </span>
                                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all
                                        ${sel ? 'bg-blue-600 border-blue-600' : 'border-slate-300'}`}>
                                        {sel && <FiCheckCircle className="w-2.5 h-2.5 text-white" />}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Rental policies */}
                <div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-3">Rental Policies & Insurance</p>
                    <div className="space-y-2.5">
                        {POLICIES.map(p => (
                            <ToggleRow
                                key={p.id}
                                label={p.label}
                                desc={p.desc}
                                checked={(data.policies || {})[p.id] || false}
                                onChange={() => togglePolicy(p.id)}
                            />
                        ))}
                    </div>
                </div>

                {/* Notes */}
                <div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">Additional Rental Terms / Notes</p>
                    <textarea
                        value={data.rentalNotes || ''}
                        onChange={e => onChange('rentalNotes', e.target.value)}
                        placeholder="Any special terms, conditions, or notes for renters..."
                        rows={3}
                        className="w-full px-4 py-3 text-sm font-medium rounded-xl outline-none resize-none font-sans transition-all duration-200"
                        style={{
                            borderWidth: 1.5,
                            borderStyle: 'solid',
                            borderColor: '#e2e8f0',
                            backgroundColor: '#f8fafc',
                        }}
                        onFocus={e => { e.target.style.borderColor = '#3b82f6'; e.target.style.backgroundColor = '#fff'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.08)'; }}
                        onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.backgroundColor = '#f8fafc'; e.target.style.boxShadow = 'none'; }}
                    />
                </div>
            </div>
        </div>
    );
};

export default Step4Features;
