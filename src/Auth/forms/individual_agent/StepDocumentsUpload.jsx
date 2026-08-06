import React, { useState } from 'react';
import { Check, Upload, FileText, Image, Award, Lock, BookOpen } from 'lucide-react';

const StepDocumentsUpload = ({ data, errors, onChange }) => {
    // Initial states matching the screenshot's mock uploaded documents
    const [docs, setDocs] = useState({
        cnic: {
            title: 'CNIC (front & back)',
            required: true,
            status: 'uploaded',
            files: 'cnic_hassan_front.jpg • cnic_hassan_back.jpg',
            icon: FileText
        },
        passport: {
            title: 'Passport (bio page)',
            required: true,
            status: 'uploaded',
            files: 'passport_bio.jpg',
            icon: BookOpen
        },
        dtsLicense: {
            title: 'DTS / travel agent license',
            required: false,
            status: data.dtsLicenseUploaded ? 'uploaded' : 'pending',
            hint: 'Upload if you have a license — helps with faster approval',
            files: 'dts_license_hassan.pdf',
            icon: FileText
        },
        certs: {
            title: 'Professional certificates',
            required: false,
            status: data.certsUploaded ? 'uploaded' : 'pending',
            hint: 'Any relevant travel, visa or tourism certifications',
            files: 'iata_certification.pdf',
            icon: Award
        },
        photo: {
            title: 'Profile photo',
            required: false,
            status: data.photoUploaded ? 'uploaded' : 'pending',
            hint: 'A clear headshot for your public agent profile',
            files: 'hassan_profile_pic.png',
            icon: Image
        }
    });

    const handleUploadClick = (key) => {
        // Toggle the document status to uploaded to simulate active interactive state
        setDocs(prev => {
            const current = prev[key];
            const newStatus = current.status === 'uploaded' ? 'pending' : 'uploaded';
            
            // Sync to main formData if optional ones are uploaded
            if (key === 'dtsLicense') onChange({ target: { name: 'dtsLicenseUploaded', value: newStatus === 'uploaded' } });
            if (key === 'certs') onChange({ target: { name: 'certsUploaded', value: newStatus === 'uploaded' } });
            if (key === 'photo') onChange({ target: { name: 'photoUploaded', value: newStatus === 'uploaded' } });

            return {
                ...prev,
                [key]: {
                    ...current,
                    status: newStatus
                }
            };
        });
    };

    return (
        <div className="w-full animate-fadeIn text-left">
            {/* ── Sub-header ── */}
            <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Upload your documents</h3>
                <p className="mt-1 text-sm text-slate-500 leading-normal">
                    Required docs are mandatory — optional ones speed up verification
                </p>
            </div>

            <div className="space-y-4">
                {Object.entries(docs).map(([key, doc]) => {
                    const Icon = doc.icon;
                    const isUploaded = doc.status === 'uploaded';

                    return (
                        <div
                            key={key}
                            className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 rounded-2xl border-2 transition-all duration-300 gap-4
                                ${isUploaded
                                    ? 'bg-emerald-50/20 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.02)]'
                                    : 'bg-slate-50/50 border-dashed border-slate-200 hover:border-slate-350'
                                }`}
                        >
                            {/* Doc details info */}
                            <div className="flex items-center gap-4 flex-1">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border transition-colors
                                    ${isUploaded
                                        ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                        : 'bg-white text-slate-400 border-slate-200'
                                    }`}
                                >
                                    <Icon size={22} />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h4 className={`font-bold text-sm sm:text-base leading-none
                                            ${isUploaded ? 'text-emerald-700' : 'text-slate-800'}`}
                                        >
                                            {doc.title}
                                        </h4>
                                        {!doc.required && (
                                            <span className="px-1.5 py-0.5 bg-amber-50 text-amber-700 text-[9px] font-bold uppercase tracking-wider rounded border border-amber-200">
                                                optional
                                            </span>
                                        )}
                                    </div>
                                    <p className={`text-xs mt-1.5 font-medium leading-relaxed truncate
                                        ${isUploaded ? 'text-emerald-600' : 'text-slate-450'}`}
                                    >
                                        {isUploaded
                                            ? `${doc.files} — uploaded`
                                            : doc.hint
                                        }
                                    </p>
                                </div>
                            </div>

                            {/* CTA button */}
                            <div className="shrink-0 self-end sm:self-center">
                                {isUploaded ? (
                                    <button
                                        type="button"
                                        onClick={() => handleUploadClick(key)}
                                        className="px-3.5 py-1.5 border border-slate-200 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:border-slate-305 rounded-xl transition-all cursor-pointer select-none bg-white"
                                    >
                                        Replace
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => handleUploadClick(key)}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition-all cursor-pointer select-none shadow-sm"
                                    >
                                        <Upload size={13} />
                                        Upload
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}

                {/* Encryption Safety Note */}
                <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 flex items-start gap-3 mt-6 text-slate-500">
                    <Lock size={16} className="mt-0.5 text-slate-400 shrink-0" />
                    <p className="text-[11px] sm:text-xs leading-normal">
                        Your documents are encrypted and only reviewed by the Bookooda verification team.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default StepDocumentsUpload;
