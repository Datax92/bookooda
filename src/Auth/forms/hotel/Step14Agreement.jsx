import React from 'react';
import { FileText, CheckCircle, Shield } from 'lucide-react';

const AGREEMENTS = [
    {
        id: 'agreedToTerms',
        icon: FileText,
        title: 'Terms & Conditions',
        body: `By proceeding, you confirm that you are authorized to list this property and that all information provided is accurate. You agree to comply with Bookooda's policies and procedures. You understand that your property will be reviewed before appearing on our platform. You acknowledge that you are responsible for maintaining accurate availability and pricing information. You agree to provide excellent customer service to guests and resolve any issues promptly. Violation of these terms may result in removal of your listing.`,
        checkLabel: 'I agree to the Terms & Conditions',
    },
    {
        id: 'agreedToPrivacy',
        icon: Shield,
        title: 'Privacy Policy',
        body: `Your privacy is important to us. We collect information to provide and improve our services. This includes personal information you provide during registration and property listing. We may share information with third parties only as necessary to provide our services, such as payment processing or communication with guests. We implement robust security measures to protect your data. You have the right to access, correct, or delete your personal information at any time.`,
        checkLabel: 'I agree to the Privacy Policy',
    },
    {
        id: 'agreedToPolicies',
        icon: CheckCircle,
        title: 'Property Policies',
        body: `As a property partner, you agree to maintain high standards of hospitality. This includes providing accurate descriptions, clean accommodations, and safe facilities. You commit to honouring all confirmed reservations and communicating professionally with guests. You are responsible for collecting and remitting applicable taxes. You agree to maintain proper insurance coverage for your property and respond to guest inquiries within 24 hours.`,
        checkLabel: 'I agree to the Property Policies',
    },
];

const Step14Agreement = ({ data, errors, onChange }) => {
    const allChecked = AGREEMENTS.every(a => data[a.id]);

    return (
        <div className="w-full animate-fadeIn">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Final agreements</h2>
                <p className="mt-1 text-sm text-gray-500">
                    Please review and accept the following to complete your listing.
                </p>
            </div>

            <div className="space-y-4">
                {AGREEMENTS.map((agr) => {
                    const Icon = agr.icon;
                    const isChecked = !!data[agr.id];
                    return (
                        <div
                            key={agr.id}
                            className={`bg-white rounded-2xl border-2 transition-all duration-200 overflow-hidden
                                ${isChecked ? 'border-blue-400 shadow-sm shadow-blue-100' : 'border-slate-200'}`}
                        >
                            {/* Header */}
                            <div className="flex items-center gap-3 px-5 pt-5 pb-3">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0
                                    ${isChecked ? 'bg-blue-50' : 'bg-slate-100'}`}>
                                    <Icon size={18} className={isChecked ? 'text-blue-500' : 'text-slate-400'} />
                                </div>
                                <h3 className="font-semibold text-slate-800">{agr.title}</h3>
                            </div>

                            {/* Scrollable text */}
                            <div className="mx-5 mb-4 max-h-28 overflow-y-auto rounded-xl bg-slate-50 border border-slate-100 p-3">
                                <p className="text-xs text-slate-600 leading-relaxed">{agr.body}</p>
                            </div>

                            {/* Checkbox */}
                            <label className={`flex items-center gap-3 mx-5 mb-5 cursor-pointer group`}>
                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all
                                    ${isChecked
                                        ? 'border-blue-500 bg-blue-500'
                                        : 'border-slate-300 group-hover:border-blue-400'
                                    }`}>
                                    {isChecked && (
                                        <svg viewBox="0 0 12 12" fill="none" className="w-3 h-3">
                                            <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                </div>
                                <input
                                    type="checkbox"
                                    name={agr.id}
                                    checked={isChecked}
                                    onChange={(e) => onChange({ target: { name: agr.id, value: e.target.checked } })}
                                    className="sr-only"
                                />
                                <span className={`text-sm font-medium transition-colors
                                    ${isChecked ? 'text-blue-700' : 'text-slate-600 group-hover:text-slate-800'}`}>
                                    {agr.checkLabel}
                                </span>
                            </label>
                        </div>
                    );
                })}

                {/* Ready to submit banner */}
                <div className={`rounded-2xl border-2 p-5 flex items-start gap-4 transition-all duration-300
                    ${allChecked
                        ? 'border-emerald-400 bg-emerald-50'
                        : 'border-slate-200 bg-slate-50 opacity-60'
                    }`}>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0
                        ${allChecked ? 'bg-emerald-100' : 'bg-slate-100'}`}>
                        <CheckCircle size={18} className={allChecked ? 'text-emerald-500' : 'text-slate-300'} />
                    </div>
                    <div>
                        <p className="font-semibold text-slate-800 mb-0.5">
                            {allChecked ? 'All done — ready to submit!' : 'Accept all agreements to continue'}
                        </p>
                        <p className="text-xs text-slate-500 leading-relaxed">
                            Once submitted, our team will review your listing within 2–3 business days and notify you by email.
                        </p>
                    </div>
                </div>
            </div>

            {errors.agreements && (
                <p className="mt-3 text-xs text-red-500">{errors.agreements}</p>
            )}
        </div>
    );
};

export default Step14Agreement;
