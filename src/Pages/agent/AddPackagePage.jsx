import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
    Package, Plus, Image, DollarSign, Calendar, MapPin, Clock, Star,
    Hotel, Car, Map, Moon, Plane, FileText, CheckCircle, AlertCircle,
    Globe, Compass, Languages, Users, Tag, X, ChevronLeft
} from 'lucide-react';
import { catalogApi } from '../../api/catalogApi';
import { agentApi } from '../../api/agentApi';

const CATEGORIES = [
    {
        id: 'visa_filings',
        title: 'Visa Filings',
        icon: FileText,
        gradient: 'from-blue-500 to-indigo-500',
        description: 'Physical visa file assembly, cover letter drafts, embassy filings, and physical documentation consultations.'
    },
    {
        id: 'evisa_consulting',
        title: 'E-Visa Consulting',
        icon: Globe,
        gradient: 'from-teal-500 to-emerald-500',
        description: 'Electronic visa portal processing, digital file uploads, express eVisa applications, and online consulting.'
    },
    {
        id: 'tour_guide_hosts',
        title: 'Tour Guide Hosts',
        icon: Compass,
        gradient: 'from-amber-500 to-orange-500',
        description: 'Local host tours, city walking expeditions, custom mountain trekking guides, and cultural hosting services.'
    }
];

