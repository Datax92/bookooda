import React, { useState } from 'react';
import { Briefcase, FileText, Mail, Map, Check, ChevronDown, ChevronUp, Lock, Loader2, Landmark, Route, Users } from 'lucide-react';
import { agentApi } from '../../../api/agentApi';
import { GUIDE_FIELDS, missingFields, scrollToFirstError } from '../../../utils/formChecks';
import StepVisaProcess   from './forms/StepVisaProcess';
import StepVisaFiling    from './forms/StepVisaFiling';
import StepRequestLetter from './forms/StepRequestLetter';
import Step6TravelGuide  from './forms/StepTravelGuide';
import StepIndividualGuide from './forms/StepIndividualGuide';
import StepUmrah         from './forms/StepUmrah';
import StepGroupTours    from './forms/StepGroupTours';

/* ─── Service Config ──────────────────────────────────────────── */
const SERVICES = [
    {
        id: 'visa_process',
        icon: Briefcase,
        title: 'Visa Process',
        description: 'End-to-end visa application handling',
        ring: 'border-blue-500',
        bg: 'bg-blue-50/70',
        iconBg: 'bg-blue-100 text-blue-600',
        badge: 'bg-blue-600',
        labelColor: 'text-blue-700',
        component: StepVisaProcess,
        required: ['vpCountries', 'vpProcessingTime', 'vpDescription', 'vpCertificates'],
        dataKeys: ['vpCountries', 'vpProcessingTime', 'vpDescription', 'vpCertificates']
    },
    {
        id: 'visa_filing',
        icon: FileText,
        title: 'Visa Filing',
        description: 'Document preparation & submission',
        ring: 'border-violet-500',
        bg: 'bg-violet-50/70',
        iconBg: 'bg-violet-100 text-violet-600',
        badge: 'bg-violet-600',
        labelColor: 'text-violet-700',
        component: StepVisaFiling,
        required: ['vfCountries', 'vfSpecificServices', 'vfPrepTime', 'vfMethod'],
        dataKeys: ['vfCountries', 'vfSpecificServices', 'vfMethod', 'vfPrepTime']
    },
    {
        id: 'request_letter',
        icon: Mail,
        title: 'Request Letter',
        description: 'Official travel support letters',
        ring: 'border-indigo-500',
        bg: 'bg-indigo-50/70',
        iconBg: 'bg-indigo-100 text-indigo-600',
        badge: 'bg-indigo-600',
        labelColor: 'text-indigo-700',
        component: StepRequestLetter,
        required: ['rlTypes', 'rlLanguages', 'rlTurnaround'],
        dataKeys: ['rlTypes', 'rlLanguages', 'rlTurnaround']
    },
    {
        id: 'travel_guide',
        icon: Map,
        title: 'Travel Guide (Local)',
        description: 'Local destination expertise verification',
        ring: 'border-orange-400',
        bg: 'bg-orange-50/70',
        iconBg: 'bg-orange-100 text-orange-600',
        badge: 'bg-orange-500',
        labelColor: 'text-orange-900',
        component: Step6TravelGuide,
        required: ['tgRegion', 'tgLanguages', 'tgGroups', 'tgVehicle'],
        dataKeys: ['tgRegion', 'tgLanguages', 'tgVehicle', 'tgGroups']
    },
    {
        id: 'individual_guide',
        icon: Users,
        title: 'Individual Tour Guide',
        description: 'Independent travel guide verification',
        ring: 'border-rose-400',
        bg: 'bg-rose-50/70',
        iconBg: 'bg-rose-100 text-rose-600',
        badge: 'bg-rose-500',
        labelColor: 'text-rose-900',
        component: StepIndividualGuide,
        required: GUIDE_FIELDS,
        dataKeys: ['igRegion', 'igDayRange', 'igPastPlaces', 'igExperience', 'igLanguages', 'igCertificates', 'igGroupPhotos']
    },
    {
        id: 'umrah',
        icon: Landmark,
        title: 'Umrah Services',
        description: 'Religious travel & visa verification',
        ring: 'border-emerald-400',
        bg: 'bg-emerald-50/70',
        iconBg: 'bg-emerald-100 text-emerald-600',
        badge: 'bg-emerald-500',
        labelColor: 'text-emerald-900',
        component: StepUmrah,
        required: ['umrahLicenseNumber', 'umrahExperience', 'umrahLicense'],
        dataKeys: ['umrahLicenseNumber', 'umrahExperience', 'umrahLicense', 'umrahCertificates']
    },
    {
        id: 'group_tours',
        icon: Route,
        title: 'Group Tours',
        description: 'Verified tour operator & itinerary quality',
        ring: 'border-amber-400',
        bg: 'bg-amber-50/70',
        iconBg: 'bg-amber-100 text-amber-600',
        badge: 'bg-amber-500',
        labelColor: 'text-amber-900',
        component: StepGroupTours,
        required: ['gtDestinations', 'gtSpecialty', 'gtGroupSize', 'gtGuide', 'gtLicense'],
        dataKeys: ['gtDestinations', 'gtSpecialty', 'gtGroupSize', 'gtGuide', 'gtLicense', 'gtPortfolio']
    }
];

