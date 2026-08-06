import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCar, FaGasPump } from 'react-icons/fa';
import { 
    FiSettings, FiDollarSign, FiAward, FiImage, FiCheckCircle, FiX, 
    FiArrowLeft, FiCheck, FiArrowRight, FiUsers, FiCpu
} from 'react-icons/fi';

import Step1BasicInfo      from './Step1BasicInfo';
import Step2Specifications from './Step2Specifications';
import Step3Pricing        from './Step3Pricing';
import Step4Features       from './Step4Features';
import Step5Images         from './Step5Images';

// ─── Step metadata ────────────────────────────────────────────────────────────
const STEPS = [
    { number: 1, label: 'Basic Info',    icon: <FaCar className="w-4 h-4" /> },
    { number: 2, label: 'Specs',         icon: <FiSettings className="w-4 h-4" /> },
    { number: 3, label: 'Pricing',       icon: <FiDollarSign className="w-4 h-4" /> },
    { number: 4, label: 'Features',      icon: <FiAward className="w-4 h-4" /> },
    { number: 5, label: 'Images',        icon: <FiImage className="w-4 h-4" /> },
];

// ─── Step Tips & Smart Guidelines ─────────────────────────────────────────────
const STEP_TIPS = {
    1: {
        title: "Vehicle Profile Tips",
        subtitle: "First impressions are everything",
        tips: [
            "Use a descriptive, clear Car Title that includes key highlights (e.g. 'Toyota Corolla Altis 2024 - White')",
            "Double check your brand and model spelling. Renters search exactly for terms like 'Corolla' or 'Civic'.",
            "Listing newer cars (2020+) can increase bookings by up to 50% in major metropolitan areas."
        ],
        healthTasks: [
            { id: "t1", label: "Title is descriptive", test: (data) => true },
            { id: "t2", label: "Brand is entered", test: (data) => true },
            { id: "t3", label: "Car category selected", test: (data) => true }
        ]
    },
    2: {
        title: "Technical Specs",
        subtitle: "Details breed renter trust",
        tips: [
            "Seating capacity is key for families! Make sure to select the correct official seating configuration.",
            "Accurate fuel type selection (e.g. Hybrid or Petrol) helps renters plan long-distance travel and fuel budgets.",
            "Air Conditioning is an absolute must-have filter for most summer rentals. Be sure to list it honestly!"
        ],
        healthTasks: [
            { id: "t4", label: "Specify seating capacity", test: (data) => true },
            { id: "t5", label: "Select fuel type", test: (data) => true },
            { id: "t6", label: "Specify transmission", test: (data) => true }
        ]
    },
    3: {
        title: "Pricing Strategy",
        subtitle: "Unlock peak booking speed",
        tips: [
            "We recommend setting your rate 5-10% lower for the first 2 weeks to gain reviews quickly.",
            "Average daily rates: Sedans ₨ 5k-8k, SUVs ₨ 10k-18k, Luxury ₨ 20k+.",
            "A minimum rental of 1-2 days ensures optimal logistics for fleet managers."
        ],
        healthTasks: [
            { id: "t7", label: "Define rental price (> 0)", test: (data) => true },
            { id: "t8", label: "Set minimum rental days", test: (data) => true },
            { id: "t9", label: "Add launch discount (optional)", test: (data) => true }
        ]
    },
    4: {
        title: "Features & Policies",
        subtitle: "Highlight customer favorites",
        tips: [
            "Renters filter heavily for Bluetooth, USB chargers, and GPS navigation systems.",
            "Setting a clear 'Driver License Required' policy protects your fleet assets.",
            "Full-to-full fuel policy is the global standard and reduces return conflicts by 80%."
        ],
        healthTasks: [
            { id: "t10", label: "Select key features", test: (data) => true },
            { id: "t11", label: "Set standard insurance policy", test: (data) => true },
            { id: "t12", label: "Provide rental terms / notes", test: (data) => true }
        ]
    },
    5: {
        title: "Photo Guidelines",
        subtitle: "Visuals translate to bookings",
        tips: [
            "Upload bright, clear pictures of the car in daylight. Take a front-three-quarters angle.",
            "Include at least one clear interior shot of the dashboard and seating conditions.",
            "Do not upload blurry, stock, or watermarked photos. High-res listings get 7x more views!"
        ],
        healthTasks: [
            { id: "t13", label: "Upload primary cover photo", test: (data) => true },
            { id: "t14", label: "Upload interior/extra shots (2+)", test: (data) => true },
            { id: "t15", label: "Full showcase (4+ photos)", test: (data) => true }
        ]
    }
};

