import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import Footer from '../../../Components/Footer';
import { FiArrowLeft, FiArrowRight, FiAlertCircle } from 'react-icons/fi';

// Steps
import { PIN_REQUIRED } from '../../../Components/LocationPicker';
import { scrollToFirstError } from '../../../utils/formChecks';
import Step1Account from './Step1Account';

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
        const newErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (step === 1) {
            const a = formData.account;
            if (!a.name?.trim())              newErrors.fullName        = 'Full Name is required';
            if (!a.email)                     newErrors.email           = 'Email is required';
            else if (!emailRegex.test(a.email)) newErrors.email         = 'Invalid email format';
            if (!a.phone?.trim())             newErrors.phone           = 'Phone number is required';
            if (!a.city)                      newErrors.city            = 'City is required';
            if (!a.pin)                       newErrors.pin             = PIN_REQUIRED;
            if (!a.password)                  newErrors.password        = 'Password is required';
            else if (a.password.length < 8)   newErrors.password        = 'At least 8 characters';
            if (!a.confirmPassword)           newErrors.confirmPassword = 'Please confirm your password';
            else if (a.password !== a.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) scrollToFirstError();
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateStep(1)) return;
        const { name, email, phone, city, pin, password } = formData.account;
        setIsSubmitting(true);
        const result = await register({ fullName: name, email, phoneNumber: phone, city, pin, password, role: 'car_rental' });
        setIsSubmitting(false);
        if (!result.success) {
            setErrors({ submit: result.message });
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        localStorage.setItem(`bookooda_company_registered_${email}`, 'false');
        navigate('/car-rental/dashboard');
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
                    <div className="w-full">
                        <Step1Account data={formData} errors={errors} onChange={handleNestedChange} />
                    </div>

                    
                        <div className="mt-8 flex items-center justify-end w-full">
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="flex items-center gap-2 px-7 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-all shadow-sm shadow-blue-200 disabled:opacity-60"
                            >
                                {isSubmitting ? 'Please wait...' : 'Create account'}
                                <FiArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default CarRentalOnboardingPage;
