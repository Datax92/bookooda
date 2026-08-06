import React from 'react';
import Input from '../../../components/Input';
import FileUpload from '../../../components/FileUpload';
import { Landmark, FileCheck, Award, Image as ImageIcon } from 'lucide-react';

const StepUmrah = ({ data, errors, onChange }) => {
    return (
        <div className="w-full animate-fadeIn">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                    <Landmark className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Umrah Services Verification</h2>
                    <p className="mt-1 text-sm text-gray-500">Provide official details to verify your Umrah handling credentials.</p>
                </div>
            </div>

            <div className="space-y-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                
                {/* ── Official Credentials ── */}
                <div>
                    <div className="flex items-center gap-2 mb-4 text-slate-400">
                        <FileCheck className="w-5 h-5" />
                        <h3 className="text-sm font-bold uppercase tracking-wider">Official Credentials</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                        <Input
                            label="IATA / Umrah License Number"
                            name="umrahLicenseNumber"
                            placeholder="e.g. PK-12345678"
                            value={data.umrahLicenseNumber || ''}
                            onChange={onChange}
                            error={errors.umrahLicenseNumber}
                            required
                        />
                        <Input
                            label="Years of Experience in Umrah"
                            name="umrahExperience"
                            type="number"
                            placeholder="e.g. 5"
                            value={data.umrahExperience || ''}
                            onChange={onChange}
                            error={errors.umrahExperience}
                            required
                        />
                    </div>
                </div>

                <hr className="border-slate-100" />

                {/* ── Verification Documents ── */}
                <div>
                    <div className="flex items-center gap-2 mb-4 text-slate-400">
                        <ImageIcon className="w-5 h-5" />
                        <h3 className="text-sm font-bold uppercase tracking-wider">Verification Documents</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <FileUpload
                            label="IATA / Umrah License Image"
                            name="umrahLicense"
                            onChange={onChange}
                            accept=".pdf,.jpg,.jpeg,.png"
                            hint="Upload the official image of your registered license"
                            error={errors.umrahLicense}
                            required
                        />
                        <FileUpload
                            label="Additional Certifications (Optional)"
                            name="umrahCertificates"
                            onChange={onChange}
                            accept=".pdf,.jpg,.jpeg,.png"
                            hint="Upload any additional travel support certificates"
                            error={errors.umrahCertificates}
                        />
                    </div>
                </div>
                
                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                    <div className="flex gap-3">
                        <Award className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                        <p className="text-xs text-blue-700 leading-relaxed font-medium">
                            <strong>Note:</strong> Pricing, hotel lists, and transportation modes for Umrah packages are managed directly from your agent dashboard after account verification.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StepUmrah;