/* ─── Main Component ──────────────────────────────────────────── */
const Step6Services = ({ data, errors, onChange }) => {
    const selectedServices = Array.isArray(data.services) ? data.services : [];
    const submittedServices = Array.isArray(data.submittedServices) ? data.submittedServices : [];

    const [submittingId, setSubmittingId] = useState(null);
    const [expandedId, setExpandedId] = useState(null);
    const [checkedId, setCheckedId] = useState(null); // service whose empty fields are marked

    // Filter only those that are selected
    const activeConfigs = SERVICES.filter(s => selectedServices.includes(s.id));

    const isLocked = (serviceId) => {
        const idx = activeConfigs.findIndex(s => s.id === serviceId);
        if (idx <= 0) return false;
        // Lock if previous one isn't submitted
        return !submittedServices.includes(activeConfigs[idx - 1].id);
    };

    const handleServiceToggle = (serviceId) => {
        const isSelected = selectedServices.includes(serviceId);
        let newSelected;

        if (isSelected) {
            newSelected = selectedServices.filter(id => id !== serviceId);
            // If we're unselecting, also remove from submitted just in case
            if (submittedServices.includes(serviceId)) {
                const newSubmitted = submittedServices.filter(id => id !== serviceId);
                onChange({ target: { name: 'submittedServices', value: newSubmitted } });
            }
            if (expandedId === serviceId) setExpandedId(null);
        } else {
            newSelected = [...selectedServices, serviceId];
            // Auto-expand if it's the only one or if everything else is done
            if (!expandedId) setExpandedId(serviceId);
        }

        onChange({ target: { name: 'services', value: newSelected } });
    };

    const handleVerify = async (svc) => {
        if (Object.keys(missingFields(data, svc.required)).length > 0) {
            setCheckedId(svc.id);
            scrollToFirstError();
            return;
        }

        setSubmittingId(svc.id);

        try {
            const relevantData = Object.fromEntries(svc.dataKeys.map(k => [k, data[k]]));
            const response = await agentApi.submitService(svc.id, relevantData);

            if (response.success) {
                const newSubmitted = [...submittedServices, svc.id];
                onChange({ target: { name: 'submittedServices', value: newSubmitted } });

                // Success: Collapse and find NEXT selected service to expand
                setExpandedId(null);
                const idx = activeConfigs.findIndex(s => s.id === svc.id);
                if (idx !== -1 && idx < activeConfigs.length - 1) {
                    setExpandedId(activeConfigs[idx + 1].id);
                }
            }
        } catch (err) {
            console.error("Verification failed", err);
            alert("Verification failed. Please try again.");
        } finally {
            setSubmittingId(null);
        }
    };

    return (
        <div className="animate-fadeIn">
            <div className="mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Services & Verification</h2>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                    Select the services your agency offers. Each service requires a quick one-time verification to ensure quality standards on Bookooda.
                </p>
            </div>

            {errors.services && <p className="mb-4 text-sm font-medium text-red-600">{errors.services}</p>}

            {/* Service Grid/List */}
            <div className="space-y-4">
                {SERVICES.map((svc) => {
                    const { id, icon: Icon, title, description, ring, bg, iconBg, badge, labelColor, component: FormComponent } = svc;
                    const isSelected = selectedServices.includes(id);
                    const isSubmitted = submittedServices.includes(id);
                    const locked = isSelected && isLocked(id);
                    const isExpanded = isSelected && expandedId === id;

                    return (
                        <div
                            key={id}
                            className={`group w-full rounded-2xl border-2 transition-all duration-500 overflow-hidden ${isSelected
                                ? isSubmitted ? 'border-emerald-300 shadow-sm' : `${ring} shadow-md`
                                : 'border-slate-200 bg-white hover:border-slate-300'
                                }`}
                        >
                            {/* Card Header */}
                            <div
                                onClick={() => !isSubmitted && handleServiceToggle(id)}
                                className={`flex items-center gap-4 p-5 cursor-pointer transition-colors ${isSelected
                                    ? isSubmitted ? 'bg-emerald-50/60' : bg
                                    : 'bg-white'
                                    }`}
                            >
                                <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${isSelected
                                    ? isSubmitted ? 'bg-emerald-100 text-emerald-600' : iconBg
                                    : 'bg-slate-100 text-slate-400'
                                    }`}>
                                    <Icon size={22} />
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className={`font-bold text-base transition-colors ${isSelected
                                            ? isSubmitted ? 'text-emerald-700' : labelColor
                                            : 'text-slate-800'
                                            }`}>{title}</h3>
                                        {isSubmitted && (
                                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider rounded-full flex items-center gap-1">
                                                <Check size={10} strokeWidth={3} /> Submitted
                                            </span>
                                        )}
                                    </div>
                                    <p className={`text-xs mt-0.5 ${isSelected ? 'text-slate-600' : 'text-slate-400'}`}>
                                        {description}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    {isSelected && !isSubmitted && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setExpandedId(isExpanded ? null : id); }}
                                            disabled={locked}
                                            className={`p-2 rounded-lg transition-colors ${locked ? 'text-slate-300 opacity-50' : 'text-slate-400 hover:bg-black/5'}`}
                                        >
                                            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                        </button>
                                    )}

                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${isSubmitted
                                        ? 'bg-emerald-600'
                                        : isSelected ? badge : 'border-2 border-slate-300'
                                        }`}>
                                        {(isSelected || isSubmitted) && <Check size={13} className="text-white" />}
                                    </div>
                                </div>
                            </div>

                            {/* Service Verification Form */}
                            {isExpanded && (
                                <div className="p-5 bg-white border-t border-slate-100 animate-slideDown">
                                    {locked ? (
                                        <div className="flex flex-col items-center justify-center py-10 px-6 text-center bg-slate-50 rounded-2xl border border-dotted border-slate-300">
                                            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                                                <Lock className="text-slate-400" size={20} />
                                            </div>
                                            <h4 className="font-bold text-slate-800 mb-1">Service Locked</h4>
                                            <p className="text-sm text-slate-500 max-w-xs">
                                                Please complete verification for the previous selected service first to unlock this section.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="bg-slate-50/50 rounded-2xl p-6 border border-slate-100">
                                            <FormComponent data={data} errors={checkedId === id ? missingFields(data, svc.required) : {}} onChange={onChange} />

                                            <div className="mt-8 pt-6 border-t border-slate-200">
                                                <button
                                                    type="button"
                                                    onClick={() => handleVerify(svc)}
                                                    disabled={submittingId === svc.id}
                                                    className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold transition-all shadow-lg ${submittingId === svc.id
                                                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                                        : `bg-slate-900 text-white hover:bg-black shadow-slate-900/10`
                                                        }`}
                                                >
                                                    {submittingId === svc.id ? (
                                                        <>
                                                            <Loader2 size={18} className="animate-spin" /> Verifying...
                                                        </>
                                                    ) : (
                                                        <>Verify {title} Details</>
                                                    )}
                                                </button>
                                                <p className="text-[11px] text-slate-400 text-center mt-3">
                                                    Ensure all documents are valid before submitting.
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Step6Services;
