import React, { useRef } from 'react';
import { FiFileText, FiUploadCloud, FiFile, FiCheckCircle, FiImage } from 'react-icons/fi';

// ─── Upload Slot ─────────────────────────────────────────────────────────────
const UploadSlot = ({ label, id, accept, value, onChange, error, required, hint, icon: SlotIcon }) => {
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
                            <p className="text-white text-xs font-bold">Change Photo</p>
                        </div>
                        {/* Uploaded badge */}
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
                            {SlotIcon ? <SlotIcon className="w-6 h-6" /> : <FiUploadCloud className="w-6 h-6" />}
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

// ─── Section Heading ──────────────────────────────────────────────────────────
const DocSection = ({ number, title, subtitle }) => (
    <div className="flex items-center gap-3 mb-4">
        <div className="w-7 h-7 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
            <span className="text-[10px] font-black text-blue-600">{String(number).padStart(2, '0')}</span>
        </div>
        <div>
            <p className="text-sm font-bold text-slate-800">{title}</p>
            {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
        </div>
    </div>
);

// ─── Step 3: Car Documents ────────────────────────────────────────────────────
const Step3CarDocs = ({ car, errors, onFileChange }) => {
    return (
        <div className="animate-fadeIn">

            {/* Header */}
            <div className="flex items-center gap-3 mb-7">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center border border-emerald-100 shadow-sm">
                    <FiFileText className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                    <h2 className="text-xl font-black tracking-tight text-slate-900">Car Documents</h2>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">Upload official documents to verify your vehicle</p>
                </div>
            </div>

            {/* Info strip */}
            <div className="flex items-center gap-2 px-3 py-2.5 bg-amber-50 rounded-xl border border-amber-100 mb-6">
                <FiFileText className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <p className="text-[11px] font-semibold text-amber-700">
                    Accepted formats: PDF, JPG, PNG · Max size: 10MB per file
                </p>
            </div>

            <div className="space-y-8">

                {/* Legal Docs */}
                <div>
                    <DocSection
                        number={1}
                        title="Legal Verification"
                        subtitle="Official vehicle ownership and insurance documents"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <UploadSlot
                            label="Vehicle Registration Papers" id="registrationPaper"
                            accept=".pdf,image/*"
                            value={car.documents?.registrationPaper}
                            onChange={(file) => onFileChange('registrationPaper', file)}
                            error={errors.registrationPaper} required
                            hint="PDF or image accepted"
                            icon={FiFileText}
                        />
                        <UploadSlot
                            label="Car Ownership Certificate" id="ownershipCertificate"
                            accept=".pdf,image/*"
                            value={car.documents?.ownershipCertificate}
                            onChange={(file) => onFileChange('ownershipCertificate', file)}
                            error={errors.ownershipCertificate} required
                            hint="PDF or image accepted"
                            icon={FiFileText}
                        />
                        <UploadSlot
                            label="Car Insurance (Optional)" id="insurance"
                            accept=".pdf,image/*"
                            value={car.documents?.insurance}
                            onChange={(file) => onFileChange('insurance', file)}
                            hint="Optional but recommended"
                            icon={FiFileText}
                        />
                    </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-slate-100" />

                {/* Vehicle Photos */}
                <div>
                    <DocSection
                        number={2}
                        title="Vehicle Photos"
                        subtitle="Clear photos increase trust and booking rates significantly"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <UploadSlot
                            label="Front View" id="imgFront" accept="image/*"
                            value={car.documents?.images?.front}
                            onChange={(file) => onFileChange('imgFront', file)}
                            error={errors.imgFront} required
                            hint="Daylight, clear angle"
                            icon={FiImage}
                        />
                        <UploadSlot
                            label="Back View" id="imgBack" accept="image/*"
                            value={car.documents?.images?.back}
                            onChange={(file) => onFileChange('imgBack', file)}
                            error={errors.imgBack} required
                            hint="Rear bumper visible"
                            icon={FiImage}
                        />
                        <UploadSlot
                            label="Interior View" id="imgInterior" accept="image/*"
                            value={car.documents?.images?.interior}
                            onChange={(file) => onFileChange('imgInterior', file)}
                            hint="Dashboard & seats"
                            icon={FiImage}
                        />
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Step3CarDocs;
