import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { User, ShieldCheck, Camera, Globe, CheckCircle2 } from 'lucide-react';

// Sub-components
import Step1Details from './Step1Details';
import { GUIDE_FIELDS, missingFields, scrollToFirstError } from '../../../utils/formChecks';
import { EMPTY_LISTING } from '../../../data/publicInfo';
import { PIN_REQUIRED } from '../../../Components/LocationPicker';
import Step3Experience from '../travel/forms/StepIndividualGuide';
import Step4SocialLinks from '../travel/StepSocialLinks';

const STEPS = [
    { number: 1, label: 'Profile', icon: <User className="w-4 h-4" /> },
    { number: 3, label: 'Expertise', icon: <ShieldCheck className="w-4 h-4" /> },
    { number: 4, label: 'Social', icon: <Globe className="w-4 h-4" /> },
    { number: 5, label: 'Finish', icon: <CheckCircle2 className="w-4 h-4" /> },
];

const GuideOnboardingPage = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    const [formData, setFormData] = useState({
        // Profile
        fullName: '',
        cnicNumber: '',
        businessName: '',
        website: '',
        email: '',
        phoneNumber: '',
        city: '',
        pin: null, // { lat, lng } of where they work
        experienceYears: '',
        languages: [],
        listing: { ...EMPTY_LISTING, services: ['Tour Guide'] },
        password: '',
        confirmPassword: '',
        
        // Verification / Experience
        igRegion: [],
        igDayRange: '',
        igPastPlaces: '',
        igExperience: '',
        igLanguages: [],
        igCertificates: null,
        igGroupPhotos: null,

        // Social
        socialLinks: {
            facebook: '',
            instagram: '',
            tiktok: '',
            googleGMB: '',
            linkedin: ''
        }
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        
        let finalValue = value;
        if (type === 'checkbox') finalValue = checked;
        
        setFormData(prev => ({ 
            ...prev, 
            [name]: type === 'nested' ? value : finalValue 
        }));
        
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validateStep = (step) => {
        const newErrors = {};
        if (step === 1) {
            if (!formData.fullName) newErrors.fullName = 'Full Name is required';
            if (!formData.cnicNumber) newErrors.cnicNumber = 'CNIC is required';
            if (!formData.city) newErrors.city = 'City is required';
            if (!formData.experienceYears) newErrors.experienceYears = 'Experience required';
            if (!formData.pin) newErrors.pin = PIN_REQUIRED;
            if (!(Number(formData.listing.startingPrice) >= 1)) newErrors.listing = { startingPrice: 'Please enter your starting price' };
            if (formData.experienceYears && !(Number(formData.experienceYears) >= 1)) newErrors.experienceYears = 'Enter at least 1';
            if (!formData.email) newErrors.email = 'Email required';
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format';
            if (!formData.phoneNumber) newErrors.phoneNumber = 'Phone required';
            if (!formData.languages?.length) newErrors.languages = 'Select at least one language';
            if (!formData.password) newErrors.password = 'Password required';
            else if (!/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(formData.password)) newErrors.password = 'Requires 8+ characters, 1 uppercase, 1 number';
            if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        } else if (step === 3) {
            Object.assign(newErrors, missingFields(formData, GUIDE_FIELDS));
        }
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) scrollToFirstError();
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(currentStep === 1 ? 3 : currentStep + 1); // step 2 is kept free for the email code
        }
    };

    const handleBack = () => {
        if (currentStep > 1) setCurrentStep(currentStep === 3 ? 1 : currentStep - 1);
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        const result = await register({
            fullName: formData.fullName,
            email: formData.email,
            phoneNumber: formData.phoneNumber,
            city: formData.city,
            password: formData.password,
            role: 'individual_guide',
            pin: formData.pin,
            listing: { ...formData.listing, languages: formData.languages, years: formData.experienceYears },
            details: {
                'CNIC or passport number': formData.cnicNumber,
                'Business name': formData.businessName,
                Website: formData.website,
                Regions: formData.igRegion.join(', '),
                'Minimum days': formData.igDayRange,
                'Past places': formData.igPastPlaces,
                Experience: formData.igExperience,
                Languages: formData.igLanguages.join(', '),
                ...formData.socialLinks,
            },
            files: { Certificate: formData.igCertificates, 'Group photo': formData.igGroupPhotos },
        });
        setIsSubmitting(false);
        if (result.success) {
            setCurrentStep(5);
        } else {
            setErrors({ submit: result.message });
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <header className="bg-white border-b border-slate-200 py-4 px-6 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src="/mainlogo.png" alt="Logo" className="w-8 h-8" />
                        <span className="font-bold text-xl tracking-tight">Bookooda Guide</span>
                    </div>
                    <div className="hidden md:flex items-center gap-1">
                        {STEPS.map((s) => (
                            <div key={s.number} className="flex items-center">
                                <div className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${currentStep === s.number ? 'bg-orange-100 text-orange-700 font-bold' : currentStep > s.number ? 'text-emerald-600' : 'text-slate-400'}`}>
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${currentStep === s.number ? 'bg-orange-600 text-white' : currentStep > s.number ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                                        {currentStep > s.number ? '✓' : STEPS.indexOf(s) + 1}
                                    </div>
                                    <span className="text-xs uppercase tracking-wider">{s.label}</span>
                                </div>
                                {s.number < 5 && <div className="w-8 h-[2px] bg-slate-100 mx-1"></div>}
                            </div>
                        ))}
                    </div>
                </div>
            </header>

            <main className="flex-1 flex justify-center py-8 px-4 md:py-12">
                <div className="w-full max-w-3xl bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden flex flex-col min-h-[600px]">
                    <div className="flex-1 p-6 md:p-10 overflow-y-auto">
                        <form onSubmit={e => e.preventDefault()} noValidate>
                            {currentStep === 1 && <Step1Details data={formData} errors={errors} onChange={handleChange} />}
                            {currentStep === 3 && <Step3Experience data={formData} errors={errors} onChange={handleChange} />}
                            {currentStep === 4 && <Step4SocialLinks data={formData} errors={errors} onChange={handleChange} />}
                            {errors.submit && <p className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">{errors.submit}</p>}
                        </form>
                        {currentStep === 5 && (
                            <div className="h-full flex flex-col items-center justify-center text-center py-12 animate-fadeIn">
                                <div className="w-20 h-20 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 rotate-3 shadow-lg shadow-emerald-500/10">
                                    <CheckCircle2 className="w-10 h-10" />
                                </div>
                                <h2 className="text-3xl font-extrabold text-slate-900 mb-4">Application Submitted!</h2>
                                <p className="text-slate-500 max-w-md mx-auto mb-10 font-medium">
                                    Our team will verify your guide credentials. You'll receive an email once your profile is live.
                                </p>
                                <button onClick={() => navigate('/dashboard/agent')} className="px-10 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-black transition-all shadow-xl shadow-black/20">
                                    Go to Dashboard
                                </button>
                            </div>
                        )}
                    </div>

                    {currentStep < 5 && (
                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                            <button
                                onClick={handleBack}
                                disabled={currentStep === 1}
                                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${currentStep === 1 ? 'opacity-0' : 'text-slate-600 hover:bg-white hover:text-slate-900 border border-transparent hover:border-slate-200'}`}
                            >
                                Back
                            </button>
                            
                            {currentStep === 4 ? (
                                <button
                                    onClick={handleSubmit}
                                    disabled={isSubmitting}
                                    className="px-10 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-bold hover:bg-orange-700 shadow-lg shadow-orange-500/30 transition-all"
                                >
                                    {isSubmitting ? 'Submitting...' : 'Register as Guide'}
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

export default GuideOnboardingPage;
