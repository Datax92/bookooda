import React from 'react';
import Input from './Input';
import { PUBLIC_LANGUAGES, PUBLIC_SERVICES } from '../../data/publicInfo';

const Chips = ({ label, options, chosen, onChange, error }) => (
    <div>
        <p className="text-sm font-medium text-gray-700 mb-2">{label} <span className="text-red-500">*</span></p>
        <div className="flex flex-wrap gap-2">
            {options.map((option) => {
                const on = chosen.includes(option);
                return (
                    <button
                        key={option}
                        type="button"
                        aria-pressed={on}
                        onClick={() => onChange(on ? chosen.filter((x) => x !== option) : [...chosen, option])}
                        className={`px-3 py-2 rounded-lg border text-sm cursor-pointer ${on ? 'border-blue-600 bg-blue-600 text-white font-medium' : 'border-gray-200 bg-white text-gray-700'}`}
                    >
                        {option}
                    </button>
                );
            })}
        </div>
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
);

// What customers see about an agent before they book. `only` limits it to some of the fields.
const PublicInfoFields = ({ value, onChange, errors = {}, only }) => {
    const shows = (name) => !only || only.includes(name);
    const set = (name) => (next) => onChange({ ...value, [name]: next });
    return (
        <div className="w-full text-left space-y-5">
            <div>
                <h3 className="text-base font-bold text-gray-900">What customers see</h3>
                <p className="text-sm text-gray-500">Shown on your public profile. Your phone and full name stay hidden until a customer pays.</p>
            </div>
            {shows('services') && <Chips label="Your services" options={PUBLIC_SERVICES} chosen={value.services} onChange={set('services')} error={errors.services} />}
            {shows('languages') && <Chips label="Languages you speak" options={PUBLIC_LANGUAGES} chosen={value.languages} onChange={set('languages')} error={errors.languages} />}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {shows('startingPrice') && <Input label="Starting price (PKR)" name="startingPrice" type="number" min="1" placeholder="e.g. 15000" value={value.startingPrice} onChange={(e) => set('startingPrice')(e.target.value)} error={errors.startingPrice} required />}
                {shows('years') && <Input label="Years of experience" name="years" type="number" min="1" placeholder="e.g. 5" value={value.years} onChange={(e) => set('years')(e.target.value)} error={errors.years} required />}
            </div>
        </div>
    );
};

export default PublicInfoFields;
