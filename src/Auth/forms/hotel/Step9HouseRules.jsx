import React from 'react';

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
    const h = String(Math.floor(i / 2)).padStart(2, '0');
    const m = i % 2 === 0 ? '00' : '30';
    return `${h}:${m}`;
});

const SwitchToggle = ({ label, name, checked, onChange }) => (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onChange({ target: { name, value: !checked } })}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500/30
                ${checked ? 'bg-blue-500' : 'bg-slate-200'}`}
        >
            <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                    ${checked ? 'translate-x-5' : 'translate-x-0'}`}
            />
        </button>
    </div>
);

const TimeSelect = ({ label, name, value, onChange }) => (
    <div>
        <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
        <select
            name={name}
            value={value}
            onChange={onChange}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-500"
        >
            {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
    </div>
);

const Step9HouseRules = ({ data, errors, onChange }) => {
    const smokingAllowed = data.smokingAllowed || false;
    const partiesAllowed = data.partiesAllowed || false;
    const petsAllowed = data.petsAllowed || 'no';
    const checkInFrom = data.checkInFrom || '15:00';
    const checkInUntil = data.checkInUntil || '23:00';
    const checkOutFrom = data.checkOutFrom || '08:00';
    const checkOutUntil = data.checkOutUntil || '11:00';

    return (
        <div className="w-full animate-fadeIn">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">House rules</h2>
                <p className="mt-1 text-sm text-gray-500">
                    Set clear expectations for your guests.
                </p>
            </div>

            <div className="space-y-5">
                {/* Rules toggles */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <SwitchToggle
                        label="Smoking allowed"
                        name="smokingAllowed"
                        checked={smokingAllowed}
                        onChange={onChange}
                    />
                    <SwitchToggle
                        label="Parties / events allowed"
                        name="partiesAllowed"
                        checked={partiesAllowed}
                        onChange={onChange}
                    />

                    {/* Pets */}
                    <div className="pt-3">
                        <p className="text-sm font-medium text-slate-700 mb-2">Do you allow pets?</p>
                        <div className="flex flex-wrap gap-3">
                            {[
                                { value: 'yes', label: 'Yes' },
                                { value: 'request', label: 'Upon request' },
                                { value: 'no', label: 'No' },
                            ].map(opt => (
                                <label key={opt.value} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="petsAllowed"
                                        value={opt.value}
                                        checked={petsAllowed === opt.value}
                                        onChange={onChange}
                                        className="text-blue-600"
                                    />
                                    {opt.label}
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Check-in */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <h3 className="font-semibold text-slate-800 mb-4">Check-in times</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <TimeSelect label="From" name="checkInFrom" value={checkInFrom} onChange={onChange} />
                        <TimeSelect label="Until" name="checkInUntil" value={checkInUntil} onChange={onChange} />
                    </div>
                </div>

                {/* Check-out */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <h3 className="font-semibold text-slate-800 mb-4">Check-out times</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <TimeSelect label="From" name="checkOutFrom" value={checkOutFrom} onChange={onChange} />
                        <TimeSelect label="Until" name="checkOutUntil" value={checkOutUntil} onChange={onChange} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Step9HouseRules;
