import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import PublicInfoFields from '../../components/PublicInfoFields';
import { EMPTY_LISTING, listingErrors } from '../../../data/publicInfo';
import Footer from '../../../Components/Footer';
import { scrollToFirstError } from '../../../utils/formChecks';
import LocationPicker, { PIN_REQUIRED, PRIVATE_NOTE } from '../../../Components/LocationPicker';
import { User, Mail, Phone, MapPin, Lock, ShieldCheck, ArrowRight, Eye, EyeOff } from 'lucide-react';

const AgentOnboardingPage = () => {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        city: '',
        country: 'Pakistan',
        nationalIdNumber: '',
        pin: null, // { lat, lng } of where they work
        password: '',
        confirmPassword: '',
        listing: EMPTY_LISTING,
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validateStep1 = () => {
        const errs = {};
        const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const passwordRx = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

        if (!formData.fullName.trim()) errs.fullName = 'Full Name is required';
        if (!formData.email.trim()) errs.email = 'Email Address is required';
        else if (!emailRx.test(formData.email)) errs.email = 'Invalid email address';
        
        if (!formData.phoneNumber.trim()) errs.phoneNumber = 'Phone Number is required';
        if (!formData.city.trim()) errs.city = 'City is required';
        if (!formData.country.trim()) errs.country = 'Country is required';
        if (!formData.nationalIdNumber.trim()) errs.nationalIdNumber = 'National ID Number is required';

        if (!formData.pin) errs.pin = PIN_REQUIRED;
        const listingErrs = listingErrors(formData.listing);
        if (Object.keys(listingErrs).length) errs.listing = listingErrs;

        if (!formData.password) errs.password = 'Password is required';
        else if (!passwordRx.test(formData.password)) errs.password = 'Requires 8+ chars, 1 uppercase, 1 number';
        
        if (formData.password !== formData.confirmPassword) errs.confirmPassword = 'Passwords do not match';

        setErrors(errs);
        if (Object.keys(errs).length > 0) scrollToFirstError();
        return Object.keys(errs).length === 0;
    };

    const handleContinue = async () => {
        if (!validateStep1()) return;
        setIsSubmitting(true);
        const response = await register({
            fullName: formData.fullName,
            email: formData.email,
            password: formData.password,
            phoneNumber: formData.phoneNumber,
            city: formData.city,
            role: 'individual_agent',
            pin: formData.pin,
            listing: formData.listing,
            details: { 'National ID number': formData.nationalIdNumber, Country: formData.country },
        });
        setIsSubmitting(false);
        if (!response.success) {
            setErrors({ submit: response.message });
            scrollToFirstError();
            return;
        }

        const initialProgress = {
            personalDetails: true,
            otpVerification: true,
            visaServices: false,
            eVisaServices: false,
            travelGuide: false,
            companyVerification: false,
            documents: false,
            selectedServices: [],
            visaConfig: {},
            eVisaConfig: {},
            guideConfig: {},
            companyConfig: {},
            documentsConfig: [
                { name: 'Request Letter', status: 'Draft' },
                { name: 'Cover Letter', status: 'Draft' },
                { name: 'Authorization Letter', status: 'Draft' }
            ]
        };
        localStorage.setItem('bookooda_agent_portal_state', JSON.stringify(initialProgress));

        navigate('/dashboard/individualagent');
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans flex flex-col justify-between">
            {/* Header navbar space */}
            <div className="w-full bg-white border-b border-slate-100 py-4 px-6 sm:px-8 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                    <img src="/mainlogo.png" alt="Bookooda Logo" className="h-7 w-7 object-contain" />
                    <span className="text-lg font-black text-slate-900 tracking-tight">Bookooda</span>
                    <span className="hidden sm:inline-block px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase rounded-md tracking-wider">
                        Agent Portal
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-semibold">Need help?</span>
                    <a href="/support" className="text-xs text-indigo-600 hover:text-indigo-700 font-bold">Contact Support</a>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex items-center justify-center p-4 sm:p-8 md:p-12">
                <div className="w-full max-w-2xl bg-white border border-slate-200/60 rounded-3xl shadow-[0_15px_40px_-15px_rgba(0,0,0,0.06)] p-6 sm:p-10 transition-all duration-300">
                    
                    {/* Step Indicators */}
                    <div className="flex items-center justify-between pb-8 border-b border-slate-100 mb-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                                <User size={20} className="stroke-[2.5]" />
                            </div>
                            <div className="text-left">
                                <h3 className="text-base font-bold text-slate-800 leading-tight">
                                    Personal Details
                                </h3>
                            </div>
                        </div>

                    </div>

                    {/* Step 1: Personal Details */}
                        <div className="space-y-6 animate-fadeIn">
                            <div className="text-left">
                                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Create Agent Profile</h2>
                                <p className="text-slate-500 text-sm mt-1 leading-relaxed">
                                    Fill in your professional identity details to set up your Bookooda workspace.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6">
                                {/* Full Name */}
                                <div className="flex flex-col gap-1.5 text-left">
                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                                        <User size={13} className="text-slate-400" /> Full Name
                                    </label>
                                    <input 
                                        type="text"
                                        name="fullName"
                                        placeholder="e.g. Hassan Raza"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        className={`w-full bg-white border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none
                                            ${errors.fullName ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                    />
                                    {errors.fullName && <span className="text-[11px] text-red-500 font-semibold">{errors.fullName}</span>}
                                </div>

                                {/* Email Address */}
                                <div className="flex flex-col gap-1.5 text-left">
                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                                        <Mail size={13} className="text-slate-400" /> Email Address
                                    </label>
                                    <input 
                                        type="email"
                                        name="email"
                                        placeholder="agent@domain.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className={`w-full bg-white border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none
                                            ${errors.email ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                    />
                                    {errors.email && <span className="text-[11px] text-red-500 font-semibold">{errors.email}</span>}
                                </div>

                                {/* Phone Number */}
                                <div className="flex flex-col gap-1.5 text-left">
                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                                        <Phone size={13} className="text-slate-400" /> Phone Number
                                    </label>
                                    <input 
                                        type="tel"
                                        name="phoneNumber"
                                        placeholder="e.g. +92 300 1234567"
                                        value={formData.phoneNumber}
                                        onChange={handleChange}
                                        className={`w-full bg-white border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none
                                            ${errors.phoneNumber ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                    />
                                    {errors.phoneNumber && <span className="text-[11px] text-red-500 font-semibold">{errors.phoneNumber}</span>}
                                </div>

                                {/* City */}
                                <div className="flex flex-col gap-1.5 text-left">
                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                                        <MapPin size={13} className="text-slate-400" /> Operating City
                                    </label>
                                    <input 
                                        type="text"
                                        name="city"
                                        placeholder="e.g. Islamabad"
                                        value={formData.city}
                                        onChange={handleChange}
                                        className={`w-full bg-white border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none
                                            ${errors.city ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                    />
                                    {errors.city && <span className="text-[11px] text-red-500 font-semibold">{errors.city}</span>}
                                </div>

                                {/* Country */}
                                <div className="flex flex-col gap-1.5 text-left">
                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                                        <MapPin size={13} className="text-slate-400" /> Country
                                    </label>
                                    <input
                                        type="text"
                                        name="country"
                                        placeholder="e.g. Pakistan"
                                        value={formData.country}
                                        onChange={handleChange}
                                        className={`w-full bg-white border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none
                                            ${errors.country ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                    />
                                    {errors.country && <span className="text-[11px] text-red-500 font-semibold">{errors.country}</span>}
                                </div>

                                {/* National ID Number */}
                                <div className="flex flex-col gap-1.5 text-left">
                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                                        <ShieldCheck size={13} className="text-slate-400" /> National ID Number
                                    </label>
                                    <input
                                        type="text"
                                        name="nationalIdNumber"
                                        placeholder="e.g. 37405-1234567-1"
                                        value={formData.nationalIdNumber}
                                        onChange={handleChange}
                                        className={`w-full bg-white border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none
                                            ${errors.nationalIdNumber ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                    />
                                    {errors.nationalIdNumber && <span className="text-[11px] text-red-500 font-semibold">{errors.nationalIdNumber}</span>}
                                </div>

                                <div className="sm:col-span-2">
                                    <LocationPicker
                                        label="Where you work, on the map"
                                        value={formData.pin}
                                        onChange={(pin) => handleChange({ target: { name: 'pin', value: pin } })}
                                        city={formData.city}
                                        note={PRIVATE_NOTE}
                                        error={errors.pin}
                                    />
                                </div>

                                <div className="sm:col-span-2 border-t border-slate-100 pt-5">
                                    <PublicInfoFields
                                        value={formData.listing}
                                        onChange={(listing) => handleChange({ target: { name: 'listing', value: listing } })}
                                        errors={errors.listing}
                                    />
                                </div>

                                {/* Password */}
                                <div className="flex flex-col gap-1.5 text-left">
                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                                        <Lock size={13} className="text-slate-400" /> Password
                                    </label>
                                    <div className="relative">
                                        <input 
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            placeholder="••••••••"
                                            value={formData.password}
                                            onChange={handleChange}
                                            className={`w-full bg-white border border-slate-200 rounded-2xl pl-4 pr-12 py-3.5 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none
                                                ${errors.password ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                        />
                                        <button 
                                            type="button" 
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    {errors.password && <span className="text-[11px] text-red-500 font-semibold">{errors.password}</span>}
                                </div>

                                {/* Confirm Password */}
                                <div className="flex flex-col gap-1.5 text-left">
                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                                        <Lock size={13} className="text-slate-400" /> Confirm Password
                                    </label>
                                    <div className="relative">
                                        <input 
                                            type={showConfirmPassword ? "text" : "password"}
                                            name="confirmPassword"
                                            placeholder="••••••••"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            className={`w-full bg-white border border-slate-200 rounded-2xl pl-4 pr-12 py-3.5 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none
                                                ${errors.confirmPassword ? 'border-red-300 ring-4 ring-red-500/5' : ''}`}
                                        />
                                        <button 
                                            type="button" 
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
                                        >
                                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    {errors.confirmPassword && <span className="text-[11px] text-red-500 font-semibold">{errors.confirmPassword}</span>}
                                </div>
                            </div>

                            <p className="text-[10px] text-slate-400 text-left leading-normal pt-1">
                                By proceeding, you agree to Bookooda Agent Network Policies. Passwords must be 8+ characters, including at least 1 uppercase letter and 1 number.
                            </p>

                            {errors.submit && <p className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-2xl text-left text-sm font-semibold">{errors.submit}</p>}

                            <button
                                type="button"
                                onClick={handleContinue}
                                disabled={isSubmitting}
                                className="w-full bg-indigo-600 hover:bg-indigo-750 text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer mt-6"
                            >
                                {isSubmitting ? (
                                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <>
                                        Create account <ArrowRight size={16} />
                                    </>
                                )}
                            </button>
                        </div>

                </div>
            </div>

            <Footer />
        </div>
    );
};

export default AgentOnboardingPage;