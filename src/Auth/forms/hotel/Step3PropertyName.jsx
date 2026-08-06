import React from 'react';
import { Info } from 'lucide-react';
import Input from '../../components/Input';

const Step3PropertyName = ({ data, errors, onChange }) => {
    return (
        <div className="w-full animate-fadeIn">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">What's the name of your place?</h2>
                <p className="mt-1 text-sm text-gray-500">
                    This is the name that will appear as the title of your listing.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                    <Input
                        label="Property name"
                        id="hotel-property-name"
                        name="propertyName"
                        placeholder="e.g. Luxury Suite Downtown Karachi"
                        value={data.propertyName || ''}
                        onChange={onChange}
                        error={errors.propertyName}
                        required
                        icon={
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
                            </svg>
                        }
                    />
                </div>

                <div className="bg-blue-50 rounded-2xl border border-blue-100 p-5 space-y-4">
                    <div className="flex items-start gap-3">
                        <Info size={18} className="text-blue-500 mt-0.5 shrink-0" />
                        <div>
                            <h3 className="font-semibold text-sm text-slate-800 mb-1">What should I consider when choosing a name?</h3>
                            <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                                <li>Keep it short and catchy</li>
                                <li>Avoid abbreviations</li>
                                <li>Stick to the facts</li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-blue-100 pt-4 flex items-start gap-3">
                        <Info size={18} className="text-blue-500 mt-0.5 shrink-0" />
                        <div>
                            <h3 className="font-semibold text-sm text-slate-800 mb-1">Why do I need to name my property?</h3>
                            <p className="text-sm text-slate-600 leading-relaxed">
                                This name will appear as the title of your listing on our site. Don't include your address in the name — it will be visible to all visitors.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Step3PropertyName;
