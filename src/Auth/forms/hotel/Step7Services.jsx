import React from 'react';

const BREAKFAST_TYPES = [
    'À la carte', 'American', 'Asian', 'Breakfast to go', 'Buffet',
    'Continental', 'Full English/Irish', 'Gluten-free', 'Halal',
    'Italian', 'Kosher', 'Vegan', 'Vegetarian',
];

const RadioGroup = ({ name, value, options, onChange }) => (
    <div className="flex flex-wrap gap-3 mt-2">
        {options.map(opt => (
            <label key={opt.value} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                    type="radio"
                    name={name}
                    value={opt.value}
                    checked={value === opt.value}
                    onChange={() => onChange({ target: { name, value: opt.value } })}
                    className="text-blue-600"
                />
                {opt.label}
            </label>
        ))}
    </div>
);

const Step7Services = ({ data, errors, onChange }) => {
    const breakfast = data.breakfast || 'no';
    const breakfastIncluded = data.breakfastIncluded || 'included';
    const breakfastCost = data.breakfastCost || '';
    const breakfastTypes = data.breakfastTypes || [];
    const parking = data.parking || 'no';
    const parkingCost = data.parkingCost || '';
    const parkingReservation = data.parkingReservation || 'no';
    const parkingLocation = data.parkingLocation || 'on-site';
    const parkingType = data.parkingType || 'private';

    const toggleBreakfastType = (type) => {
        const updated = breakfastTypes.includes(type)
            ? breakfastTypes.filter(t => t !== type)
            : [...breakfastTypes, type];
        onChange({ target: { name: 'breakfastTypes', value: updated } });
    };

    return (
        <div className="w-full animate-fadeIn">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Services at your property</h2>
                <p className="mt-1 text-sm text-gray-500">Tell guests what services are available.</p>
            </div>

            <div className="space-y-5">
                {/* ── Breakfast ── */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <h3 className="font-semibold text-slate-800 mb-1">Breakfast</h3>
                    <p className="text-sm font-medium text-slate-600 mb-1">Do you serve guests breakfast?</p>
                    <RadioGroup
                        name="breakfast"
                        value={breakfast}
                        options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]}
                        onChange={onChange}
                    />

                    {breakfast === 'yes' && (
                        <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
                            <div>
                                <p className="text-sm font-medium text-slate-600 mb-1">Is breakfast included in the price?</p>
                                <RadioGroup
                                    name="breakfastIncluded"
                                    value={breakfastIncluded}
                                    options={[
                                        { value: 'included', label: "Yes, it's included" },
                                        { value: 'extra', label: 'No, it costs extra' },
                                    ]}
                                    onChange={onChange}
                                />
                            </div>

                            {breakfastIncluded === 'extra' && (
                                <div>
                                    <p className="text-sm font-medium text-slate-600 mb-1">Breakfast price per person, per day</p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-slate-400">PKR</span>
                                        <input
                                            type="number"
                                            name="breakfastCost"
                                            value={breakfastCost}
                                            onChange={onChange}
                                            min="0"
                                            placeholder="0"
                                            className="w-32 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-500"
                                        />
                                    </div>
                                </div>
                            )}

                            <div>
                                <p className="text-sm font-medium text-slate-600 mb-2">What type of breakfast do you offer?</p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {BREAKFAST_TYPES.map(type => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => toggleBreakfastType(type)}
                                            className={`text-xs px-3 py-2 rounded-xl border transition-all text-left
                                                ${breakfastTypes.includes(type)
                                                    ? 'border-blue-400 bg-blue-50 text-blue-700 font-medium'
                                                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300'
                                                }`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Parking ── */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <h3 className="font-semibold text-slate-800 mb-1">Parking</h3>
                    <p className="text-sm font-medium text-slate-600 mb-1">Is parking available to guests?</p>
                    <RadioGroup
                        name="parking"
                        value={parking}
                        options={[
                            { value: 'free', label: 'Yes, free' },
                            { value: 'paid', label: 'Yes, paid' },
                            { value: 'no', label: 'No' },
                        ]}
                        onChange={onChange}
                    />

                    {parking !== 'no' && (
                        <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
                            {parking === 'paid' && (
                                <div>
                                    <p className="text-sm font-medium text-slate-600 mb-1">Parking cost</p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-slate-400">PKR</span>
                                        <input
                                            type="number"
                                            name="parkingCost"
                                            value={parkingCost}
                                            onChange={onChange}
                                            min="0"
                                            placeholder="0"
                                            className="w-32 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30"
                                        />
                                        <select
                                            name="parkingUnit"
                                            value={data.parkingUnit || 'per-day'}
                                            onChange={onChange}
                                            className="border border-slate-200 rounded-xl px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/30 bg-white"
                                        >
                                            <option value="per-day">Per day</option>
                                            <option value="per-hour">Per hour</option>
                                        </select>
                                    </div>
                                </div>
                            )}

                            <div>
                                <p className="text-sm font-medium text-slate-600 mb-1">Reservation required?</p>
                                <RadioGroup
                                    name="parkingReservation"
                                    value={parkingReservation}
                                    options={[
                                        { value: 'yes', label: 'Reservation needed' },
                                        { value: 'no', label: 'No reservation needed' },
                                    ]}
                                    onChange={onChange}
                                />
                            </div>

                            <div>
                                <p className="text-sm font-medium text-slate-600 mb-1">Parking location</p>
                                <RadioGroup
                                    name="parkingLocation"
                                    value={parkingLocation}
                                    options={[
                                        { value: 'on-site', label: 'On site' },
                                        { value: 'off-site', label: 'Off site' },
                                    ]}
                                    onChange={onChange}
                                />
                            </div>

                            <div>
                                <p className="text-sm font-medium text-slate-600 mb-1">Parking type</p>
                                <RadioGroup
                                    name="parkingType"
                                    value={parkingType}
                                    options={[
                                        { value: 'private', label: 'Private' },
                                        { value: 'public', label: 'Public' },
                                    ]}
                                    onChange={onChange}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Step7Services;