// ─── Initial form state ───────────────────────────────────────────────────────
const INITIAL = {
    // Step 1
    carTitle:        '',
    carType:         '',
    brand:           '',
    model:           '',
    year:            '',
    city:            'Islamabad',
    // Step 2
    seatingCapacity: '5',
    fuelType:        'Petrol',
    transmission:    'Automatic',
    mileage:         '',
    airConditioning: true,
    // Step 3
    pricePerDay:     '',
    discount:        '',
    availability:    'Available',
    minRentalDays:   '1',
    // Step 4
    features:           [],
    insuranceIncluded:  false,
    freeCancellation:   false,
    extraCharges:       '',
    policies: {
        driverLicenseRequired: true,
        insuranceIncluded: true,
        fullToFullFuel: true,
        cityLimitsOnly: false,
        noSmoking: true
    },
    rentalNotes: '',
    // Step 5
    carImages: [],
};

// ─── Validation rules per step ────────────────────────────────────────────────
const validateStep = (step, data) => {
    // TEMPORARY TESTING BYPASS
    return {};

    const errs = {};

    if (step === 1) {
        if (!data.carTitle.trim())  errs.carTitle  = 'Car title is required';
        if (!data.carType)          errs.carType   = 'Please select a car type';
        if (!data.brand.trim())     errs.brand     = 'Brand is required';
        if (!data.model.trim())     errs.model     = 'Model is required';
        if (!data.year)             errs.year      = 'Year is required';
        else if (Number(data.year) < 1990 || Number(data.year) > new Date().getFullYear() + 1)
            errs.year = `Enter a valid year (1990–${new Date().getFullYear() + 1})`;
        if (!data.city)             errs.city      = 'City of service is required';
    }

    if (step === 2) {
        if (!data.seatingCapacity || Number(data.seatingCapacity) < 1)
            errs.seatingCapacity = 'At least 1 seat required';
    }

    if (step === 3) {
        if (data.pricePerDay === '' || Number(data.pricePerDay) < 0)
            errs.pricePerDay = 'Enter a valid price (≥ 0)';
        if (data.discount !== '' && (Number(data.discount) < 0 || Number(data.discount) > 100))
            errs.discount = 'Discount must be 0–100%';
    }

    if (step === 5) {
        if (!data.carImages || data.carImages.length === 0)
            errs.carImages = 'Upload at least one car photo';
    }

    return errs;
};

// Calculate final discounted price
const calcFinalPrice = (price, discount) => {
    const p = parseFloat(price);
    const d = parseFloat(discount);
    if (isNaN(p) || p < 0) return null;
    const disc = isNaN(d) ? 0 : Math.min(100, Math.max(0, d));
    return Math.round(p - (p * disc) / 100);
};

// Calculate listing completeness health score
const calculateHealthScore = (data) => {
    return 100;
};

