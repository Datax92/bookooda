import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import Footer from '../../../Components/Footer';
import Step1AccountDetails from './Step1AccountDetails';
import Step2PropertyType from './Step2PropertyType';
import Step3PropertyName from './Step3PropertyName';
import Step4Address from './Step4Address';
import { PIN_REQUIRED } from '../../../Components/LocationPicker';
import Step5PropertyDetails from './Step5PropertyDetails';
import Step6Amenities from './Step6Amenities';
import Step7Services from './Step7Services';
import Step8Languages from './Step8Languages';
import Step9HouseRules from './Step9HouseRules';
import Step10Photos from './Step10Photos';
import Step11Pricing from './Step11Pricing';
import Step12Availability from './Step12Availability';
import Step13Verification from './Step13Verification';
import Step14Agreement from './Step14Agreement';
import Step6VerificationPending from './Step6VerificationPending';

const TOTAL_STEPS = 14;

const STEPS = [
    { number: 1,  label: 'Account',      icon: '👤' },
    { number: 2,  label: 'Type',         icon: '🏨' },
    { number: 3,  label: 'Name',         icon: '✏️' },
    { number: 4,  label: 'Address',      icon: '📍' },
    { number: 5,  label: 'Details',      icon: '🛏️' },
    { number: 6,  label: 'Amenities',    icon: '✨' },
    { number: 7,  label: 'Services',     icon: '🍳' },
    { number: 8,  label: 'Languages',    icon: '🌐' },
    { number: 9,  label: 'Rules',        icon: '📋' },
    { number: 10, label: 'Photos',       icon: '📸' },
    { number: 11, label: 'Pricing',      icon: '💰' },
    { number: 12, label: 'Availability', icon: '📅' },
    { number: 13, label: 'Verify',       icon: '🛡️' },
    { number: 14, label: 'Agreement',    icon: '✅' },
];