const AddPackagePage = () => {
    const { user } = useAuth();
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [formData, setFormData] = useState({});

    // Hashtags State
    const [tags, setTags] = useState([]);
    const [tagInput, setTagInput] = useState('');

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const handleAddTag = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            let cleanTag = tagInput.trim().replace(/,/g, '');
            if (!cleanTag) return;

            // Auto add '#' if not present
            if (!cleanTag.startsWith('#')) {
                cleanTag = `#${cleanTag}`;
            }

            if (!tags.includes(cleanTag)) {
                setTags(prev => [...prev, cleanTag]);
            }
            setTagInput('');
        }
    };

    const handleRemoveTag = (tagToRemove) => {
        setTags(prev => prev.filter(t => t !== tagToRemove));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitError('');

        try {
            // Resolve agent profile for logged-in user
            const agent = user?.id ? await agentApi.getAgentByUserId(user.id).catch(() => null) : null;
            const agentId = agent?.id;

            if (!agentId) {
                throw new Error('Agent profile not found. Please complete your agent profile first.');
            }

            // Map frontend category → backend ServiceType enum
            let serviceType = 'visa_filing';
            if (selectedCategory === 'evisa_consulting') serviceType = 'visa_filing';
            else if (selectedCategory === 'tour_guide_hosts') serviceType = 'local_trip';

            const title = formData.serviceName || formData.tourName || 'Travel Service Offer';
            const price = Number(formData.price || formData.pricePerDay || 0);

            const initialPackage = {
                name: 'Standard Tier',
                description: formData.description || undefined,
                price: price,
                currency: 'PKR',
                duration_days: formData.deliveryTime ? (parseInt(formData.deliveryTime) || undefined) : undefined
            };

            await catalogApi.createService({
                agent_id: agentId,
                service_type: serviceType,
                title,
                description: formData.description || undefined,
                country: formData.destinationCountry || 'Pakistan',
                city: agent?.city || 'Islamabad',
                packages: [initialPackage]
            });

            setIsSubmitting(false);
            setShowSuccess(true);

            // Reset form
            setFormData({});
            setTags([]);
            setTagInput('');
            setSelectedCategory(null);

            setTimeout(() => setShowSuccess(false), 4000);
        } catch (err) {
            setIsSubmitting(false);
            setSubmitError(err.message || 'Failed to publish listing. Is catalog_service running on port 8005?');
        }
    };

    return (
        <div className="space-y-6 max-w-4xl text-left font-sans">
            {/* Header section */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                            <Package className="w-5 h-5 text-indigo-600" />
                        </div>
                        Create Listing Offer
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Publish a new professional travel service package to travelers</p>
                </div>
                {selectedCategory && (
                    <button
                        onClick={() => setSelectedCategory(null)}
                        className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-xl text-xs font-bold transition-all cursor-pointer select-none"
                    >
                        <ChevronLeft size={14} className="stroke-[2.5]" /> Change Category
                    </button>
                )}
            </div>

            {/* Success state */}
            {showSuccess && (
                <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3 animate-fadeIn">
                    <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                    <div>
                        <p className="text-sm font-bold text-green-800 font-sans">Listing created successfully!</p>
                        <p className="text-xs text-green-600 font-sans">Your travel service listing is now live in the catalog database.</p>
                    </div>
                </div>
            )}

            {/* Error state */}
            {submitError && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 animate-fadeIn">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                    <div>
                        <p className="text-sm font-bold text-red-800 font-sans">Failed to publish listing</p>
                        <p className="text-xs text-red-600 font-sans">{submitError}</p>
                    </div>
                </div>
            )}

            {/* Step 1: Select Category */}
            {!selectedCategory ? (
                <div className="space-y-4 animate-fadeIn">
                    <h3 className="text-sm font-black uppercase text-slate-400 tracking-wider">Step 1: Select Listing Category</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {CATEGORIES.map((cat) => {
                            const CatIcon = cat.icon;
                            return (
                                <div
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className="bg-white rounded-3xl border border-slate-200/60 shadow-sm p-6 hover:shadow-lg hover:border-indigo-200 active:scale-[0.98] transition-all duration-300 cursor-pointer flex flex-col gap-4 text-left"
                                >
                                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-r ${cat.gradient} flex items-center justify-center text-white shrink-0 shadow-md`}>
                                        <CatIcon className="w-6 h-6 text-white" />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-base font-black text-slate-800">{cat.title}</h4>
                                        <p className="text-xs text-slate-500 leading-relaxed font-medium">{cat.description}</p>
                                    </div>
                                    <div className="mt-auto pt-2 flex items-center text-xs font-bold text-indigo-600 group-hover:text-indigo-700">
                                        Create Offer &rarr;
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : (
                /* Step 2: Custom Category Forms */
                <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden text-left animate-fadeIn">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm select-none">
                            <Tag className="w-4 h-4 text-indigo-600" />
                            Listing Information: <span className="text-indigo-600 font-black">
                                {CATEGORIES.find(c => c.id === selectedCategory)?.title}
                            </span>
                        </h3>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 bg-white border border-slate-200 px-2.5 py-1 rounded-full">
                            Step 2 of 2
                        </span>
                    </div>

                    <div className="p-6 space-y-5">
                        {/* Render Visa Form fields */}
                        {selectedCategory === 'visa_filings' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Service Title</label>
                                    <input
                                        type="text" required name="serviceName" onChange={handleChange} value={formData.serviceName || ''}
                                        placeholder="e.g. United Kingdom (UK) Sticker Visa File Submission"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Destination Country</label>
                                    <input
                                        type="text" required name="destinationCountry" onChange={handleChange} value={formData.destinationCountry || ''}
                                        placeholder="e.g. United Kingdom"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Service Price (PKR)</label>
                                    <input
                                        type="number" required name="price" onChange={handleChange} value={formData.price || ''}
                                        placeholder="e.g. 15000"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Filing Delivery Duration</label>
                                    <input
                                        type="text" required name="deliveryTime" onChange={handleChange} value={formData.deliveryTime || ''}
                                        placeholder="e.g. 5-7 working days"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Standard Embassy Visa Fee</label>
                                    <input
                                        type="text" name="embassyFee" onChange={handleChange} value={formData.embassyFee || ''}
                                        placeholder="e.g. 120 GBP (Payable directly)"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Applicant Required Documents</label>
                                    <textarea
                                        name="requiredDocuments" onChange={handleChange} value={formData.requiredDocuments || ''}
                                        placeholder="Type one document per line (e.g. 6-Month Bank Statement, Employment Letter, FRC Certificate)..."
                                        rows={3}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 resize-none transition-colors"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Detailed Consultation Description</label>
                                    <textarea
                                        required name="description" onChange={handleChange} value={formData.description || ''}
                                        placeholder="Describe the step-by-step visa processing support you offer (e.g. online forms submission, appointment assistance)..."
                                        rows={4}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 resize-none transition-colors"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Render E-Visa Form fields */}
                        {selectedCategory === 'evisa_consulting' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">E-Visa Service Title</label>
                                    <input
                                        type="text" required name="serviceName" onChange={handleChange} value={formData.serviceName || ''}
                                        placeholder="e.g. Malaysia Express eVisa Portal Upload"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Destination Country</label>
                                    <input
                                        type="text" required name="destinationCountry" onChange={handleChange} value={formData.destinationCountry || ''}
                                        placeholder="e.g. Malaysia"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Processing Service Fee (PKR)</label>
                                    <input
                                        type="number" required name="price" onChange={handleChange} value={formData.price || ''}
                                        placeholder="e.g. 7500"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Electronic Delivery Time</label>
                                    <input
                                        type="text" required name="deliveryTime" onChange={handleChange} value={formData.deliveryTime || ''}
                                        placeholder="e.g. 48-72 hours max"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Government Portal Fee (PKR)</label>
                                    <input
                                        type="text" name="portalFee" onChange={handleChange} value={formData.portalFee || ''}
                                        placeholder="e.g. 10,500 PKR inclusive"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Electronic Application Description</label>
                                    <textarea
                                        required name="description" onChange={handleChange} value={formData.description || ''}
                                        placeholder="Explain eVisa processing highlights, passport photo bounds, and upload constraints..."
                                        rows={4}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 resize-none transition-colors"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Render Tour Guide Form fields */}
                        {selectedCategory === 'tour_guide_hosts' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Tour / Guide Name</label>
                                    <input
                                        type="text" required name="tourName" onChange={handleChange} value={formData.tourName || ''}
                                        placeholder="e.g. Historical Guided Expedition of Walled City Lahore"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Daily Rate (PKR / Day)</label>
                                    <input
                                        type="number" required name="pricePerDay" onChange={handleChange} value={formData.pricePerDay || ''}
                                        placeholder="e.g. 5000"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Max Seating Capacity / Guests</label>
                                    <input
                                        type="number" name="maxGuests" onChange={handleChange} value={formData.maxGuests || ''}
                                        placeholder="e.g. 6"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Languages Supported</label>
                                    <input
                                        type="text" required name="languagesSpoken" onChange={handleChange} value={formData.languagesSpoken || ''}
                                        placeholder="e.g. English, Urdu, Punjabi"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Sightseeing / Hosted Locations</label>
                                    <input
                                        type="text" required name="destinations" onChange={handleChange} value={formData.destinations || ''}
                                        placeholder="e.g. Badshahi Mosque, Lahore Fort, Wazir Khan"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-colors"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Tour Highlights & Itinerary</label>
                                    <textarea
                                        name="tourHighlights" onChange={handleChange} value={formData.tourHighlights || ''}
                                        placeholder="Point out major locations visited, meal integrations, entry tickets coverage..."
                                        rows={3}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 resize-none transition-colors"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">About Me & My Hosting Style</label>
                                    <textarea
                                        required name="description" onChange={handleChange} value={formData.description || ''}
                                        placeholder="Describe your tour hosting experience, guide credentials, safety standards..."
                                        rows={4}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 resize-none transition-colors"
                                    />
                                </div>
                            </div>
                        )}

                        {/* ── INTERACTIVE HASHTAGS GENERATOR SECTION ── */}
                        <div className="border-t border-slate-100 pt-5 space-y-3">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                                Offer Tags & Search Hashtags
                            </label>

                            {/* Input container */}
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyDown={handleAddTag}
                                    placeholder="Type keyword & press Enter to add (e.g. #UAEVisa, #Sightseeing, #Express)..."
                                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none hover:border-gray-300 transition-all font-medium"
                                />
                                <button
                                    type="button"
                                    onClick={() => handleAddTag({ key: 'Enter', preventDefault: () => { } })}
                                    className="px-4 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer select-none"
                                >
                                    Add Tag
                                </button>
                            </div>

                            {/* Tags wrapping registry */}
                            {tags.length > 0 ? (
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-600 border border-indigo-100/60 rounded-full text-xs font-bold animate-fadeIn"
                                        >
                                            {tag}
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveTag(tag)}
                                                className="w-3.5 h-3.5 rounded-full hover:bg-indigo-200/60 flex items-center justify-center transition-colors text-[10px] cursor-pointer"
                                            >
                                                <X size={10} className="stroke-[2.5]" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-slate-400 font-medium italic">No tags added yet. Add hashtags to increase visibility in traveler searches.</p>
                            )}
                        </div>

                        {/* Image Upload simulation */}
                        <div className="border-t border-slate-100 pt-5 space-y-2">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Listing Images</label>
                            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-indigo-300 hover:bg-indigo-50/20 transition-all cursor-pointer">
                                <input type="file" className="hidden" id="package-images" multiple />
                                <label htmlFor="package-images" className="cursor-pointer">
                                    <Image className="w-8 h-8 text-slate-400 mx-auto mb-1.5" />
                                    <p className="text-xs text-slate-600 font-bold">Upload Beautiful Promo Photos</p>
                                    <p className="text-[10px] text-slate-400 mt-1">High-quality destination photography gains 3x more bookings</p>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Form Submission */}
                    <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex justify-end">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl active:scale-95 transition-all disabled:opacity-50 select-none cursor-pointer"
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                    Publishing...
                                </>
                            ) : (
                                <>
                                    <Plus className="w-4 h-4" />
                                    Publish Service listing
                                </>
                            )}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default AddPackagePage;
