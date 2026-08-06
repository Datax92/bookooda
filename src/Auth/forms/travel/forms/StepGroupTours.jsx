import React from 'react';
import Input from '../../../components/Input';
import FileUpload from '../../../components/FileUpload';
import { Route, MapPin, Users, Award, Image as ImageIcon } from 'lucide-react';

const StepGroupTours = ({ data, errors, onChange }) => {
    return (
        <div className="w-full animate-fadeIn">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-sky-100 flex items-center justify-center shrink-0">
                    <Route className="w-6 h-6 text-sky-600" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Group Tours Verification</h2>
                    <p className="mt-1 text-sm text-gray-500">Provide details for your organised group travel experiences.</p>
                </div>
            </div>

            <div className="space-y-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                
                {/* ── Destinations & Types ── */}
                <div>
                    <div className="flex items-center gap-2 mb-4 text-slate-400">
                        <MapPin className="w-5 h-5" />
                        <h3 className="text-sm font-bold uppercase tracking-wider">Destinations & Types</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                        <Input
                            label="Destinations (National/International)"
                            name="gtDestinations"
                            placeholder="e.g. Northern Areas, Turkey, Thailand"
                            value={data.gtDestinations || ''}
                            onChange={onChange}
                            error={errors.gtDestinations}
                            required
                        />
                        <Input
                            label="Tour Specialty"
                            name="gtSpecialty"
                            placeholder="e.g. Adventure, Cultural, Family, Corporate"
                            value={data.gtSpecialty || ''}
                            onChange={onChange}
                            error={errors.gtSpecialty}
                            required
                        />
                    </div>
                </div>

                <hr className="border-slate-100" />

                {/* ── Capacity & Guide ── */}
                <div>
                    <div className="flex items-center gap-2 mb-4 text-slate-400">
                        <Users className="w-5 h-5" />
                        <h3 className="text-sm font-bold uppercase tracking-wider">Capacity & Guide</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                        <Input
                            label="Avg. Group Size"
                            name="gtGroupSize"
                            type="number"
                            placeholder="e.g. 20"
                            value={data.gtGroupSize || ''}
                            onChange={onChange}
                            error={errors.gtGroupSize}
                            required
                        />
                        <Input
                            label="Tour Guide Provided?"
                            name="gtGuide"
                            placeholder="e.g. Yes, Experienced & Multilingual"
                            value={data.gtGuide || ''}
                            onChange={onChange}
                            error={errors.gtGuide}
                            required
                        />
                    </div>
                </div>

                <hr className="border-slate-100" />

                {/* ── Additional Info ── */}
                <div>
                    <div className="flex items-center gap-2 mb-4 text-slate-400">
                        <ImageIcon className="w-5 h-5" />
                        <h3 className="text-sm font-bold uppercase tracking-wider">Verification Documents</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <FileUpload
                            label="Tour Operator License Image"
                            name="gtLicense"
                            onChange={onChange}
                            accept=".pdf,.jpg,.jpeg,.png"
                            hint="Upload the official operator certification image"
                            error={errors.gtLicense}
                            required
                        />
                        <FileUpload
                            label="Portfolio Image / Past Group Picture (Optional)"
                            name="gtPortfolio"
                            onChange={onChange}
                            accept=".pdf,.jpg,.jpeg,.png"
                            hint="Upload a group picture from a past tour"
                            error={errors.gtPortfolio}
                        />
                    </div>
                </div>

                <div className="bg-sky-50/50 p-4 rounded-xl border border-sky-100">
                    <div className="flex gap-3">
                        <Award className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                        <p className="text-xs text-sky-700 leading-relaxed font-medium">
                            <strong>Note:</strong> Pricing, exact hotel lists, and upcoming tour dates for group travels are managed directly from your agent dashboard after account verification.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StepGroupTours;