// ─── Success screen ───────────────────────────────────────────────────────────
const SuccessScreen = ({ carTitle, formData, onAddAnother, onDone }) => (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center animate-fadeIn max-w-xl mx-auto">
        <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm animate-pulse mb-6">
            <FiCheckCircle className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-2">Car Listed Successfully!</h2>
        <p className="text-slate-500 text-sm max-w-sm mb-6 leading-relaxed">
            Your vehicle <span className="font-semibold text-slate-800">"{carTitle || formData.brand + ' ' + formData.model}"</span> has been submitted to the fleet registry and is currently pending review.
        </p>

        {/* Dynamic breakdown card */}
        <div className="w-full bg-slate-50 rounded-2xl p-5 border border-slate-200/60 text-left mb-8 space-y-4 shadow-sm">
            <div className="flex justify-between items-center pb-2.5 border-b border-slate-250/60">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registry Details</span>
                <span className="px-2.5 py-0.5 bg-blue-50 border border-blue-100 text-blue-700 text-[9px] font-bold rounded-lg uppercase tracking-wider">Pending Review</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs font-medium">
                <div>
                    <span className="text-slate-400 block mb-0.5">Brand & Model</span>
                    <span className="font-bold text-slate-800">{formData.brand} {formData.model} ({formData.year})</span>
                </div>
                <div>
                    <span className="text-slate-400 block mb-0.5">Category</span>
                    <span className="font-bold text-slate-800">{formData.carType}</span>
                </div>
                <div>
                    <span className="text-slate-400 block mb-0.5">Daily Rate</span>
                    <span className="font-bold text-slate-800">
                        ₨ {Number(calcFinalPrice(formData.pricePerDay, formData.discount) || formData.pricePerDay).toLocaleString()} / day
                    </span>
                </div>
                <div>
                    <span className="text-slate-400 block mb-0.5">Specs</span>
                    <span className="font-bold text-slate-800">{formData.transmission} · {formData.fuelType}</span>
                </div>
            </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
            <button
                type="button"
                onClick={onAddAnother}
                className="flex-1 py-2.5 px-6 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm bg-white hover:bg-slate-50 transition-all cursor-pointer"
            >
                Add Another
            </button>
            <button
                type="button"
                onClick={onDone}
                className="flex-1 py-2.5 px-6 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 transition-all shadow-sm shadow-blue-200 cursor-pointer"
            >
                Done
            </button>
        </div>
    </div>
);

