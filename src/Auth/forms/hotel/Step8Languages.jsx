import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const LANGUAGES_PRIMARY = [
    { id: 'english', label: 'English' },
    { id: 'arabic', label: 'Arabic' },
    { id: 'urdu', label: 'Urdu' },
    { id: 'french', label: 'French' },
    { id: 'spanish', label: 'Spanish' },
];

const LANGUAGES_ADDITIONAL = [
    { id: 'italian', label: 'Italian' },
    { id: 'russian', label: 'Russian' },
    { id: 'chinese', label: 'Chinese (Mandarin)' },
    { id: 'german', label: 'German' },
    { id: 'japanese', label: 'Japanese' },
    { id: 'korean', label: 'Korean' },
    { id: 'hindi', label: 'Hindi' },
    { id: 'turkish', label: 'Turkish' },
    { id: 'malay', label: 'Malay' },
];

const Step8Languages = ({ data, errors, onChange }) => {
    const selected = data.languages || [];
    const [showAdditional, setShowAdditional] = useState(false);

    const toggle = (id) => {
        const updated = selected.includes(id)
            ? selected.filter(l => l !== id)
            : [...selected, id];
        onChange({ target: { name: 'languages', value: updated } });
    };

    const allLanguages = showAdditional
        ? [...LANGUAGES_PRIMARY, ...LANGUAGES_ADDITIONAL]
        : LANGUAGES_PRIMARY;

    return (
        <div className="w-full animate-fadeIn">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">What languages do you or your staff speak?</h2>
                <p className="mt-1 text-sm text-gray-500">
                    This helps guests communicate more comfortably with your team.
                </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {allLanguages.map(lang => {
                        const isChecked = selected.includes(lang.id);
                        return (
                            <button
                                key={lang.id}
                                type="button"
                                onClick={() => toggle(lang.id)}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all text-sm text-left
                                    ${isChecked
                                        ? 'border-blue-400 bg-blue-50 text-blue-700 font-medium'
                                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:bg-blue-50/50'
                                    }`}
                            >
                                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all
                                    ${isChecked ? 'border-blue-500 bg-blue-500' : 'border-slate-300'}`}>
                                    {isChecked && (
                                        <svg viewBox="0 0 12 12" fill="none" className="w-2.5 h-2.5">
                                            <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                </div>
                                {lang.label}
                            </button>
                        );
                    })}
                </div>

                <button
                    type="button"
                    onClick={() => setShowAdditional(prev => !prev)}
                    className="mt-4 flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                >
                    {showAdditional ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    {showAdditional ? 'Show less' : 'Add more languages'}
                </button>
            </div>

            {errors.languages && (
                <p className="mt-3 text-xs text-red-500">{errors.languages}</p>
            )}

            {selected.length > 0 && (
                <p className="mt-3 text-xs text-blue-600 font-medium">
                    {selected.length} language(s) selected
                </p>
            )}
        </div>
    );
};

export default Step8Languages;
