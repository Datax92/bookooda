import React from 'react';
import Input from '../../components/Input';
import PublicInfoFields from '../../components/PublicInfoFields';
import LocationPicker, { PRIVATE_NOTE } from '../../../Components/LocationPicker';
import { User, CreditCard, Tag, Globe, MapPin, History, Mail, Phone, Lock, Languages } from 'lucide-react';

const COMMON_LANGUAGES = [
    'English', 'Urdu', 'Arabic', 'French', 'Spanish', 'Hindi'
];

const Step1Details = ({ data, errors, onChange }) => {
    
    const toggleLanguage = (lang) => {
        const current = data.languages || [];
        const next = current.includes(lang) 
            ? current.filter(l => l !== lang) 
            : [...current, lang];
        onChange({ target: { name: 'languages', value: next, type: 'nested' } });
    };

    return (
        <div className="animate-fadeIn">
            <div className="mb-8">
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Details</h2>
                <p className="mt-2 text-sm text-slate-500 font-medium leading-relaxed">Tell us about yourself. These details build your agent profile and establish your credibility.</p>
            </div>

            <div className="space-y-8">
                {/* ── Personal Details ── */}
                <div className="space-y-4">
                    <div className="flex items-baseline gap-2 mb-2 text-slate-400">
                        <User className="w-5 h-5 shrink-0" />
                        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-700">Personal Information</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="Full Name"
                            name="fullName"
                            value={data.fullName}
                            onChange={onChange}
                            error={errors.fullName}
                            placeholder="e.g. Ahsan"
                            required
                        />
                        <Input
                            label="CNIC / Passport Number"
                            name="cnicNumber"
                            value={data.cnicNumber}
                            onChange={onChange}
                            error={errors.cnicNumber}
                            placeholder="e.g. 62202..."
                            required
                        />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="Business / Brand Name"
                            name="businessName"
                            value={data.businessName}
                            onChange={onChange}
                            error={errors.businessName}
                            placeholder="e.g. Skyline Tours"
                        />
                        <Input
                            label="Website / Portfolio URL"
                            name="website"
                            type="url"
                            value={data.website}
                            onChange={onChange}
                            error={errors.website}
                            placeholder="https://yoursite.com"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="City"
                            name="city"
                            value={data.city}
                            onChange={onChange}
                            error={errors.city}
                            placeholder="e.g. G-11"
                            required
                        />
                        <Input
                            label="Total Years of Experience"
                            name="experienceYears"
                            type="number"
                            min="0"
                            value={data.experienceYears}
                            onChange={onChange}
                            error={errors.experienceYears}
                            placeholder="e.g. 3"
                            required
                        />
                    </div>
                </div>

                <hr className="border-slate-100" />

                {/* ── Contact ── */}
                <div className="space-y-4">
                    <div className="flex items-baseline gap-2 mb-2 text-slate-400">
                        <Mail className="w-5 h-5 shrink-0" />
                        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-700">Contact</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="Email Address"
                            name="email"
                            type="email"
                            value={data.email}
                            onChange={onChange}
                            error={errors.email}
                            placeholder="hotel@bookooda.com"
                            required
                        />
                        <Input
                            label="Phone Number"
                            name="phoneNumber"
                            type="tel"
                            value={data.phoneNumber}
                            onChange={onChange}
                            error={errors.phoneNumber}
                            placeholder="e.g. 0313..."
                            required
                        />
                    </div>
                </div>

                <hr className="border-slate-100" />

                <LocationPicker
                    label="Where you work, on the map"
                    value={data.pin}
                    onChange={(pin) => onChange({ target: { name: 'pin', value: pin } })}
                    city={data.city}
                    note={PRIVATE_NOTE}
                    error={errors.pin}
                />

                <PublicInfoFields
                    only={['startingPrice']}
                    value={data.listing}
                    onChange={(listing) => onChange({ target: { name: 'listing', value: listing } })}
                    errors={errors.listing}
                />

                <hr className="border-slate-100" />

                {/* ── Languages ── */}
                <div className="space-y-4">
                    <div className="flex items-baseline gap-2 mb-2 text-slate-400">
                        <Languages className="w-5 h-5 shrink-0" />
                        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-700">Expertise</h3>
                    </div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Languages Spoken *</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {COMMON_LANGUAGES.map(lang => {
                            const isChecked = (data.languages || []).includes(lang);
                            return (
                                <button
                                    key={lang}
                                    type="button"
                                    onClick={() => toggleLanguage(lang)}
                                    className={`flex items-center gap-3 p-3 rounded-xl border text-sm font-medium transition-all ${
                                        isChecked 
                                            ? 'bg-orange-50 border-orange-400 text-orange-700' 
                                            : 'bg-slate-50/50 border-slate-100 text-slate-600 hover:bg-white hover:border-orange-300'
                                    }`}
                                >
                                    <div className={`w-5 h-5 rounded flex items-center justify-center transition-all ${
                                        isChecked ? 'bg-orange-600' : 'border-2 border-slate-200 bg-white'
                                    }`}>
                                        {isChecked && <div className="w-2 h-2 bg-white rounded-full scale-110"></div>}
                                    </div>
                                    {lang}
                                </button>
                            );
                        })}
                        <button className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50 text-sm font-medium text-slate-400 hover:bg-slate-50 transition-all italic">
                            Other...
                        </button>
                    </div>
                    {errors.languages && <p className="text-xs text-red-500 font-bold mt-1">{errors.languages}</p>}
                </div>

                <hr className="border-slate-100" />

                {/* ── Credentials ── */}
                <div className="space-y-4">
                    <div className="flex items-baseline gap-2 mb-2 text-slate-400">
                        <Lock className="w-5 h-5 shrink-0" />
                        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-700">Account Credentials</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="Password"
                            name="password"
                            type="password"
                            value={data.password}
                            onChange={onChange}
                            error={errors.password}
                            required
                        />
                        <Input
                            label="Confirm Password"
                            name="confirmPassword"
                            type="password"
                            value={data.confirmPassword}
                            onChange={onChange}
                            error={errors.confirmPassword}
                            required
                        />
                    </div>
                    <p className="text-[11px] text-slate-400 font-medium px-1">Min. 8 characters, 1 uppercase letter, 1 number.</p>
                </div>
            </div>
        </div>
    );
};

export default Step1Details;
