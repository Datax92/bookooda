import React from 'react';
import { MapPin } from 'lucide-react';
import Input from '../../components/Input';

const COUNTRIES = ['Pakistan', 'India', 'UAE', 'Saudi Arabia', 'UK', 'USA', 'Turkey', 'Malaysia'];

const Step4Address = ({ data, errors, onChange }) => {
    return (
        <div className="w-full animate-fadeIn">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Where is your property?</h2>
                <p className="mt-1 text-sm text-gray-500">
                    Enter your property's address so guests can find you.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Form */}
                <div className="space-y-4">
                    <Input
                        label="Street Address"
                        id="hotel-address"
                        name="address"
                        placeholder="e.g. 123 Main Street"
                        value={data.address || ''}
                        onChange={onChange}
                        error={errors.address}
                        required
                        icon={
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                            </svg>
                        }
                    />

                    <Input
                        label="Apartment / Floor number (optional)"
                        id="hotel-apt-number"
                        name="aptNumber"
                        placeholder="e.g. Apt 4B, Floor 2"
                        value={data.aptNumber || ''}
                        onChange={onChange}
                        error={errors.aptNumber}
                    />

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Country / Region <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="country"
                            value={data.country || 'Pakistan'}
                            onChange={onChange}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                        >
                            {COUNTRIES.map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                        {errors.country && <p className="mt-1 text-xs text-red-500">{errors.country}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="City"
                            id="hotel-city"
                            name="city"
                            placeholder="e.g. Karachi"
                            value={data.city || ''}
                            onChange={onChange}
                            error={errors.city}
                            required
                        />
                        <Input
                            label="Postal / Zip code"
                            id="hotel-postal"
                            name="postalCode"
                            placeholder="e.g. 75500"
                            value={data.postalCode || ''}
                            onChange={onChange}
                            error={errors.postalCode}
                        />
                    </div>
                </div>

                {/* Map placeholder */}
                <div className="h-64 lg:h-full min-h-[220px] rounded-2xl overflow-hidden bg-blue-50 border border-blue-100 flex flex-col items-center justify-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center">
                        <MapPin size={28} className="text-blue-500" />
                    </div>
                    <div className="text-center px-4">
                        <p className="text-sm font-medium text-slate-700">Map Preview</p>
                        <p className="text-xs text-slate-400 mt-1">Enter your address to see the map location</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Step4Address;
