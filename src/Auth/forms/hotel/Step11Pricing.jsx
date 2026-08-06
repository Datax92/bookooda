import React from 'react';
import { CheckCircle, ThumbsUp, ThumbsDown } from 'lucide-react';

const PRICE_SUGGESTIONS = [
    { value: '3500', label: 'PKR 3,500' },
    { value: '6500', label: 'Median: PKR 6,500' },
    { value: '12000', label: 'PKR 12,000' },
];

const BENEFITS = [
    '24/7 help in your language',
    'Save time with auto-confirmed bookings',
    'We promote your place on Google',
];

const Step11Pricing = ({ data, errors, onChange }) => {
    const price = data.pricePerNight || '';
    const discountEnabled = data.discountEnabled !== false;

    const earnings = price ? (parseFloat(price) * 0.88).toFixed(2) : null;
    const discountedPrice = price ? (parseFloat(price) * 0.8).toFixed(0) : null;

    return (
        <div className="w-full animate-fadeIn">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Price per night</h2>
                <p className="mt-1 text-sm text-gray-500">
                    Set a competitive price to attract more bookings.
                </p>
            </div>

            <div className="space-y-5">
                {/* Suggested prices */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <p className="text-sm font-semibold text-slate-700 mb-1">Price range for similar properties</p>
                    <p className="text-xs text-slate-400 mb-3">Select a suggestion or enter your own price below.</p>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {PRICE_SUGGESTIONS.map((s, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => onChange({ target: { name: 'pricePerNight', value: s.value } })}
                                className={`px-3 py-1.5 text-sm rounded-xl border font-medium transition-all
                                    ${price === s.value
                                        ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200'
                                        : 'bg-slate-50 border-slate-200 text-blue-600 hover:border-blue-300 hover:bg-blue-50'
                                    }`}
                            >
                                {s.label}
                            </button>
                        ))}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span>Did this help you decide?</span>
                        <button type="button" className="hover:text-green-500 transition-colors"><ThumbsUp size={14} /></button>
                        <button type="button" className="hover:text-red-400 transition-colors"><ThumbsDown size={14} /></button>
                    </div>
                </div>

                {/* Price input */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <p className="text-sm font-semibold text-slate-700 mb-3">How much do you want to charge per night?</p>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-slate-500 bg-slate-100 px-3 py-2.5 rounded-xl border border-slate-200">PKR</span>
                        <input
                            type="number"
                            name="pricePerNight"
                            value={price}
                            onChange={onChange}
                            min="0"
                            placeholder="0"
                            className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-500 transition-all"
                        />
                    </div>
                    <p className="text-xs text-slate-400 mb-4">Including taxes, commission and charges</p>

                    {price && earnings && (
                        <div className="border-t border-slate-100 pt-4 space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600">12% Bookooda commission</span>
                                <span className="text-sm font-bold text-slate-900">You earn: PKR {earnings}</span>
                            </div>
                            <div className="space-y-1.5">
                                {BENEFITS.map((b, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <CheckCircle size={14} className="text-green-500 shrink-0" />
                                        <span className="text-xs text-slate-500">{b}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* First booking discount */}
                {price && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-5">
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5">
                                <input
                                    type="checkbox"
                                    id="discountEnabled"
                                    name="discountEnabled"
                                    checked={discountEnabled}
                                    onChange={(e) => onChange({ target: { name: 'discountEnabled', value: e.target.checked } })}
                                    className="w-4 h-4 rounded border-slate-300 text-blue-600"
                                />
                            </div>
                            <div>
                                <label htmlFor="discountEnabled" className="text-sm font-semibold text-slate-800 cursor-pointer">
                                    Get guests' attention with a 20% early-bird discount
                                </label>
                                <p className="text-xs text-slate-500 mt-1">
                                    Apply 20% off on your first 3 bookings or for 90 days — whichever comes first.
                                </p>
                                {discountedPrice && (
                                    <p className="text-xs font-semibold text-blue-600 mt-1.5">
                                        PKR {parseFloat(price).toLocaleString()} → PKR {parseFloat(discountedPrice).toLocaleString()} per night
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-4 flex items-start gap-3 bg-amber-50 rounded-xl border border-amber-100 p-3">
                            <div className="w-4 h-4 rounded-full bg-amber-200 flex items-center justify-center shrink-0 mt-0.5">
                                <span className="text-amber-700 text-[10px] font-bold">i</span>
                            </div>
                            <p className="text-xs text-amber-700 leading-relaxed">
                                Promotions must represent a genuine discount for your guests, in accordance with consumer protection guidelines.
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {errors.pricePerNight && (
                <p className="mt-3 text-xs text-red-500">{errors.pricePerNight}</p>
            )}
        </div>
    );
};

export default Step11Pricing;
