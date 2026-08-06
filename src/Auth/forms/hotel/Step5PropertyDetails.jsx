import React, { useState } from 'react';
import { PlusCircle, MinusCircle, X } from 'lucide-react';

const Counter = ({ label, value, onIncrement, onDecrement, min = 1 }) => (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <div className="flex items-center gap-3">
            <button
                type="button"
                onClick={onDecrement}
                disabled={value <= min}
                className="w-8 h-8 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-500 hover:border-blue-400 hover:text-blue-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
                <MinusCircle size={16} />
            </button>
            <span className="w-6 text-center text-sm font-semibold text-slate-900">{value}</span>
            <button
                type="button"
                onClick={onIncrement}
                className="w-8 h-8 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-500 hover:border-blue-400 hover:text-blue-500 transition-all"
            >
                <PlusCircle size={16} />
            </button>
        </div>
    </div>
);

const BED_TYPES = ['Single', 'Double', 'Queen', 'King', 'Twin', 'Bunk'];

const Step5PropertyDetails = ({ data, errors, onChange }) => {
    const bedrooms = data.bedrooms || [{ id: Date.now(), name: 'Bedroom 1', beds: 1, bedType: 'Double' }];
    const guests = data.maxGuests || 2;
    const bathrooms = data.bathrooms || 1;
    const allowChildren = data.allowChildren !== false;
    const offerCots = data.offerCots || false;
    const propertySize = data.propertySize || '';

    const dispatchChange = (name, value) => {
        onChange({ target: { name, value } });
    };

    const addBedroom = () => {
        const newBedrooms = [...bedrooms, {
            id: Date.now(),
            name: `Bedroom ${bedrooms.length + 1}`,
            beds: 1,
            bedType: 'Double'
        }];
        dispatchChange('bedrooms', newBedrooms);
    };

    const removeBedroom = (id) => {
        if (bedrooms.length > 1) {
            dispatchChange('bedrooms', bedrooms.filter(b => b.id !== id));
        }
    };

    const updateBedroom = (id, key, value) => {
        dispatchChange('bedrooms', bedrooms.map(b => b.id === id ? { ...b, [key]: value } : b));
    };

    return (
        <div className="w-full animate-fadeIn">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Property details</h2>
                <p className="mt-1 text-sm text-gray-500">Tell guests what your property offers.</p>
            </div>

            <div className="space-y-5">
                {/* Bedrooms */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <h3 className="font-semibold text-slate-800 mb-4">Where can people sleep?</h3>
                    <div className="space-y-3">
                        {bedrooms.map((bedroom, index) => (
                            <div key={bedroom.id} className="p-4 border border-slate-100 rounded-xl bg-slate-50 relative">
                                {bedrooms.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeBedroom(bedroom.id)}
                                        className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center rounded-full bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 transition-all"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                                <p className="text-sm font-semibold text-slate-700 mb-3">Bedroom {index + 1}</p>
                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-slate-500">Beds:</span>
                                        <button type="button" onClick={() => updateBedroom(bedroom.id, 'beds', Math.max(1, bedroom.beds - 1))}
                                            className="w-6 h-6 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:text-blue-500 hover:border-blue-300 transition-all">
                                            <MinusCircle size={14} />
                                        </button>
                                        <span className="text-sm font-semibold w-4 text-center">{bedroom.beds}</span>
                                        <button type="button" onClick={() => updateBedroom(bedroom.id, 'beds', bedroom.beds + 1)}
                                            className="w-6 h-6 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:text-blue-500 hover:border-blue-300 transition-all">
                                            <PlusCircle size={14} />
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-slate-500">Bed type:</span>
                                        <select
                                            value={bedroom.bedType}
                                            onChange={e => updateBedroom(bedroom.id, 'bedType', e.target.value)}
                                            className="text-xs border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-400/30 bg-white"
                                        >
                                            {BED_TYPES.map(t => <option key={t}>{t}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={addBedroom}
                        className="mt-3 flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                    >
                        <PlusCircle size={16} />
                        Add bedroom
                    </button>
                </div>

                {/* Guests & Bathrooms */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <Counter
                        label="Maximum guests"
                        value={guests}
                        onIncrement={() => dispatchChange('maxGuests', guests + 1)}
                        onDecrement={() => dispatchChange('maxGuests', Math.max(1, guests - 1))}
                    />
                    <Counter
                        label="Bathrooms"
                        value={bathrooms}
                        onIncrement={() => dispatchChange('bathrooms', bathrooms + 1)}
                        onDecrement={() => dispatchChange('bathrooms', Math.max(1, bathrooms - 1))}
                    />
                    <div className="pt-3 flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="excludeInfants"
                            className="w-4 h-4 rounded border-slate-300 text-blue-600"
                        />
                        <label htmlFor="excludeInfants" className="text-xs text-slate-500">
                            Exclude infants (0–2 years) from total guest count
                        </label>
                    </div>
                </div>

                {/* Children & Cots */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                    <div>
                        <p className="text-sm font-semibold text-slate-800 mb-2">Do you allow children?</p>
                        <div className="flex gap-4">
                            {['Yes', 'No'].map(opt => (
                                <label key={opt} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="allowChildren"
                                        value={opt === 'Yes' ? 'true' : 'false'}
                                        checked={allowChildren === (opt === 'Yes')}
                                        onChange={() => dispatchChange('allowChildren', opt === 'Yes')}
                                        className="text-blue-600"
                                    />
                                    {opt}
                                </label>
                            ))}
                        </div>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-slate-800 mb-1">Do you offer cots?</p>
                        <p className="text-xs text-slate-400 mb-2">Cots can be made available to guests on request.</p>
                        <div className="flex gap-4">
                            {['Yes', 'No'].map(opt => (
                                <label key={opt} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="offerCots"
                                        value={opt === 'Yes' ? 'true' : 'false'}
                                        checked={offerCots === (opt === 'Yes')}
                                        onChange={() => dispatchChange('offerCots', opt === 'Yes')}
                                        className="text-blue-600"
                                    />
                                    {opt}
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Property size */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <p className="text-sm font-semibold text-slate-800 mb-3">How big is this property? (optional)</p>
                    <div className="flex items-center gap-3">
                        <input
                            type="number"
                            name="propertySize"
                            value={propertySize}
                            onChange={onChange}
                            placeholder="e.g. 80"
                            min="0"
                            className="w-32 px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-500"
                        />
                        <span className="text-sm text-slate-500">square metres</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Step5PropertyDetails;
