import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

// Sub-components
import Step1Account from './Step1Account';
import Step2EmailVerification from './Step2EmailVerification';
import Step3Interests from './Step3Interests';
import Step4Welcome from './Step4Welcome';

const STEPS = [
    { number: 1, label: 'Account', icon: '👤' },
    { number: 2, label: 'Verify', icon: '✉️' },
    { number: 3, label: 'Interests', icon: '✨' },
    { number: 4, label: 'Welcome', icon: '🎉' },
];

const CustomerOnboardingPage = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        city: '',
        password: '',
        confirmPassword: '',
        verificationCode: '',
        interests: {
            visaProcessing: false,
            visaFiling: false,
            groupTours: false,
            umrahServices: false,
            carRentals: false,
            hotelBookings: false,
            travelGuides: false
        }
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (type === 'nested') {
            setFormData(prev => ({ ...prev, [name]: value }));
        } else if (type === 'checkbox') {
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validateStep = (step) => {
        // TEMPORARY TESTING BYPASS
        setErrors({});
        return true;

        const newErrors = {};
        if (step === 1) {
            if (!formData.fullName) newErrors.fullName = 'Full Name is required';
            if (!formData.email) newErrors.email = 'Email is required';
            if (!formData.city) newErrors.city = 'City is required';
            if (!formData.password) newErrors.password = 'Password is required';
            if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        } else if (step === 2) {
            if (!formData.verificationCode || formData.verificationCode.length < 4) {
                newErrors.verificationCode = 'Please enter a valid 6-digit code';
            }
        } else if (step === 3) {
            const hasInterests = Object.values(formData.interests).some(v => v === true);
            if (!hasInterests) newErrors.interests = 'Please select at least one interest';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep(currentStep)) {
            if (currentStep < 4) setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        const result = await register({
            fullName: formData.fullName || 'Test Customer',
            email: formData.email || `testcustomer_${Date.now()}@example.com`,
            phoneNumber: formData.phoneNumber || '+92 300 1234567',
            city: formData.city || 'Islamabad',
            password: formData.password || 'Test@1234',
            agreeTerms: true,
            role: 'customer',
            interests: formData.interests
        });
        setIsSubmitting(false);
        if (result.success) {
            setCurrentStep(4);
        } else {
            setErrors({ submit: result.message || 'Registration failed' });
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Simple Header */}
            <header className="bg-white border-b border-slate-200 py-4 px-6 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src="/mainlogo.png" alt="Logo" className="w-8 h-8" />
                        <span className="font-bold text-xl tracking-tight">Bookooda</span>
                    </div>
                    <div className="hidden sm:flex items-center gap-8">
                        {STEPS.map((s) => (
                            <div key={s.number} className={`flex items-center gap-2 ${currentStep >= s.number ? 'opacity-100' : 'opacity-40'}`}>
                               <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${currentStep === s.number ? 'bg-blue-600 text-white ring-4 ring-blue-500/20' : currentStep > s.number ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                                    {currentStep > s.number ? '✓' : s.number}
                                </div>
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">{s.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </header>

            <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-12">
                <div className="w-full max-w-xl bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden min-h-[500px] flex flex-col">
                    {/* Viewport for steps */}
                    <div className="p-8 flex-1">
                        <form onSubmit={e => e.preventDefault()} noValidate>
                            {currentStep === 1 && <Step1Account data={formData} errors={errors} onChange={handleChange} />}
                            {currentStep === 2 && <Step2EmailVerification data={formData} errors={errors} onChange={handleChange} onBack={handleBack}/>}
                            {currentStep === 3 && <Step3Interests data={formData} errors={errors} onChange={handleChange} />}
                        </form>
                        {currentStep === 4 && <Step4Welcome data={formData} />}
                    </div>

                    {/* Footer Controls */}
                    {currentStep < 4 && (
                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                            <button
                                onClick={handleBack}
                                disabled={currentStep === 1}
                                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${currentStep === 1 ? 'opacity-0 cursor-default' : 'text-slate-500 hover:bg-white hover:text-slate-900 border border-transparent hover:border-slate-200'}`}
                            >
                                Back
                            </button>
                            
                            {currentStep === 3 ? (
                                <button
                                    onClick={handleSubmit}
                                    disabled={isSubmitting}
                                    className="px-10 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-all disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Finalizing...' : 'Complete Registration'}
                                </button>
                            ) : (
                                <button
                                    onClick={handleNext}
                                    className="px-10 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-black shadow-lg shadow-black/10 transition-all"
                                >
                                    Continue
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default CustomerOnboardingPage;