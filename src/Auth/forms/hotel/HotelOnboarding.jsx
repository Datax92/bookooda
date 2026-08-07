import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import Button from '../../components/Button';
import Step1AccountDetails from './Step1AccountDetails';
import Step2PropertyType from './Step2PropertyType';
import Step3PropertyName from './Step3PropertyName';
import Step4Address from './Step4Address';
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
    { number: 1,  label: 'Account' },
    { number: 2,  label: 'Type' },
    { number: 3,  label: 'Name' },
    { number: 4,  label: 'Address' },
    { number: 5,  label: 'Details' },
    { number: 6,  label: 'Amenities' },
    { number: 7,  label: 'Services' },
    { number: 8,  label: 'Languages' },
    { number: 9,  label: 'Rules' },
    { number: 10, label: 'Photos' },
    { number: 11, label: 'Pricing' },
    { number: 12, label: 'Calendar' },
    { number: 13, label: 'Verify' },
    { number: 14, label: 'Agreement' },
];

const HotelOnboarding = ({ onToggle }) => {
    const { register } = useAuth();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDone, setIsDone] = useState(false);
    const [errors, setErrors] = useState({});

    const [formData, setFormData] = useState({
        fullName: '', email: '', password: '', confirmPassword: '',
        propertyType: '',
        propertyName: '',
        address: '', aptNumber: '', country: 'Pakistan', city: '', postalCode: '',
        bedrooms: [{ id: Date.now(), name: 'Bedroom 1', beds: 1, bedType: 'Double' }],
        maxGuests: 2, bathrooms: 1, allowChildren: true, offerCots: false, propertySize: '',
        amenities: [],
        breakfast: 'no', breakfastIncluded: 'included', breakfastCost: '',
        breakfastTypes: [], parking: 'no', parkingCost: '', parkingUnit: 'per-day',
        parkingReservation: 'no', parkingLocation: 'on-site', parkingType: 'private',
        languages: [],
        smokingAllowed: false, partiesAllowed: false, petsAllowed: 'no',
        checkInFrom: '15:00', checkInUntil: '23:00', checkOutFrom: '08:00', checkOutUntil: '11:00',
        images: [],
        pricePerNight: '', discountEnabled: true,
        blockedDates: [],
        verifyFullName: '', verifyPhone: '', documentType: '', documentNumber: '',
        agreedToTerms: false, agreedToPrivacy: false, agreedToPolicies: false,
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validateStep = (step) => {
        // TEMPORARY TESTING BYPASS
        setErrors({});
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
                break;
            case 8:
                if (!formData.languages?.length) newErrors.languages = 'Please select at least one language';
                break;
            case 10:
                if (!formData.images || formData.images.length < 5)
                    newErrors.images = 'Please upload at least 5 photos';
                break;
            case 11:
                if (!formData.pricePerNight || Number(formData.pricePerNight) <= 0)
                    newErrors.pricePerNight = 'Please enter a valid price';
                break;
            case 12: break;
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
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(prev => prev - 1);
            setErrors({});
        }
    };

    const handleSubmit = () => {
        setIsSubmitting(true);
        setTimeout(() => {
            // TEMPORARY TESTING BYPASS
            const payload = {
                fullName: formData.fullName || 'Test Hotel Provider',
                email: formData.email || `testhotel_${Date.now()}@example.com`,
                password: formData.password || 'Test@1234',
                role: 'hotel_provider',
                propertyType: formData.propertyType || 'Hotel',
                propertyName: formData.propertyName || 'Sleek Serena Islamabad',
                address: formData.address || 'Street 55A, G-11',
                city: formData.city || 'Islamabad',
                country: formData.country || 'Pakistan',
                amenities: formData.amenities?.length ? formData.amenities : ['WiFi', 'Pool'],
                languages: formData.languages?.length ? formData.languages : ['English', 'Urdu'],
                images: formData.images?.length ? formData.images : ['mock_photo.jpg'],
                pricePerNight: Number(formData.pricePerNight) || 12000,
            };

            const result = register(payload);
            setIsSubmitting(false);

            if (result.success) {
                setIsDone(true);
            } else {
                setErrors({ submit: result.message || 'Registration failed. Please try again.' });
            }
        }, 1000);
    };

    /* ── Compact progress indicator ── */
    const ProgressIndicator = () => (
        <div className="mb-6 overflow-x-auto pb-1">
            <div className="flex items-center min-w-max">
                {STEPS.map((step, index) => {
                    const isActive = currentStep === step.number;
                    const isCompleted = currentStep > step.number;
                    const isLast = index === STEPS.length - 1;
                    return (
                        <React.Fragment key={step.number}>
                            <div className="flex flex-col items-center">
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300
                                    ${isCompleted
                                        ? 'bg-blue-600 border-blue-600 text-white'
                                        : isActive
                                            ? 'bg-white border-blue-600 text-blue-600 shadow-[0_0_0_3px_rgba(59,130,246,0.15)]'
                                            : 'bg-gray-100 border-gray-200 text-gray-400'
                                    }`}>
                                    {isCompleted ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                                            <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                                        </svg>
                                    ) : step.number}
                                </div>
                                <span className={`mt-1 text-[9px] font-medium transition-colors whitespace-nowrap
                                    ${isActive || isCompleted ? 'text-blue-600' : 'text-gray-400'}`}>
                                    {step.label}
                                </span>
                            </div>
                            {!isLast && (
                                <div className="flex-1 mx-1 mt-[-14px] min-w-[12px]">
                                    <div className="h-0.5 w-full bg-gray-200 rounded-full overflow-hidden">
                                        <div className={`h-full bg-blue-600 rounded-full transition-all duration-500 ${isCompleted ? 'w-full' : 'w-0'}`} />
                                    </div>
                                </div>
                            )}
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );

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
        <div className="w-full animate-fadeIn">
            {!isDone && <ProgressIndicator />}

            <form onSubmit={e => e.preventDefault()} noValidate>
                {renderStep()}
            </form>

            {errors.submit && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-sm text-red-600">{errors.submit}</p>
                </div>
            )}

            {!isDone && (
                <div className="flex items-center gap-3 mt-8">
                    {currentStep > 1 && (
                        <Button type="button" variant="secondary" onClick={handleBack} className="flex-1">
                            <span className="flex items-center justify-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                                </svg>
                                Back
                            </span>
                        </Button>
                    )}
                    <Button type="button" onClick={handleNext} isLoading={isSubmitting} className="flex-1">
                        <span className="flex items-center justify-center gap-2">
                            {currentStep === TOTAL_STEPS ? 'Submit Property' : 'Continue'}
                            {currentStep < TOTAL_STEPS && !isSubmitting && (
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                </svg>
                            )}
                        </span>
                    </Button>
                </div>
            )}

            {currentStep === 1 && onToggle && (
                <div className="text-center mt-6">
                    <p className="text-sm text-gray-600">
                        Already have an account?{' '}
                        <button
                            type="button"
                            onClick={onToggle}
                            className="font-semibold text-blue-600 hover:text-blue-500 hover:underline transition-all"
                        >
                            Sign in
                        </button>
                    </p>
                </div>
            )}
        </div>
    );
};

export default HotelOnboarding;
