import React, { useState } from 'react';
import { FiCheck, FiBriefcase, FiMapPin, FiTruck, FiArrowRight, FiArrowLeft, FiAlertCircle } from 'react-icons/fi';

const CITIES = [
    'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad',
    'Multan', 'Peshawar', 'Quetta', 'Abbottabad', 'Murree', 'Swat'
];

const BUSINESS_TYPES = [
    'Registered company',
    'Individual / freelancer',
    'Partnership firm',
    'Sole proprietorship'
];

const SERVICES = [
    { id: 'self_drive', label: 'Self Drive Rentals', desc: 'Customers pick up and drive vehicles themselves' },
    { id: 'with_driver', label: 'Chauffeur Driven Rentals', desc: 'Provide professional drivers with your rental cars' },
    { id: 'wedding_events', label: 'Wedding & Event Rentals', desc: 'Decorated high-end and luxury vehicles for ceremonies' },
    { id: 'intercity', label: 'Intercity Travels', desc: 'Long distance travel across operating cities' },
    { id: 'airport_transfer', label: 'Airport Pick & Drop', desc: 'Dedicated airport transfer shuttle services' }
];

const CompanyRegistrationWizard = ({ userEmail, onComplete }) => {
    const [step, setStep] = useState(1);
    const [businessInfo, setBusinessInfo] = useState({
        businessName: '',
        businessType: '',
        businessAddress: '',
        city: ''
    });
    const [selectedServices, setSelectedServices] = useState([]);
    const [selectedCities, setSelectedCities] = useState([]);
    const [error, setError] = useState('');

    const handleServiceToggle = (id) => {
        setSelectedServices(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
        setError('');
    };

    const handleCityToggle = (city) => {
        setSelectedCities(prev => prev.includes(city) ? prev.filter(c => c !== city) : [...prev, city]);
        setError('');
    };

    const handleNext = () => {
        if (step === 1) {
            if (!businessInfo.businessName || !businessInfo.businessType || !businessInfo.businessAddress || !businessInfo.city) {
                setError('All business profile fields are required');
                return;
            }
            setError('');
            setStep(2);
        } else if (step === 2) {
            if (selectedServices.length === 0) {
                setError('Please select at least one rental service');
                return;
            }
            setError('');
            setStep(3);
        }
    };

    const handleSubmit = () => {
        if (selectedCities.length === 0) {
            setError('Please choose at least one operational location');
            return;
        }

        const meta = {
            businessName: businessInfo.businessName,
            businessType: businessInfo.businessType,
            businessAddress: businessInfo.businessAddress,
            city: businessInfo.city,
            rentalServices: selectedServices,
            operatingCities: selectedCities,
        };

        // Save metadata and toggle registration flag
        localStorage.setItem('bookooda_onboarding_meta', JSON.stringify(meta));
        localStorage.setItem(`bookooda_company_registered_${userEmail}`, 'true');

        // Trigger callback to unlock operational dashboard
        onComplete(meta);
    };

    return (
        <div className="max-w-3xl mx-auto my-10 bg-white rounded-3xl shadow-xl border border-slate-100 p-8 animate-fadeIn">
            {/* Top Wizard Steps Bar */}
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-100">
                <div>
                    <h2 className="text-xl font-extrabold text-slate-800">Business Setup Profile</h2>
                    <p className="text-xs text-slate-400 font-medium">Configure your agency space to start operating.</p>
                </div>
                <div className="flex items-center gap-2">
                    {[1, 2, 3].map(n => (
                        <div key={n} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            step >= n ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-400'
                        }`}>
                            {step > n ? <FiCheck className="w-4 h-4" /> : n}
                        </div>
                    ))}
                </div>
            </div>

            {error && (
                <div className="mb-6 p-4 rounded-xl flex items-center gap-2.5 text-xs font-bold bg-rose-50 border border-rose-100 text-rose-600">
                    <FiAlertCircle className="w-4 h-4 shrink-0" />
                    {error}
                </div>
            )}

            {/* Step 1: Business Profile */}
            {step === 1 && (
                <div className="space-y-6">
                    <div className="flex gap-4 items-center">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                            <FiBriefcase className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-800">Corporate Details</h3>
                            <p className="text-xs text-slate-500 font-medium">Verify your legal agency name and operating type.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Business Name</label>
                            <input
                                type="text"
                                placeholder="e.g. FastWheels Car Rental"
                                value={businessInfo.businessName}
                                onChange={e => { setBusinessInfo(prev => ({ ...prev, businessName: e.target.value })); setError(''); }}
                                className="w-full h-11 px-4 rounded-xl border-2 border-slate-200 outline-none text-sm font-medium focus:border-blue-600 bg-slate-50 focus:bg-white transition-all"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Business Type</label>
                            <select
                                value={businessInfo.businessType}
                                onChange={e => { setBusinessInfo(prev => ({ ...prev, businessType: e.target.value })); setError(''); }}
                                className="w-full h-11 px-4 rounded-xl border-2 border-slate-200 outline-none text-sm font-medium focus:border-blue-600 bg-slate-50 focus:bg-white transition-all appearance-none cursor-pointer"
                            >
                                <option value="" disabled>Select Type</option>
                                {BUSINESS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Headquarters City</label>
                            <select
                                value={businessInfo.city}
                                onChange={e => { setBusinessInfo(prev => ({ ...prev, city: e.target.value })); setError(''); }}
                                className="w-full h-11 px-4 rounded-xl border-2 border-slate-200 outline-none text-sm font-medium focus:border-blue-600 bg-slate-50 focus:bg-white transition-all appearance-none cursor-pointer"
                            >
                                <option value="" disabled>Select HQ City</option>
                                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Business Address</label>
                            <input
                                type="text"
                                placeholder="Shop, Street, Area Address"
                                value={businessInfo.businessAddress}
                                onChange={e => { setBusinessInfo(prev => ({ ...prev, businessAddress: e.target.value })); setError(''); }}
                                className="w-full h-11 px-4 rounded-xl border-2 border-slate-200 outline-none text-sm font-medium focus:border-blue-600 bg-slate-50 focus:bg-white transition-all"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Step 2: Rental Services */}
            {step === 2 && (
                <div className="space-y-6">
                    <div className="flex gap-4 items-center">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                            <FiTruck className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-800">Rental Services Offered</h3>
                            <p className="text-xs text-slate-500 font-medium">Select operational services you support.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5">
                        {SERVICES.map(srv => {
                            const selected = selectedServices.includes(srv.id);
                            return (
                                <button
                                    key={srv.id}
                                    type="button"
                                    onClick={() => handleServiceToggle(srv.id)}
                                    className={`w-full p-4 rounded-2xl border-2 text-left flex items-start gap-4 transition-all ${
                                        selected ? 'border-blue-600 bg-blue-50/45' : 'border-slate-200 hover:bg-slate-50'
                                    }`}
                                >
                                    <div className={`w-5 h-5 rounded-lg border-2 mt-0.5 flex items-center justify-center shrink-0 transition-all ${
                                        selected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300'
                                    }`}>
                                        {selected && <FiCheck className="w-3.5 h-3.5" />}
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-bold text-slate-800">{srv.label}</h4>
                                        <p className="text-[11px] text-slate-500 font-medium mt-0.5">{srv.desc}</p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Step 3: Operating Cities */}
            {step === 3 && (
                <div className="space-y-6">
                    <div className="flex gap-4 items-center">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                            <FiMapPin className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-800">Operating Locations</h3>
                            <p className="text-xs text-slate-500 font-medium">Where are your cars available for customer bookings?</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {CITIES.map(city => {
                            const selected = selectedCities.includes(city);
                            return (
                                <button
                                    key={city}
                                    type="button"
                                    onClick={() => handleCityToggle(city)}
                                    className={`py-3 px-4 rounded-xl border-2 font-bold text-xs transition-all text-center flex items-center justify-center gap-2 ${
                                        selected ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                                    }`}
                                >
                                    {selected && <div className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />}
                                    {city}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Bottom Actions Row */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                <button
                    type="button"
                    onClick={() => { if (step > 1) setStep(step - 1); setError(''); }}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-extrabold border transition-all ${
                        step === 1 ? 'opacity-0 pointer-events-none' : 'border-slate-200 text-slate-600 bg-white hover:bg-slate-50'
                    }`}
                >
                    <FiArrowLeft className="w-4 h-4" /> Back
                </button>

                <button
                    type="button"
                    onClick={step === 3 ? handleSubmit : handleNext}
                    className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-200"
                >
                    {step === 3 ? 'Register Company' : 'Continue'} <FiArrowRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};

export default CompanyRegistrationWizard;
