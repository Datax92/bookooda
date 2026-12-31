import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import Footer from '../../../Components/Footer';
import { FiArrowLeft, FiArrowRight, FiCheck, FiAlertCircle } from 'react-icons/fi';

// Steps
import { PIN_REQUIRED } from '../../../Components/LocationPicker';
import Step1Account from './Step1Account';
import OtpVerification from './OtpVerification';

const TOTAL_STEPS = 2;

const STEPS = [
    { number: 1, label: 'Account' },
    { number: 2, label: 'Verify' },
];

const INITIAL_ACCOUNT = {
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    city: '',
    pin: null, // { lat, lng } of the car office
};

const CarRentalOnboardingPage = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    const [formData, setFormData] = useState({
        account: INITIAL_ACCOUNT
    });

    const handleNestedChange = (e) => {
        const { name, value, type } = e.target;
        if (name === 'account' && type === 'nested') {
            setFormData(prev => ({ ...prev, account: { ...value } }));
            setErrors({});
        }
    };

    const validateStep = (step) => {
        // The pin is always needed, also while the testing bypass below is on
        if (step === 1 && !formData.account.pin) {
            setErrors({ pin: PIN_REQUIRED });
            return false;
        }

        // TEMPORARY TESTING BYPASS
        setErrors({});
        return true;

        const newErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (step === 1) {
            const a = formData.account;
            if (!a.name?.trim())              newErrors.fullName        = 'Full Name is required';
            if (!a.email)                     newErrors.email           = 'Email is required';
            else if (!emailRegex.test(a.email)) newErrors.email         = 'Invalid email format';
            if (!a.phone?.trim())             newErrors.phone           = 'Phone number is required';
            if (!a.password)                  newErrors.password        = 'Password is required';
            else if (a.password.length < 8)   newErrors.password        = 'At least 8 characters';
            if (!a.confirmPassword)           newErrors.confirmPassword = 'Please confirm your password';
            else if (a.password !== a.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (!validateStep(currentStep)) return;
        
        if (currentStep === 2) {
            handleOtpVerify();
            return;
        }

        setCurrentStep(2);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // OTP verification transitions to dashboard registration
    const handleOtpVerify = () => {
        setIsSubmitting(true);
        setTimeout(() => {
            try {
                // TEMPORARY TESTING BYPASS
                const payload = {
                    fullName:    formData.account.name || 'Test Car Rental Owner',
                    email:       formData.account.email || `testcarrental_${Date.now()}@example.com`,
                    phoneNumber: formData.account.phone || '+92 300 1234567',
                    city:        formData.account.city || 'Islamabad',
                    latitude:    formData.account.pin?.lat,
                    longitude:   formData.account.pin?.lng,
                    password:    formData.account.password || 'Test@1234',
                    role:        'car_rental',
                };
                const result = register(payload);
                if (!result.success) {
                    setErrors({ submit: result.message || 'Registration failed.' });
                    setIsSubmitting(false);
                    return;
                }
                
                // Initialize company status as false in localStorage for this specific user
                localStorage.setItem(`bookooda_company_registered_${payload.email}`, 'false');
                
                // Route to B2B agent dashboard
                navigate('/car-rental/dashboard');
            } catch {
                setErrors({ submit: 'Something went wrong. Please try again.' });
            } finally {
                setIsSubmitting(false);
            }
        }, 800);
    };

    const renderStep = () => {
        switch (currentStep) {
            case 1: return <Step1Account data={formData} errors={errors} onChange={handleNestedChange} />;
            case 2: return (
                <OtpVerification
                    email={formData.account.email}
                    phone={formData.account.phone}
                    onVerify={handleOtpVerify}
                    onBack={() => { setCurrentStep(1); setErrors({}); }}
                    isSubmitting={isSubmitting}
                />
            );
            default: return null;
        }
    };

    return (
        <div className="min-h-screen flex flex-col font-sans bg-white">

            {/* ── Top Navigation Bar ── */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between shadow-sm">
                
                {/* Left: Original Brand Logo and Name */}
                <div className="flex items-center gap-3">
                    <img
                        src="/mainlogo.png"
                        alt="Bookooda Logo"
                        className="h-10 w-auto object-contain"
                    />
                    <div className="flex flex-col">
                        <span className="font-black text-[18px] tracking-tight leading-none text-blue-600" style={{ fontFamily: 'Poppins, sans-serif' }}>
                            Book<span className="text-orange-500">ooda</span>
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Car Partner Signup</span>
                    </div>
                </div>

                {/* Right: Exit */}
                <button
                    onClick={() => navigate('/auth')}
                    className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-900 transition-colors group px-3 py-1.5 rounded-xl hover:bg-slate-50"
                >
                    <FiArrowLeft className="w-3 h-3 transition-transform group-hover:-translate-x-0.5" />
                    Exit Setup
                </button>
            </div>

            {/* ── Main Content Area ── */}
            <div className="flex-1 w-full max-w-xl mx-auto px-5 py-10 flex flex-col items-center">
                
                {/* ── Centered Numbered Step Circles (Above the form) ── */}
                <div className="flex items-center justify-center mb-10 w-full">
                    {STEPS.map((step, index) => {
                        const isActive    = currentStep === step.number;
                        const isCompleted = currentStep > step.number;
                        const isLast      = index === STEPS.length - 1;
                        return (
                            <React.Fragment key={step.number}>
                                <div className="flex flex-col items-center">
                                    <div
                                        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300
                                            ${isCompleted
                                                ? 'bg-blue-600 text-white'
                                                : isActive
                                                    ? 'bg-blue-600 text-white ring-4 ring-blue-100 shadow-md'
                                                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                                            }`}
                                    >
                                        {isCompleted
                                            ? <FiCheck className="w-4 h-4" />
                                            : step.number}
                                    </div>
                                </div>
                                {!isLast && (
                                    <div
                                        className={`w-16 h-[2px] mx-2 transition-all duration-500
                                            ${isCompleted ? 'bg-blue-600' : 'bg-slate-200'}`}
                                    />
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>

                {/* ── Form Card ── */}
                <div className="w-full">
                    {/* Submit error */}
                    {errors.submit && (
                        <div className="mb-5 p-3 rounded-xl flex items-center gap-2 text-sm font-medium bg-red-50 border border-red-200 text-red-600 w-full">
                            <FiAlertCircle className="w-4 h-4 shrink-0" />
                            {errors.submit}
                        </div>
                    )}

                    {/* Step content */}
                    {/* TEMPORARY TESTING BYPASS */}
                    <div className="w-full">
                        {renderStep()}
                    </div>

                    {/* ── Navigation Buttons (hidden on OTP step) ── */}
                    {currentStep !== 2 && (
                        <div className="mt-8 flex items-center justify-end w-full">
                            <button
                                onClick={handleNext}
                                disabled={isSubmitting}
                                className="flex items-center gap-2 px-7 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-all shadow-sm shadow-blue-200 disabled:opacity-60"
                            >
                                {isSubmitting ? 'Processing...' : 'Continue'}
                                <FiArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default CarRentalOnboardingPage;