const HotelOnboardingPage = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDone, setIsDone] = useState(false);
    const [errors, setErrors] = useState({});

    const [formData, setFormData] = useState({
        // Step 1 — Account
        fullName: '', email: '', password: '', confirmPassword: '',
        // Step 2 — Property type
        propertyType: '',
        // Step 3 — Name
        propertyName: '',
        // Step 4 — Address
        address: '', aptNumber: '', country: 'Pakistan', city: '', postalCode: '', pin: null,
        // Step 5 — Details
        bedrooms: [{ id: Date.now(), name: 'Bedroom 1', beds: 1, bedType: 'Double' }],
        maxGuests: 2, bathrooms: 1, allowChildren: true, offerCots: false, propertySize: '',
        // Step 6 — Amenities
        amenities: [],
        // Step 7 — Services
        breakfast: 'no', breakfastIncluded: 'included', breakfastCost: '',
        breakfastTypes: [], parking: 'no', parkingCost: '', parkingUnit: 'per-day',
        parkingReservation: 'no', parkingLocation: 'on-site', parkingType: 'private',
        // Step 8 — Languages
        languages: [],
        // Step 9 — House rules
        smokingAllowed: false, partiesAllowed: false, petsAllowed: 'no',
        checkInFrom: '15:00', checkInUntil: '23:00', checkOutFrom: '08:00', checkOutUntil: '11:00',
        // Step 10 — Photos
        images: [],
        // Step 11 — Pricing
        pricePerNight: '', discountEnabled: true,
        // Step 12 — Availability
        blockedDates: [],
        // Step 13 — Verification
        verifyFullName: '', verifyPhone: '', documentType: '', documentNumber: '',
        // Step 14 — Agreement
        agreedToTerms: false, agreedToPrivacy: false, agreedToPolicies: false,
    });

    /* ── Generic change handler ── */
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    /* ── Per-step validation ── */
    const validateStep = (step) => {
        // The pin is always needed, also while the testing bypass below is on
        if (step === 4 && !formData.pin) {
            setErrors({ pin: PIN_REQUIRED });
            return false;
        }

        // TEMPORARY TESTING BYPASS
        return true;

        const newErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        switch (step) {
            case 1:
                if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
                if (!formData.email) newErrors.email = 'Email is required';
                else if (!emailRegex.test(formData.email)) newErrors.email = 'Invalid email format';
                if (!formData.password) newErrors.password = 'Password is required';
                else if (formData.password.length < 8) newErrors.password = 'Minimum 8 characters';
                if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm password';
                else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
                break;
            case 2:
                if (!formData.propertyType) newErrors.propertyType = 'Please select a property type';
                break;
            case 3:
                if (!formData.propertyName?.trim() || formData.propertyName.trim().length < 3)
                    newErrors.propertyName = 'Property name must be at least 3 characters';
                break;
            case 4:
                if (!formData.address?.trim()) newErrors.address = 'Street address is required';
                if (!formData.city?.trim()) newErrors.city = 'City is required';
                if (!formData.pin) newErrors.pin = PIN_REQUIRED;
                break;
            case 5: break; // optional details
            case 6: break; // amenities optional
            case 7: break; // services optional
            case 8:
                if (!formData.languages?.length) newErrors.languages = 'Please select at least one language';
                break;
            case 9: break; // house rules have defaults
            case 10:
                if (!formData.images || formData.images.length < 5)
                    newErrors.images = 'Please upload at least 5 photos';
                break;
            case 11:
                if (!formData.pricePerNight || Number(formData.pricePerNight) <= 0)
                    newErrors.pricePerNight = 'Please enter a valid price';
                break;
            case 12: break; // calendar is optional
            case 13:
                if (!formData.verifyFullName?.trim()) newErrors.verifyFullName = 'Full name is required';
                if (!formData.verifyPhone?.trim()) newErrors.verifyPhone = 'Phone number is required';
                if (!formData.documentType) newErrors.documentType = 'Please select a document type';
                if (!formData.documentNumber?.trim()) newErrors.documentNumber = 'Document number is required';
                break;
            case 14:
                if (!formData.agreedToTerms || !formData.agreedToPrivacy || !formData.agreedToPolicies)
                    newErrors.agreements = 'Please accept all agreements to continue';
                break;
            default: break;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (!validateStep(currentStep)) return;
        if (currentStep === TOTAL_STEPS) {
            handleSubmit();
        } else {
            setCurrentStep(prev => prev + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(prev => prev - 1);
            setErrors({});
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleSubmit = () => {
        setIsSubmitting(true);
        setTimeout(() => {
            const payload = {
                fullName: formData.fullName,
                email: formData.email,
                password: formData.password,
                role: 'hotel_provider',
                propertyType: formData.propertyType,
                propertyName: formData.propertyName,
                address: formData.address,
                city: formData.city,
                country: formData.country,
                postalCode: formData.postalCode,
                latitude: formData.pin?.lat,
                longitude: formData.pin?.lng,
                bedrooms: formData.bedrooms,
                maxGuests: formData.maxGuests,
                bathrooms: formData.bathrooms,
                amenities: formData.amenities,
                breakfast: formData.breakfast,
                parking: formData.parking,
                languages: formData.languages,
                smokingAllowed: formData.smokingAllowed,
                partiesAllowed: formData.partiesAllowed,
                petsAllowed: formData.petsAllowed,
                checkIn: { from: formData.checkInFrom, until: formData.checkInUntil },
                checkOut: { from: formData.checkOutFrom, until: formData.checkOutUntil },
                images: formData.images,
                pricePerNight: Number(formData.pricePerNight),
                discountEnabled: formData.discountEnabled,
                blockedDates: formData.blockedDates,
                verifyFullName: formData.verifyFullName,
                verifyPhone: formData.verifyPhone,
                documentType: formData.documentType,
                documentNumber: formData.documentNumber,
            };

            const result = register(payload);
            setIsSubmitting(false);

            if (result.success) {
                setIsDone(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                setErrors({ submit: result.message || 'Registration failed. Please try again.' });
            }
        }, 1000);
    };

    const renderStep = () => {
        if (isDone) return <Step6VerificationPending />;
        switch (currentStep) {
            case 1:  return <Step1AccountDetails data={formData} errors={errors} onChange={handleChange} />;
            case 2:  return <Step2PropertyType data={formData} errors={errors} onChange={handleChange} />;
            case 3:  return <Step3PropertyName data={formData} errors={errors} onChange={handleChange} />;
            case 4:  return <Step4Address data={formData} errors={errors} onChange={handleChange} />;
            case 5:  return <Step5PropertyDetails data={formData} errors={errors} onChange={handleChange} />;
            case 6:  return <Step6Amenities data={formData} errors={errors} onChange={handleChange} />;
            case 7:  return <Step7Services data={formData} errors={errors} onChange={handleChange} />;
            case 8:  return <Step8Languages data={formData} errors={errors} onChange={handleChange} />;
            case 9:  return <Step9HouseRules data={formData} errors={errors} onChange={handleChange} />;
            case 10: return <Step10Photos data={formData} errors={errors} onChange={handleChange} />;
            case 11: return <Step11Pricing data={formData} errors={errors} onChange={handleChange} />;
            case 12: return <Step12Availability data={formData} errors={errors} onChange={handleChange} />;
            case 13: return <Step13Verification data={formData} errors={errors} onChange={handleChange} />;
            case 14: return <Step14Agreement data={formData} errors={errors} onChange={handleChange} />;
            default: return null;
        }
    };

    return (
        <div className="min-h-screen w-full bg-slate-50 font-sans selection:bg-blue-200 flex flex-col">

            {/* ── Top Nav ── */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-3">
                            <img src="/mainlogo.png" alt="Bookooda Logo" className="h-8 w-8 object-contain" />
                            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Bookooda</h1>
                            {!isDone && (
                                <span className="hidden sm:inline-flex ml-3 px-3 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded-full border border-blue-100">
                                    Property Setup
                                </span>
                            )}
                        </div>
                        {!isDone && (
                            <button
                                onClick={() => navigate('/auth')}
                                className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors group px-3 py-2 rounded-lg hover:bg-slate-100"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 transition-transform group-hover:-translate-x-0.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                                </svg>
                                Exit Setup
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Progress ── */}
            {!isDone && (
                <div className="bg-white border-b border-slate-100">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                        {/* Step dots — only show a sliding window of 7 on mobile */}
                        <div className="flex items-center justify-between overflow-x-auto pb-1">
                            {STEPS.map((step, index) => {
                                const isActive = currentStep === step.number;
                                const isCompleted = currentStep > step.number;
                                const isLast = index === STEPS.length - 1;
                                return (
                                    <React.Fragment key={step.number}>
                                        <div className="flex flex-col items-center relative z-10 shrink-0">
                                            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300
                                                ${isCompleted
                                                    ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200'
                                                    : isActive
                                                        ? 'bg-white border-blue-600 text-blue-600 shadow-[0_0_0_4px_rgba(59,130,246,0.12)]'
                                                        : 'bg-slate-100 border-slate-200 text-slate-400'
                                                }`}>
                                                {isCompleted ? (
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                                        <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                                                    </svg>
                                                ) : (
                                                    <span className="text-[10px]">{step.icon}</span>
                                                )}
                                            </div>
                                            <span className={`mt-1 text-[9px] sm:text-[10px] font-semibold transition-colors whitespace-nowrap
                                                ${isActive || isCompleted ? 'text-blue-600' : 'text-slate-400'}`}>
                                                {step.label}
                                            </span>
                                        </div>
                                        {!isLast && (
                                            <div className="flex-1 mx-1 mt-[-18px] min-w-[8px]">
                                                <div className="h-[2px] w-full bg-slate-200 rounded-full overflow-hidden">
                                                    <div className={`h-full bg-blue-600 rounded-full transition-all duration-500 ${isCompleted ? 'w-full' : 'w-0'}`} />
                                                </div>
                                            </div>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>

                        {/* Progress bar */}
                        <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                            <span className="font-medium">Step {currentStep} of {TOTAL_STEPS}</span>
                            <span className="font-medium">{Math.round((currentStep / TOTAL_STEPS) * 100)}% Complete</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500 ease-in-out"
                                style={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* ── Main Content ── */}
            <div className="flex-1">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
                    <div className={`bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-slate-100 transition-all duration-300
                        ${isDone ? 'p-8 sm:p-12' : 'p-6 sm:p-10'}`}>
                        {renderStep()}

                        {errors.submit && (
                            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                                <p className="text-sm text-red-600">{errors.submit}</p>
                            </div>
                        )}
                    </div>

                    {/* Navigation buttons */}
                    {!isDone && (
                        <div className="mt-6">
                            <div className="bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-slate-100 p-4 sm:p-5">
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        {currentStep > 1 ? (
                                            <button
                                                type="button"
                                                onClick={handleBack}
                                                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                                                </svg>
                                                Back
                                            </button>
                                        ) : (
                                            <div className="hidden sm:flex items-center gap-2.5 text-sm text-slate-400">
                                                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-emerald-500">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                                                    </svg>
                                                </div>
                                                <span className="font-medium">Your data is secure</span>
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleNext}
                                        disabled={isSubmitting}
                                        className="inline-flex items-center gap-2.5 px-7 sm:px-10 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                </svg>
                                                Processing...
                                            </>
                                        ) : currentStep === TOTAL_STEPS ? (
                                            <>
                                                Submit Property
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                </svg>
                                            </>
                                        ) : (
                                            <>
                                                Continue
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                                </svg>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Sign-in + help row */}
                            <div className="flex items-center justify-between mt-4 px-2">
                                {currentStep === 1 ? (
                                    <p className="text-sm text-gray-500">
                                        Already have an account?{' '}
                                        <button
                                            type="button"
                                            onClick={() => navigate('/auth', { state: { role: 'hotel_provider', mode: 'login' } })}
                                            className="font-semibold text-blue-600 hover:text-blue-500 hover:underline transition-all"
                                        >
                                            Sign in
                                        </button>
                                    </p>
                                ) : <div />}
                                <p className="text-xs text-slate-400">
                                    Need help?{' '}
                                    <a href="mailto:support@bookooda.com" className="text-blue-500 hover:underline font-medium">
                                        Contact us
                                    </a>
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default HotelOnboardingPage;
