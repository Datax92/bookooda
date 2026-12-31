import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import Footer from '../../../Components/Footer';
import { PIN_REQUIRED } from '../../../Components/LocationPicker';

// Steps
import Step1AccountDetails from './Step1AccountDetails';
import Step4Details from './Step4Details';
import Step6Services from './Step6Services';
import Step5Documents from './Step5Documents';
import StepSocialLinks from './StepSocialLinks';
import Step8VerificationPending from './Step9VerificationPending';

const STEPS = [
    { number: 1, label: 'Account', icon: '👤' },
    { number: 2, label: 'Details', icon: '📋' },
    { number: 3, label: 'Services', icon: '✨' },
    { number: 4, label: 'Docs', icon: '📎' },
    { number: 5, label: 'Social', icon: '🌐' },
    { number: 6, label: 'Complete', icon: '✅' },
];

const TravelOnboardingPage = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        businessCategory: 'travel_tours',
        operatorType: 'agency', 
        pin: null, // { lat, lng } of the office
        agencyDetails: {
            agencyName: '',
            registrationNumber: '',
            ntnNumber: '',
            address: '',
            city: '',
            country: '',
            phone: '',
            website: ''
        },
        
        // Service Selection & Verification
        services: [],
        submittedServices: [],

        // Visa Process
        vpCompanyName: '',
        vpCompanyRegNumber: '',
        vpDropBox: '',
        vpCompanyAddress: '',
        vpCountries: [],
        vpProcessingTime: '',
        vpServiceFee: '',
        vpDescription: '',
        vpCertificates: null,
        vpSuccessDocs: null,

        // Visa Filing
        vfCountries: [],
        vfSpecificServices: [],
        vfMethod: '',
        vfFee: '',
        vfPrepTime: '',
        vfAppointment: false,
        vfSampleDocs: null,

        // Request Letter
        rlTypes: '',
        rlLanguages: '',
        rlTurnaround: '',
        rlPrice: '',

        // Travel Guide
        tgRegion: [],
        tgLanguages: [],
        tgVehicle: false,
        tgGroups: [],

        // Individual Tour Guide
        igRegion: [],
        igDayRange: '',
        igPastPlaces: '',
        igExperience: '',
        igLanguages: [],
        igCertificates: null,
        igGroupPhotos: null,

        // Umrah Services
        umrahLicenseNumber: '',
        umrahExperience: '',
        umrahLicense: null,
        umrahCertificates: null,

        // Group Tours
        gtDestinations: '',
        gtSpecialty: '',
        gtGroupSize: '',
        gtGuide: '',
        gtLicense: null,
        gtPortfolio: null,

        socialLinks: {
            facebook: '',
            instagram: '',
            tiktok: '',
            googleGMB: '',
            linkedin: ''
        },
        documents: {}
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateStep = (step) => {
        // The pin is always needed, also while the testing bypass below is on
        if (step === 2 && !formData.pin) {
            setErrors({ pin: PIN_REQUIRED });
            return false;
        }

        // TEMPORARY TESTING BYPASS
        setErrors({});
        return true;

        const newErrors = {};
        let isValid = true;

        if (step === 1) { // Account
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!formData.fullName.trim()) newErrors.fullName = 'Full Name is required';
            if (!formData.email) newErrors.email = 'Email is required';
            else if (!emailRegex.test(formData.email)) newErrors.email = 'Invalid email format';
            if (!formData.password || formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
            if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        } else if (step === 2) { // Agency Details
            if (!formData.agencyDetails.agencyName) newErrors.agencyDetails = { ...newErrors.agencyDetails, agencyName: 'Required' };
            if (!formData.agencyDetails.registrationNumber) newErrors.agencyDetails = { ...newErrors.agencyDetails, registrationNumber: 'Required' };
            if (!formData.agencyDetails.ntnNumber) newErrors.agencyDetails = { ...newErrors.agencyDetails, ntnNumber: 'Required' };
            if (!formData.agencyDetails.phone) newErrors.agencyDetails = { ...newErrors.agencyDetails, phone: 'Required' };
            if (!formData.agencyDetails.city) newErrors.agencyDetails = { ...newErrors.agencyDetails, city: 'Required' };
            if (!formData.agencyDetails.country) newErrors.agencyDetails = { ...newErrors.agencyDetails, country: 'Required' };
            if (!formData.agencyDetails.address) newErrors.agencyDetails = { ...newErrors.agencyDetails, address: 'Required' };
        } else if (step === 3) { // Services
            if (formData.services.length === 0) {
                newErrors.services = 'Select at least one service';
            } else {
                const unsubmitted = formData.services.filter(id => !formData.submittedServices.includes(id));
                if (unsubmitted.length > 0) {
                    newErrors.services = `Please complete verification for all selected services (${unsubmitted.length} pending)`;
                }
            }
        } else if (step === 4) { // Documents
            if (!formData.documents.registrationCertificate) newErrors.documents = { ...newErrors.documents, registrationCertificate: 'Required' };
            if (!formData.documents.ntnCertificate) newErrors.documents = { ...newErrors.documents, ntnCertificate: 'Required' };
            if (!formData.documents.ownerId) newErrors.documents = { ...newErrors.documents, ownerId: 'Required' };
        }

        if (Object.keys(newErrors).length > 0) {
            isValid = false;
            setErrors(newErrors);
        }
        return isValid;
    };

    const handleNext = async () => {
        if (validateStep(currentStep)) {
            if (currentStep === 5) {
                await handleSubmit();
            } else {
                setCurrentStep(prev => prev + 1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
    };

    const handleBack = () => {
        setCurrentStep(prev => prev - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            // TEMPORARY TESTING BYPASS
            const finalAgencyDetails = {
                agencyName: formData.agencyDetails?.agencyName || 'Test Travel Agency',
                registrationNumber: formData.agencyDetails?.registrationNumber || 'REG-123456',
                ntnNumber: formData.agencyDetails?.ntnNumber || 'NTN-789012',
                address: formData.agencyDetails?.address || 'Building 45B, Islamabad',
                city: formData.agencyDetails?.city || 'Islamabad',
                country: formData.agencyDetails?.country || 'Pakistan',
                phone: formData.agencyDetails?.phone || '+92 300 1234567',
                website: formData.agencyDetails?.website || 'www.testagency.com',
                latitude: formData.pin?.lat,
                longitude: formData.pin?.lng
            };
            const finalDocuments = {
                registrationCertificate: formData.documents?.registrationCertificate || 'registration_certificate.pdf',
                ntnCertificate: formData.documents?.ntnCertificate || 'ntn_certificate.pdf',
                ownerId: formData.documents?.ownerId || 'owner_cnic.jpg'
            };
            const finalServices = formData.services?.length ? formData.services : ['visa_process', 'travel_guide'];

            const payload = {
                account: {
                    name: formData.fullName || 'Test Operator',
                    email: formData.email || `testagency_${Date.now()}@example.com`,
                    password: formData.password || 'Test@1234'
                },
                operatorType: formData.operatorType,
                agencyDetails: finalAgencyDetails,
                documents: finalDocuments,
                services: finalServices,
                socialLinks: formData.socialLinks
            };
            
            console.log("Submitting travel provider data", payload);

            // Send data to AuthContext
            const authPayload = {
                fullName: formData.fullName || 'Test Operator',
                email: formData.email || `testagency_${Date.now()}@example.com`,
                password: formData.password || 'Test@1234',
                role: 'travel_tours',
                phoneNumber: finalAgencyDetails.phone,
                city: finalAgencyDetails.city,
                applicationData: payload
            };

            const result = register(authPayload);

            if (result.success) {
                setCurrentStep(6);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                setErrors({ submit: result.message || 'Registration failed. Please try again.' });
            }
        } catch (error) {
            console.error("Submission failed", error);
            setErrors({ submit: "Failed to submit application. Please try again." });
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStep = () => {
        switch (currentStep) {
            case 1: return <Step1AccountDetails data={formData} errors={errors} onChange={handleChange} />;
            case 2: return <Step4Details data={formData} errors={errors} onChange={handleChange} />;
            case 3: return <Step6Services data={formData} errors={errors} onChange={handleChange} />;
            case 4: return <Step5Documents data={formData} errors={errors} onChange={handleChange} />;
            case 5: return <StepSocialLinks data={formData} errors={errors} onChange={handleChange} />;
            case 6: return <Step8VerificationPending />;
            default: return null;
        }
    };

    const isDone = currentStep === 6;

    return (
        <div className="min-h-screen w-full bg-slate-50 font-sans selection:bg-blue-200 flex flex-col">

            {/* ── Top Nav ── */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-3">
                            <img src="/mainlogo.png" alt="Bookooda" className="h-8 w-8 object-contain" />
                            <span className="text-xl font-extrabold text-slate-900 tracking-tight">Bookooda</span>
                            {!isDone && (
                                <span className="hidden sm:inline-flex ml-2 px-2.5 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-full border border-blue-100">
                                    Travel Partner Setup
                                </span>
                            )}
                        </div>
                        {!isDone && (
                            <button
                                onClick={() => navigate('/auth')}
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 px-3 py-2 rounded-lg transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
                                Exit
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Progress ── */}
            {!isDone && (
                <div className="bg-white border-b border-slate-100">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                        <div className="flex items-center w-full overflow-x-auto custom-scrollbar pb-2 sm:pb-0">
                            {STEPS.map((step, idx) => {
                                const isActive    = currentStep === step.number;
                                const isCompleted = currentStep > step.number;
                                const isLast      = idx === STEPS.length - 1;
                                return (
                                    <React.Fragment key={step.number}>
                                        <div className="flex flex-col items-center shrink-0">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300 ${
                                                isCompleted ? 'bg-blue-600 border-blue-600 text-white' :
                                                isActive    ? 'bg-white border-blue-600 text-blue-600 shadow-[0_0_0_4px_rgba(59,130,246,0.12)]' :
                                                              'bg-slate-100 border-slate-200 text-slate-400'
                                            }`}>
                                                {isCompleted
                                                    ? <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" /></svg>
                                                    : <span className="text-base">{step.icon}</span>}
                                            </div>
                                            <span className={`mt-1.5 text-[11px] font-semibold whitespace-nowrap ${isActive || isCompleted ? 'text-blue-600' : 'text-slate-400'}`}>
                                                {step.label}
                                            </span>
                                        </div>
                                        {!isLast && (
                                            <div className="flex-1 mx-3 mb-5 h-0.5 min-w-[20px] sm:min-w-[40px] rounded-full bg-slate-200 overflow-hidden">
                                                <div className={`h-full bg-blue-600 transition-all duration-500 ${isCompleted ? 'w-full' : 'w-0'}`} />
                                            </div>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>
                        <div className="mt-3 flex justify-between text-xs text-slate-400 font-medium">
                            <span>Step {currentStep} of {STEPS.length - 1}</span>
                            <span>{Math.round((currentStep / (STEPS.length - 1)) * 100)}% Complete</span>
                        </div>
                        <div className="mt-1.5 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                                style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* ── Main ── */}
            <div className="flex-1 py-8 sm:py-10">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className={`bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-slate-100 ${isDone ? 'p-8 sm:p-12 border-0 bg-transparent shadow-none' : 'p-6 sm:p-10'}`}>
                        {renderStep()}
                        {errors.submit && (
                            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                                <p className="text-sm text-red-600">{errors.submit}</p>
                            </div>
                        )}
                    </div>

                    {/* ── Nav Buttons ── */}
                    {!isDone && (
                        <div className="mt-5 bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.05)] border border-slate-100 p-4 sm:p-5">
                            <div className="flex items-center justify-between">
                                <div>
                                    {currentStep > 1 ? (
                                        <button
                                            type="button"
                                            onClick={handleBack}
                                            disabled={isSubmitting}
                                            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-50"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
                                            Back
                                        </button>
                                    ) : (
                                        <div className="hidden sm:flex items-center gap-2 text-slate-400 text-sm">
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-emerald-500"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>
                                            Secure & Encrypted
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleNext}
                                    disabled={isSubmitting}
                                    className="inline-flex items-center gap-2.5 px-7 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 disabled:opacity-60 transition-all"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 12 h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                                            Processing…
                                        </>
                                    ) : currentStep === 6 ? (
                                        <>
                                            Submit Application
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                                        </>
                                    ) : (
                                        <>
                                            Continue
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
                                        </>
                                    )}
                                </button>
                            </div>

                            {currentStep === 1 && (
                                <p className="mt-4 text-center text-sm text-slate-500">
                                    Already registered?{' '}
                                    <button
                                        type="button"
                                        onClick={() => navigate('/auth', { state: { role: 'travel_tours', mode: 'login' } })}
                                        className="font-semibold text-blue-600 hover:underline"
                                    >
                                        Sign in
                                    </button>
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default TravelOnboardingPage;
