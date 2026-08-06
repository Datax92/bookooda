import React, { useState } from 'react';
import Input from '../../../components/Input';
import FileUpload from '../../../components/FileUpload';
import { MapPin, Languages, History, Calendar, Camera, ShieldCheck, Check } from 'lucide-react';

const COMMON_LANGUAGES = [
    'English', 'Urdu', 'Punjabi', 'Pashto', 'Shina', 'Balti', 'Saraiki', 'Sindhi', 'Hindko', 'Kohistani'
];

const POPULAR_REGIONS = [
    'Gilgit-Baltistan', 'KPK', 'Azad Kashmir', 'Lahore', 'Islamabad', 'Sindh', 'Balochistan'
];

const StepIndividualGuide = ({ data, errors, onChange }) => {
    const [customRegion, setCustomRegion] = useState('');
    const [showCustomInput, setShowCustomInput] = useState(false);

    const toggleRegion = (region) => {
        const current = data.igRegion || [];
        const next = current.includes(region) 
            ? current.filter(r => r !== region) 
            : [...current, region];
        onChange({ target: { name: 'igRegion', value: next, type: 'nested' } });
    };

    const handleCustomRegionAdd = () => {
        if (customRegion.trim()) {
            const current = data.igRegion || [];
            if (!current.includes(customRegion.trim())) {
                onChange({ target: { name: 'igRegion', value: [...current, customRegion.trim()], type: 'nested' } });
            }
            setCustomRegion('');
            setShowCustomInput(false);
        }
    };
    
    const toggleLanguage = (lang) => {
        const current = data.igLanguages || [];
        const next = current.includes(lang) 
            ? current.filter(l => l !== lang) 
            : [...current, lang];
        onChange({ target: { name: 'igLanguages', value: next, type: 'nested' } });
    };

    return (
        <div className="w-full animate-fadeIn">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Individual Tour Guide</h2>
                    <p className="mt-1 text-sm text-gray-500">Register as a specialized independent tour guide.</p>
                </div>
            </div>

            <div className="space-y-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                
                {/* ── Regions of Expertise ── */}
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <div className="flex items-center gap-2 mb-4 text-slate-400">
                                <MapPin className="w-5 h-5 shrink-0" />
                                <h3 className="text-sm font-bold uppercase tracking-wider">City/Region of Expertise</h3>
                            </div>
                            
                            <div className="flex flex-wrap gap-2 mb-4">
                                {POPULAR_REGIONS.map(region => {
                                    const isSelected = (data.igRegion || []).includes(region);
                                    return (
                                        <button
                                            key={region}
                                            type="button"
                                            onClick={() => toggleRegion(region)}
                                            className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${isSelected 
                                                ? 'bg-orange-50 border-orange-400 text-orange-700' 
                                                : 'bg-white border-slate-200 text-slate-600 hover:border-orange-300'}`}
                                        >
                                            {region}
                                        </button>
                                    );
                                })}
                                <button
                                    type="button"
                                    onClick={() => setShowCustomInput(!showCustomInput)}
                                    className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                                        showCustomInput ? 'bg-slate-900 border-slate-900 text-white' : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
                                    }`}
                                >
                                    + Custom
                                </button>
                            </div>

                            {showCustomInput && (
                                <div className="flex gap-2 max-w-sm animate-slideDown mb-4">
                                    <input
                                        type="text"
                                        value={customRegion}
                                        onChange={(e) => setCustomRegion(e.target.value)}
                                        placeholder="Enter custom region..."
                                        className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleCustomRegionAdd}
                                        className="px-4 py-2 bg-orange-600 text-white text-sm font-bold rounded-xl hover:bg-orange-700"
                                    >
                                        Add
                                    </button>
                                </div>
                            )}
                            {errors.igRegion && <p className="text-xs text-red-500 mt-1">{errors.igRegion}</p>}
                        </div>

                        <Input
                            label="Minimum Day Range"
                            name="igDayRange"
                            type="number"
                            min="1"
                            placeholder="e.g. 1"
                            value={data.igDayRange || ''}
                            onChange={onChange}
                            error={errors.igDayRange}
                            required
                        />
                    </div>
                </div>

                <hr className="border-slate-100" />

                {/* ── Experience Details ── */}
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <History className="w-5 h-5 text-slate-400" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Guide Experience</h3>
                    </div>
                    <div className="space-y-4">
                        <Input
                            label="Past Places Guided (Top 3)"
                            name="igPastPlaces"
                            placeholder="e.g. Fairy Meadows, Attabad Lake, Malam Jabba"
                            value={data.igPastPlaces || ''}
                            onChange={onChange}
                            error={errors.igPastPlaces}
                            required
                        />
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Describe your guiding experience</label>
                            <textarea
                                name="igExperience"
                                rows="3"
                                placeholder="I have 5 years of experience in Northern Areas..."
                                value={data.igExperience || ''}
                                onChange={onChange}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all resize-none"
                            ></textarea>
                             {errors.igExperience && <p className="text-xs text-red-500 mt-1">{errors.igExperience}</p>}
                        </div>
                    </div>
                </div>

                <hr className="border-slate-100" />

                {/* ── Languages ── */}
                <div>
                    <div className="flex items-center gap-2 mb-4 text-slate-400">
                        <Languages className="w-5 h-5 shrink-0" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Languages Spoken</h3>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {COMMON_LANGUAGES.map(lang => {
                            const isChecked = (data.igLanguages || []).includes(lang);
                            return (
                                <button
                                    key={lang}
                                    type="button"
                                    onClick={() => toggleLanguage(lang)}
                                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left group ${
                                        isChecked 
                                            ? 'bg-orange-50 border-orange-400 text-orange-700' 
                                            : 'bg-slate-50/10 border-slate-200 text-slate-600 hover:bg-white hover:border-orange-300 shadow-sm'
                                    }`}
                                >
                                    <div className={`shrink-0 w-5 h-5 rounded flex items-center justify-center transition-all ${
                                        isChecked ? 'bg-orange-600' : 'bg-white border-2 border-slate-200 group-hover:border-orange-400'
                                    }`}>
                                        {isChecked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={4} />}
                                    </div>
                                    <span className={`text-sm font-bold ${isChecked ? 'text-orange-900' : 'text-slate-800'}`}>{lang}</span>
                                </button>
                            );
                        })}
                    </div>
                    {errors.igLanguages && <p className="text-xs text-red-500 mt-1">{errors.igLanguages}</p>}
                </div>

                <hr className="border-slate-100" />

                {/* ── Verification & Photos ── */}
                <div>
                   <div className="flex items-center gap-2 mb-4">
                        <Camera className="w-5 h-5 text-slate-400" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Verification Proofs</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <FileUpload
                            label="Guide Certifications"
                            name="igCertificates"
                            onChange={onChange}
                            accept=".pdf,.jpg,.jpeg,.png"
                            error={errors.igCertificates}
                            hint="Upload Department of Tourism proof or certifications"
                            required
                        />
                        <FileUpload
                            label="Recent Group Photos"
                            name="igGroupPhotos"
                            onChange={onChange}
                            accept=".jpg,.jpeg,.png"
                            error={errors.igGroupPhotos}
                            hint="Photo with travelers at a past destination"
                            required
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StepIndividualGuide;
