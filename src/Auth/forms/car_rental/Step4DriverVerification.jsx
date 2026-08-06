import React, { useRef } from 'react';
import { FaIdCard } from 'react-icons/fa';
import { FiUploadCloud, FiFile, FiCheckCircle, FiShield } from 'react-icons/fi';

// ─── Upload slot ──────────────────────────────────────────────────────────────
const UploadSlot = ({ label, id, accept, value, onChange, error, required, hint }) => {
    const inputRef = useRef(null);
    const isImage = value && value.type?.startsWith('image/');
    const preview = isImage ? URL.createObjectURL(value) : null;

    return (
        <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-widest">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className={`relative w-full rounded-2xl border-2 border-dashed transition-all duration-200 overflow-hidden group
                    ${error
                        ? 'border-red-300 bg-red-50'
                        : value
                            ? 'border-blue-400 bg-blue-50/40 hover:border-blue-500'
                            : 'border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/20'
                    }`}
            >
                {preview ? (
                    <div className="h-36 relative">
                        <img src={preview} alt={label} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                            <FiUploadCloud className="w-6 h-6 text-white" />
                            <p className="text-white text-xs font-bold">Change</p>
                        </div>
                        <div className="absolute top-2 right-2 bg-white/90 rounded-full px-2 py-0.5 flex items-center gap-1">
                            <FiCheckCircle className="w-3 h-3 text-emerald-500" />
                            <span className="text-[9px] font-bold text-emerald-600">Uploaded</span>
                        </div>
                    </div>
                ) : value ? (
                    <div className="h-36 flex flex-col items-center justify-center gap-2 p-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center">
                            <FiFile className="w-6 h-6 text-blue-500" />
                        </div>
                        <p className="text-xs font-bold text-blue-700 truncate max-w-[90%]">{value.name}</p>
                        <span className="text-[10px] text-blue-500 font-semibold bg-blue-100 px-2 py-0.5 rounded-full">
                            {(value.size / 1024).toFixed(0)} KB
                        </span>
                    </div>
                ) : (
                    <div className="h-36 flex flex-col items-center justify-center gap-3 p-4">
                        <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:border-blue-200 group-hover:text-blue-500 transition-all">
                            <FiUploadCloud className="w-6 h-6" />
                        </div>
                        <div className="text-center">
                            <p className="text-xs font-bold text-slate-500 group-hover:text-blue-600 transition-colors">Click to upload</p>
                            {hint && <p className="text-[10px] text-slate-400 mt-0.5">{hint}</p>}
                        </div>
                    </div>
                )}
            </button>
            <input
                ref={inputRef}
                id={id}
                type="file"
                accept={accept}
                className="hidden"
                onChange={e => onChange(e.target.files[0] || null)}
            />
            {error && <p className="mt-1.5 text-xs text-red-500 font-semibold">{error}</p>}
        </div>
    );
};

// ─── Doc Section Heading ──────────────────────────────────────────────────────
const DocSection = ({ number, title, subtitle }) => (
    <div className="flex items-center gap-3 mb-4">
        <div className="w-7 h-7 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
            <span className="text-[10px] font-black text-amber-600">{String(number).padStart(2, '0')}</span>
        </div>
        <div>
            <p className="text-sm font-bold text-slate-800">{title}</p>
            {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
        </div>
    </div>
);

// ─── Step 4: Driver Verification ──────────────────────────────────────────────
const Step4DriverVerification = ({ data, errors, onFileChange }) => {
    return (
        <div className="animate-fadeIn">

            {/* Header */}
            <div className="flex items-center gap-3 mb-7">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 flex items-center justify-center border border-amber-100 shadow-sm">
                    <FaIdCard className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                    <h2 className="text-xl font-black tracking-tight text-slate-900">Driver Verification</h2>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">Personal verification documents for safety & policy compliance</p>
                </div>
            </div>

            {/* Security notice */}
            <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 rounded-xl border border-slate-200 mb-6">
                <FiShield className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <p className="text-[11px] font-semibold text-slate-500">
                    All documents are encrypted and reviewed only by verified Bookooda staff.
                </p>
            </div>

            <div className="space-y-8">

                {/* Driving License */}
                <div>
                    <DocSection
                        number={1}
                        title="Driving License"
                        subtitle="Upload both front and back of your valid driving license"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <UploadSlot
                            label="License (Front)" id="licenseFront" accept="image/*"
                            value={data.driverDocuments?.licenseFront}
                            onChange={(file) => onFileChange('licenseFront', file)}
                            error={errors.licenseFront} required
                            hint="Clear, full-frame photo"
                        />
                        <UploadSlot
                            label="License (Back)" id="licenseBack" accept="image/*"
                            value={data.driverDocuments?.licenseBack}
                            onChange={(file) => onFileChange('licenseBack', file)}
                            error={errors.licenseBack} required
                            hint="Signature side visible"
                        />
                    </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-slate-100" />

                {/* Identity Documents */}
                <div>
                    <DocSection
                        number={2}
                        title="Identity Documents"
                        subtitle="CNIC or passport required for identity verification"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <UploadSlot
                            label="CNIC / National ID" id="cnic" accept="image/*,.pdf"
                            value={data.driverDocuments?.cnic}
                            onChange={(file) => onFileChange('cnic', file)}
                            error={errors.cnic} required
                            hint="Front side preferred"
                        />
                        <UploadSlot
                            label="Passport (Optional)" id="passport" accept="image/*,.pdf"
                            value={data.driverDocuments?.passport}
                            onChange={(file) => onFileChange('passport', file)}
                            hint="Data page — optional"
                        />
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Step4DriverVerification;
