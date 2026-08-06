import React from 'react';
import { CheckCircle } from 'lucide-react';

const AMENITIES = {
    General: [
        { id: 'ac', label: 'Air conditioning' },
        { id: 'heating', label: 'Heating' },
        { id: 'free-wifi', label: 'Free WiFi' },
        { id: 'ev-charging', label: 'EV charging station' },
        { id: 'elevator', label: 'Elevator / Lift' },
    ],
    Cooking: [
        { id: 'kitchen', label: 'Kitchen' },
        { id: 'kitchenette', label: 'Kitchenette' },
        { id: 'washing-machine', label: 'Washing machine' },
        { id: 'dishwasher', label: 'Dishwasher' },
    ],
    Entertainment: [
        { id: 'tv', label: 'Flat-screen TV' },
        { id: 'swimming-pool', label: 'Swimming pool' },
        { id: 'hot-tub', label: 'Hot tub' },
        { id: 'minibar', label: 'Minibar' },
        { id: 'sauna', label: 'Sauna' },
        { id: 'gym', label: 'Fitness centre' },
    ],
    Outdoor: [
        { id: 'balcony', label: 'Balcony' },
        { id: 'garden', label: 'Garden view' },
        { id: 'terrace', label: 'Terrace' },
        { id: 'sea-view', label: 'Sea / River view' },
    ],
};

const Step6Amenities = ({ data, errors, onChange }) => {
    const selected = data.amenities || [];

    const toggle = (id) => {
        const updated = selected.includes(id)
            ? selected.filter(a => a !== id)
            : [...selected, id];
        onChange({ target: { name: 'amenities', value: updated } });
    };

    return (
        <div className="w-full animate-fadeIn">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">What can guests use at your place?</h2>
                <p className="mt-1 text-sm text-gray-500">
                    Select all the amenities available at your property.
                </p>
            </div>

            <div className="space-y-5">
                {Object.entries(AMENITIES).map(([category, items]) => (
                    <div key={category} className="bg-white rounded-2xl border border-slate-200 p-5">
                        <h3 className="font-semibold text-slate-800 mb-4">{category}</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {items.map(item => {
                                const isChecked = selected.includes(item.id);
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => toggle(item.id)}
                                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all text-sm text-left
                                            ${isChecked
                                                ? 'border-blue-400 bg-blue-50 text-blue-700 font-medium'
                                                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:bg-blue-50/50'
                                            }`}
                                    >
                                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all
                                            ${isChecked ? 'bg-blue-500' : 'bg-slate-200'}`}>
                                            {isChecked && <CheckCircle size={12} className="text-white" />}
                                        </div>
                                        {item.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {selected.length === 0 && errors.amenities && (
                <p className="mt-3 text-xs text-red-500">{errors.amenities}</p>
            )}

            {selected.length > 0 && (
                <p className="mt-4 text-xs text-blue-600 font-medium">{selected.length} amenity(ies) selected</p>
            )}
        </div>
    );
};

export default Step6Amenities;
