import React from 'react';
import { Mail, Check, AlertCircle } from 'lucide-react';

const LETTER_TYPES = [
    { id: 'invitation', name: 'Invitation letter', icon: '👤' },
    { id: 'noc', name: 'NOC letter', icon: '💼' },
    { id: 'bankCovering', name: 'Bank covering letter', icon: '🏛️' },
    { id: 'sponsor', name: 'Sponsor letter', icon: '🏠' },
    { id: 'personalStatement', name: 'Personal statement', icon: '📈' },
    { id: 'custom', name: 'Custom letter', icon: '📄' }
];

const Step5RequestLetter = ({ data, errors, onChange }) => {
    // Letter types selection (array)
    const selectedLetters = Array.isArray(data.rlLetterTypes) ? data.rlLetterTypes : [];

    const toggleLetterType = (name) => {
        const next = selectedLetters.includes(name)
            ? selectedLetters.filter(l => l !== name)
            : [...selectedLetters, name];
        onChange({ target: { name: 'rlLetterTypes', value: next } });
    };

    const handleToggleUrgent = () => {
        onChange({ target: { name: 'rlUrgent', value: !data.rlUrgent } });
    };

    return (
        <div className="w-full animate-fadeIn text-left">
            {/* ── Sub-header ── */}
            <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Request letter service</h3>
                <p className="mt-1 text-sm text-slate-500 leading-normal">
                    Letter types, pricing and turnaround
                </p>
            </div>

            <div className="space-y-6">
                {/* ── Grid of Letter Types ── */}
                <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                        Letter types you draft <span className="text-red-500">*</span>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {LETTER_TYPES.map((type) => {
                            const isSelected = selectedLetters.includes(type.name);
                            return (
                                <button
                                    key={type.id}
                                    type="button"
                                    onClick={() => toggleLetterType(type.name)}
                                    className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all duration-200 text-left select-none
                                        ${isSelected
                                            ? 'bg-blue-50/40 border-blue-500 text-blue-650'
                                            : 'bg-slate-50/50 border-slate-200 text-slate-605 hover:border-slate-350 hover:text-slate-900'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-lg">{type.icon}</span>
                                        <span className="font-semibold text-sm text-slate-800">{type.name}</span>
                                    </div>
                                    <div className={`w-5 h-5 rounded flex items-center justify-center border transition-all
                                        ${isSelected
                                            ? 'bg-blue-600 border-blue-600'
                                            : 'border-slate-300 bg-white'
                                        }`}
                                    >
                                        {isSelected && <Check size={12} className="text-white stroke-[3px]" />}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                    {errors.rlLetterTypes && <p className="mt-2 text-xs text-red-500">{errors.rlLetterTypes}</p>}
                </div>

                {/* ── Pricing and Details ── */}
                <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* Fee per letter */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                                Fee per letter (PKR) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="rlPrice"
                                placeholder="e.g. 1200"
                                value={data.rlPrice || ''}
                                onChange={onChange}
                                className={`w-full px-4 py-3 bg-white border ${errors.rlPrice ? 'border-red-500 focus:ring-red-500/30' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all`}
                            />
                            {errors.rlPrice && <p className="mt-1 text-xs text-red-500">{errors.rlPrice}</p>}
                        </div>

                        {/* Delivery Time */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                                Delivery time <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="rlTurnaround"
                                value={data.rlTurnaround || ''}
                                onChange={onChange}
                                className={`w-full px-4 py-3 bg-white border ${errors.rlTurnaround ? 'border-red-500 focus:ring-red-500/30' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all cursor-pointer`}
                            >
                                <option value="" className="text-slate-400">Select Delivery Time</option>
                                <option value="Same day">Same day</option>
                                <option value="24 hours">24 hours</option>
                                <option value="2 days">2 days</option>
                                <option value="3 days">3 days</option>
                            </select>
                            {errors.rlTurnaround && <p className="mt-1 text-xs text-red-500">{errors.rlTurnaround}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* Revisions Included */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                                Revisions included <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="rlRevisions"
                                value={data.rlRevisions || ''}
                                onChange={onChange}
                                className={`w-full px-4 py-3 bg-white border ${errors.rlRevisions ? 'border-red-500 focus:ring-red-500/30' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all cursor-pointer`}
                            >
                                <option value="" className="text-slate-400">Select Revisions</option>
                                <option value="No revisions">No revisions</option>
                                <option value="1 revision">1 revision</option>
                                <option value="2 revisions">2 revisions</option>
                                <option value="3 revisions">3 revisions</option>
                                <option value="Unlimited revisions">Unlimited revisions</option>
                            </select>
                            {errors.rlRevisions && <p className="mt-1 text-xs text-red-500">{errors.rlRevisions}</p>}
                        </div>

                        {/* Languages Available */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                                Languages available <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="rlLanguages"
                                value={data.rlLanguages || ''}
                                onChange={onChange}
                                className={`w-full px-4 py-3 bg-white border ${errors.rlLanguages ? 'border-red-500 focus:ring-red-500/30' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all cursor-pointer`}
                            >
                                <option value="" className="text-slate-400">Select Languages</option>
                                <option value="English Only">English Only</option>
                                <option value="English & Urdu">English & Urdu</option>
                                <option value="English, Urdu & Arabic">English, Urdu & Arabic</option>
                                <option value="Multilingual">Multilingual</option>
                            </select>
                            {errors.rlLanguages && <p className="mt-1 text-xs text-red-500">{errors.rlLanguages}</p>}
                        </div>
                    </div>

                    {/* Urgent 3-Hour Delivery Toggle */}
                    <div className="flex items-center justify-between py-3 border-t border-slate-200">
                        <div>
                            <h4 className="text-sm font-semibold text-slate-900">Urgent 3-hour delivery available</h4>
                            <p className="text-[11px] text-slate-500 mt-0.5">Extra charge applies for urgent requests</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleToggleUrgent}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none
                                ${data.rlUrgent ? 'bg-emerald-500' : 'bg-slate-200'}`}
                        >
                            <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                                    ${data.rlUrgent ? 'translate-x-5' : 'translate-x-0'}`}
                            />
                        </button>
                    </div>

                    {/* Additional Notes Textarea */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                            Additional notes
                        </label>
                        <textarea
                            name="rlNotes"
                            rows="4"
                            placeholder="Any terms or conditions for letter service..."
                            value={data.rlNotes || ''}
                            onChange={onChange}
                            className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all resize-none"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Step5RequestLetter;