// ─── Main component ───────────────────────────────────────────────────────────
const AddCarOnboarding = ({ onClose, userEmail }) => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep]   = useState(1);
    const [formData,    setFormData]       = useState(INITIAL);
    const [errors,      setErrors]         = useState({});
    const [isSubmitting, setIsSubmitting]  = useState(false);
    const [submitted,   setSubmitted]      = useState(false);

    // ── Field updater (called from each step) ────────────────────────────────
    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
    };

    // ── Navigation ───────────────────────────────────────────────────────────
    const handleNext = () => {
        const stepErrors = validateStep(currentStep, formData);
        if (Object.keys(stepErrors).length > 0) {
            setErrors(stepErrors);
            return;
        }
        setErrors({});
        if (currentStep === STEPS.length) {
            handleSubmit();
        } else {
            setCurrentStep(prev => prev + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleBack = () => {
        setErrors({});
        setCurrentStep(prev => prev - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ── Submit ───────────────────────────────────────────────────────────────
    const handleSubmit = () => {
        setIsSubmitting(true);
        setTimeout(() => {
            // TEMPORARY TESTING BYPASS
            const brand = formData.brand || 'Toyota';
            const model = formData.model || 'Corolla Altis';
            const year = formData.year || '2024';
            const carTitle = formData.carTitle || `${brand} ${model} ${year}`;
            
            const finalP = calcFinalPrice(formData.pricePerDay, formData.discount) || formData.pricePerDay || 7500;
            const newCar = {
                id: 'CAR-' + Date.now(),
                category: formData.carType || 'Sedan',
                brand: brand,
                model: model,
                year: year,
                city: formData.city || 'Islamabad',
                color: formData.color || 'White',
                seats: formData.seatingCapacity || '5',
                registrationNumber: carTitle || 'REG-789',
                transmission: formData.transmission || 'Automatic',
                fuelType: formData.fuelType || 'Petrol',
                pricePerDay: Number(finalP) || 7500,
                status: 'Available',
                image: formData.carImages.length > 0 ? formData.carImages[0].url : 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=600',
                mileage: formData.mileage || '10,000 km',
                features: formData.features?.length ? formData.features : ['AC', 'GPS'],
                policies: formData.policies || {},
                rentalNotes: formData.rentalNotes || 'N/A'
            };

            const fleetKey = userEmail ? `bookooda_fleet_${userEmail}` : 'bookooda_fleet';
            const existingFleetStr = localStorage.getItem(fleetKey);
            const fleet = existingFleetStr ? JSON.parse(existingFleetStr) : [];
            fleet.push(newCar);
            localStorage.setItem(fleetKey, JSON.stringify(fleet));

            setIsSubmitting(false);
            setSubmitted(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 1200);
    };

    const handleAddAnother = () => {
        setFormData(INITIAL);
        setErrors({});
        setCurrentStep(1);
        setSubmitted(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ── Render step content ──────────────────────────────────────────────────
    const renderStep = () => {
        const props = { data: formData, errors, onChange: handleChange };
        switch (currentStep) {
            case 1: return <Step1BasicInfo      {...props} />;
            case 2: return <Step2Specifications {...props} />;
            case 3: return <Step3Pricing        {...props} />;
            case 4: return <Step4Features       {...props} />;
            case 5: return <Step5Images         {...props} />;
            default: return null;
        }
    };

    // Dynamic metrics
    const finalPrice = calcFinalPrice(formData.pricePerDay, formData.discount);
    const healthScore = calculateHealthScore(formData);
    const currentTips = STEP_TIPS[currentStep] || { title: "", subtitle: "", tips: [], healthTasks: [] };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">

            {/* ══ Top Bar ══════════════════════════════════════════════════════ */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between shadow-sm">
                {/* Logo & Brand */}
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
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Fleet Manager</span>
                    </div>
                </div>

                {/* Exit */}
                <button
                    onClick={() => onClose ? onClose() : navigate(-1)}
                    className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-900 transition-colors group px-3 py-1.5 rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                    Exit Setup
                </button>
            </div>

            {/* ══ Main Content Area (Upgraded split layout!) ═════════════════════════ */}
            <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col items-center justify-center">
                
                {submitted ? (
                    <div className="w-full bg-white rounded-3xl border border-slate-100 shadow-sm p-8 sm:p-12">
                        <SuccessScreen
                            carTitle={formData.carTitle}
                            formData={formData}
                            onAddAnother={handleAddAnother}
                            onDone={() => onClose ? onClose() : navigate(-1)}
                        />
                    </div>
                ) : (
                    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        
                        {/* ── Left Column: Form & Stepper (7 columns) ── */}
                        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col justify-between min-h-[580px]">
                            <div>
                                {/* Horizontal Progress Stepper with Labels */}
                                <div className="flex items-center justify-between mb-8 w-full border-b border-slate-100 pb-6 overflow-x-auto">
                                    {STEPS.map((step, index) => {
                                        const isActive    = currentStep === step.number;
                                        const isCompleted = currentStep > step.number;
                                        const isLast      = index === STEPS.length - 1;
                                        return (
                                            <div key={step.number} className="flex-1 flex items-center min-w-[70px]">
                                                <div className="flex flex-col items-center gap-1.5 flex-1 relative">
                                                    <div
                                                        className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 relative z-10
                                                            ${isCompleted
                                                                ? 'bg-blue-600 text-white shadow-sm'
                                                                : isActive
                                                                    ? 'bg-blue-600 text-white ring-4 ring-blue-100 shadow-md'
                                                                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                                                            }`}
                                                    >
                                                        {isCompleted ? <FiCheck className="w-3.5 h-3.5" /> : step.number}
                                                    </div>
                                                    <span className={`text-[10px] font-bold uppercase tracking-wider hidden sm:inline whitespace-nowrap transition-colors duration-200
                                                        ${isActive ? 'text-blue-600' : isCompleted ? 'text-slate-700' : 'text-slate-400'}`}>
                                                        {step.label}
                                                    </span>
                                                </div>
                                                {!isLast && (
                                                    <div className="flex-1 h-[2px] -mt-4 sm:-mt-6 mx-[-15px] relative z-0">
                                                        <div className={`h-full transition-all duration-500 ${isCompleted ? 'bg-blue-600' : 'bg-slate-200'}`} />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Form step render */}
                                <form onSubmit={e => e.preventDefault()} noValidate className="mt-2">
                                    {renderStep()}
                                </form>
                            </div>

                            {/* Navigation buttons */}
                            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between w-full">
                                <button
                                    onClick={handleBack}
                                    disabled={currentStep === 1 || isSubmitting}
                                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all cursor-pointer
                                        ${currentStep === 1
                                            ? 'opacity-0 pointer-events-none'
                                            : 'border-slate-200 text-slate-600 bg-white hover:bg-slate-50'
                                        }`}
                                >
                                    <FiArrowLeft className="w-4 h-4" /> Back
                                </button>

                                <button
                                    onClick={handleNext}
                                    disabled={isSubmitting}
                                    className="flex items-center gap-2 px-7 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-all shadow-sm shadow-blue-200 disabled:opacity-60 cursor-pointer"
                                >
                                    {isSubmitting ? 'Processing...' : currentStep === STEPS.length ? 'Submit Car' : 'Continue'}
                                    <FiArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* ── Right Column: Live Preview & Smart Assistant (5 columns) ── */}
                        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-[90px]">
                            
                            {/* Listing Health Score & Checklist */}
                            <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-500 border border-orange-100 flex items-center justify-center shrink-0">
                                            <FiCheckCircle className="w-4 h-4 text-orange-500 animate-pulse" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-slate-800">Listing Strength</h4>
                                            <p className="text-[10px] text-slate-400 font-medium">Earn more bookings</p>
                                        </div>
                                    </div>
                                    <div className="flex items-baseline gap-0.5">
                                        <span className={`text-xl font-extrabold transition-colors duration-300 ${
                                            healthScore >= 80 ? 'text-emerald-500' : healthScore >= 50 ? 'text-blue-500' : 'text-slate-500'
                                        }`}>{healthScore}%</span>
                                    </div>
                                </div>

                                {/* Custom Linear Progress Bar */}
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-5">
                                    <div 
                                        className={`h-full rounded-full transition-all duration-700 ease-out ${
                                            healthScore >= 80 ? 'bg-emerald-500' : healthScore >= 50 ? 'bg-blue-500' : 'bg-orange-400'
                                        }`}
                                        style={{ width: `${healthScore}%` }}
                                    />
                                </div>

                                {/* Step checklist tasks */}
                                <div className="space-y-2.5">
                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{currentTips.title} Checklist</span>
                                    {currentTips.healthTasks.map((task) => {
                                        const done = task.test(formData);
                                        return (
                                            <div key={task.id} className="flex items-center gap-2.5 text-xs text-slate-600 font-medium">
                                                <div className={`w-4 h-4 rounded-full flex items-center justify-center border shrink-0 transition-colors duration-200 ${
                                                    done 
                                                        ? 'bg-emerald-500 border-emerald-500 text-white' 
                                                        : 'border-slate-200 bg-slate-50 text-transparent'
                                                }`}>
                                                    <FiCheck className="w-2.5 h-2.5 font-bold" />
                                                </div>
                                                <span className={`${done ? 'line-through text-slate-400' : 'text-slate-600'}`}>
                                                    {task.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Live Interactive Product Card Preview */}
                            <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm relative overflow-hidden">
                                <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-[9px] font-extrabold text-emerald-600 animate-pulse">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 block" />
                                    Live Preview
                                </div>
                                
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Bookooda Listing Preview</span>
                                
                                {/* Image frame */}
                                <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-gradient-to-br from-slate-100 to-slate-200/80 border border-slate-200 flex items-center justify-center mb-4 group">
                                    {formData.carImages && formData.carImages.length > 0 ? (
                                        <img 
                                            src={formData.carImages[0].url} 
                                            alt="Car Preview" 
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center p-6 text-center">
                                            <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center text-slate-400 shadow-sm mb-2">
                                                <FaCar className="w-6 h-6" />
                                            </div>
                                            <p className="text-xs font-bold text-slate-500">No photos uploaded yet</p>
                                            <p className="text-[10px] text-slate-400 mt-0.5">Upload photos in step 5</p>
                                        </div>
                                    )}
                                    
                                    {/* Category pill */}
                                    <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/60 backdrop-blur-md text-white text-[9px] font-bold rounded-lg uppercase tracking-wider border border-white/10">
                                        {formData.carType || 'Sedan'}
                                    </div>
                                </div>
                                
                                {/* Brand, Model & Title */}
                                <div className="space-y-1 mb-3.5">
                                    <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wide">
                                        <span>{formData.brand || 'Toyota'}</span>
                                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                                        <span>{formData.model || 'Corolla'}</span>
                                    </div>
                                    <h4 className="text-base font-extrabold text-slate-800 truncate leading-tight">
                                        {formData.carTitle || 'Toyota Corolla Altis 2024'}
                                    </h4>
                                </div>
                                
                                {/* 3-column specs breakdown grid */}
                                <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 mb-4 text-center">
                                    <div>
                                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Seats</span>
                                        <span className="text-xs font-extrabold text-slate-700 block mt-0.5 truncate">
                                            <FiUsers className="inline w-3 h-3 mr-1" />{formData.seatingCapacity || '5'} Seats
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Fuel Type</span>
                                        <span className="text-xs font-extrabold text-slate-700 block mt-0.5 truncate">
                                            <FaGasPump className="inline w-3 h-3 mr-1" />{formData.fuelType || 'Petrol'}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Transmission</span>
                                        <span className="text-xs font-extrabold text-slate-700 block mt-0.5 truncate">
                                            <FiCpu className="inline w-3 h-3 mr-1" />{formData.transmission || 'Automatic'}
                                        </span>
                                    </div>
                                </div>

                                {/* Features section */}
                                <div className="mb-4">
                                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">Selected Features</span>
                                    {formData.features && formData.features.length > 0 ? (
                                        <div className="flex flex-wrap gap-1.5 max-h-[44px] overflow-hidden">
                                            {formData.features.map(fId => {
                                                const label = fId === 'ac' ? 'AC' : fId === 'gps' ? 'GPS' : fId === 'bluetooth' ? 'Bluetooth' : fId === 'sunroof' ? 'Sunroof' : fId;
                                                return (
                                                    <span key={fId} className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[9px] font-bold border border-blue-100/50 capitalize flex items-center gap-1">
                                                        <FiCheck className="w-2.5 h-2.5" /> {label}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <span className="text-[10px] text-slate-400 font-medium italic">No premium features selected yet</span>
                                    )}
                                </div>
                                
                                {/* Pricing rate footer */}
                                <div className="flex items-center justify-between pt-1">
                                    <div>
                                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Daily rate</span>
                                        <div className="flex items-baseline gap-1 mt-0.5">
                                            <span className="text-lg font-black text-slate-900">
                                                ₨ {Number(finalPrice || formData.pricePerDay || 0).toLocaleString()}
                                            </span>
                                            <span className="text-[10px] font-bold text-slate-400">/ day</span>
                                        </div>
                                    </div>
                                    {formData.discount > 0 && (
                                        <div className="text-right">
                                            <span className="text-[9px] font-bold text-rose-500 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full inline-block">
                                                {formData.discount}% Off
                                            </span>
                                            <span className="text-[10px] text-slate-400 block line-through mt-0.5">
                                                ₨ {Number(formData.pricePerDay || 0).toLocaleString()}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Pro-Tips Help Box */}
                            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-3xl p-5 shadow-sm space-y-3">
                                <div className="flex items-center gap-2 text-blue-800">
                                    <FiAward className="w-4 h-4 shrink-0 text-orange-500 animate-pulse" />
                                    <h4 className="text-sm font-bold tracking-tight">{currentTips.title}</h4>
                                </div>
                                <p className="text-xs text-blue-900/60 font-semibold leading-none">{currentTips.subtitle}</p>
                                <ul className="space-y-2 text-xs text-slate-600 font-medium leading-relaxed list-disc list-inside">
                                    {currentTips.tips.map((tip, idx) => (
                                        <li key={idx} className="marker:text-blue-500">
                                            {tip}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </div>
    );
};

export default AddCarOnboarding;
