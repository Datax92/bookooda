import React from 'react';
import Input from '../../../components/Input';
import { Mail } from 'lucide-react';

const StepRequestLetter = ({ data, errors, onChange }) => {
    return (
        <div className="w-full animate-fadeIn">
            <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
                    <Mail className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Request Letter Services</h2>
                    <p className="mt-1 text-sm text-gray-500">Provide details for official travel support letters.</p>
                </div>
            </div>

            <div className="space-y-6 bg-white p-6 rounded-2xl border border-slate-200">
                <div>
                    <Input
                        label="Types of Letters"
                        name="rlTypes"
                        placeholder="e.g. Cover Letter, NOC, Itinerary, Sponsorship"
                        value={data.rlTypes || ''}
                        onChange={onChange}
                        error={errors.rlTypes}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Input
                        label="Supported Languages"
                        name="rlLanguages"
                        placeholder="e.g. English, Arabic, Spanish"
                        value={data.rlLanguages || ''}
                        onChange={onChange}
                        error={errors.rlLanguages}
                        required
                    />
                    <Input
                        label="Turnaround Time (Days)"
                        name="rlTurnaround"
                        type="number"
                        placeholder="e.g. 2"
                        value={data.rlTurnaround || ''}
                        onChange={onChange}
                        error={errors.rlTurnaround}
                        required
                    />
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 border-dashed">
                    <p className="text-xs text-slate-500 leading-relaxed italic text-center">
                        Pricing for each letter type can be configured in your dashboard after registration.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default StepRequestLetter;
