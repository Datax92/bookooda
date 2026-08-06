import React from 'react';
import { Shield, FileText, Info } from 'lucide-react';
import Input from '../../components/Input';

const DOC_TYPES = [
    { value: 'passport', label: 'Passport' },
    { value: 'id-card', label: 'National ID Card (CNIC)' },
    { value: 'driver-license', label: "Driver's License" },
];

const Step13Verification = ({ data, errors, onChange }) => {
    return (
        <div className="w-full animate-fadeIn">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Partner verification</h2>
                <p className="mt-1 text-sm text-gray-500">
                    To ensure trust and safety for all users, we need to verify your identity.
                </p>
            </div>

            <div className="space-y-5">
                {/* Identity */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                            <Shield size={20} className="text-blue-500" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-slate-800">Identity verification</h3>
                            <p className="text-xs text-slate-400">Must match your official documents</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <Input
                            label="Full legal name"
                            id="verify-fullname"
                            name="verifyFullName"
                            placeholder="As it appears on your ID"
                            value={data.verifyFullName || ''}
                            onChange={onChange}
                            error={errors.verifyFullName}
                            required
                            icon={
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                                </svg>
                            }
                        />

                        <Input
                            label="Phone number"
                            id="verify-phone"
                            name="verifyPhone"
                            type="tel"
                            placeholder="+92 300 0000000"
                            value={data.verifyPhone || ''}
                            onChange={onChange}
                            error={errors.verifyPhone}
                            required
                            icon={
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                                </svg>
                            }
                        />
                    </div>
                </div>

                {/* Document */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                            <FileText size={20} className="text-blue-500" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-slate-800">Document verification</h3>
                            <p className="text-xs text-slate-400">Provide a valid government-issued ID</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Document type <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="documentType"
                                value={data.documentType || ''}
                                onChange={onChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                            >
                                <option value="">Select document type</option>
                                {DOC_TYPES.map(d => (
                                    <option key={d.value} value={d.value}>{d.label}</option>
                                ))}
                            </select>
                            {errors.documentType && (
                                <p className="mt-1 text-xs text-red-500">{errors.documentType}</p>
                            )}
                        </div>

                        <Input
                            label="Document number"
                            id="verify-docnum"
                            name="documentNumber"
                            placeholder="e.g. 42201-1234567-8"
                            value={data.documentNumber || ''}
                            onChange={onChange}
                            error={errors.documentNumber}
                            required
                        />
                    </div>

                    {/* Privacy notice */}
                    <div className="mt-5 flex items-start gap-3 bg-amber-50 rounded-xl border border-amber-100 p-3">
                        <Info size={15} className="text-amber-500 mt-0.5 shrink-0" />
                        <div>
                            <p className="text-xs font-semibold text-amber-800 mb-0.5">Privacy Notice</p>
                            <p className="text-xs text-amber-700 leading-relaxed">
                                Your documents are used solely for verification and stored securely. We never share your personal information without your consent.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Validation errors */}
            {(errors.verifyFullName || errors.verifyPhone || errors.documentType || errors.documentNumber) && (
                <p className="mt-3 text-xs text-red-500">Please fill in all required fields above.</p>
            )}
        </div>
    );
};

export default Step13Verification;
