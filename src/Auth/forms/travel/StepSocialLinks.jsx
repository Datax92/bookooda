import React from 'react';
import { Facebook, Instagram, Video, Globe, Linkedin, MessageCircle, ExternalLink } from 'lucide-react';

const StepSocialLinks = ({ data, errors, onChange }) => {
    const handleChange = (e) => {
        const { name, value } = e.target;
        onChange({
            target: {
                name: 'socialLinks',
                value: {
                    ...data.socialLinks,
                    [name]: value
                },
                type: 'nested'
            }
        });
    };

    const SOCIALS = [
        { id: 'facebook', label: 'Facebook Page', icon: Facebook, color: 'text-blue-600', bg: 'bg-blue-50', border: 'focus:border-blue-500', placeholder: 'facebook.com/youragency' },
        { id: 'instagram', label: 'Instagram Profile', icon: Instagram, color: 'text-pink-600', bg: 'bg-pink-50', border: 'focus:border-pink-500', placeholder: '@youragency' },
        { id: 'tiktok', label: 'TikTok Account', icon: Video, color: 'text-slate-900', bg: 'bg-slate-50', border: 'focus:border-slate-800', placeholder: '@youragency' },
        { id: 'googleGMB', label: 'Google Business (GMB)', icon: ExternalLink, color: 'text-orange-600', bg: 'bg-orange-50', border: 'focus:border-orange-500', placeholder: 'Link to your shop' },
        { id: 'linkedin', label: 'LinkedIn Page', icon: Linkedin, color: 'text-blue-700', bg: 'bg-blue-50', border: 'focus:border-blue-600', placeholder: 'linkedin.com/company/youragency' },
    ];

    return (
        <div className="animate-fadeIn">
            <div className="mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Social & Extra Links</h2>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                    Connecting your social profiles helps us verify your business faster and improves your visibility to customers.
                </p>
            </div>

            <div className="space-y-4">
                {SOCIALS.map((social) => (
                    <div key={social.id} className="group flex items-center gap-4 p-4 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm transition-all">
                        <div className={`w-12 h-12 rounded-xl ${social.bg} ${social.color} flex items-center justify-center shrink-0`}>
                            <social.icon size={22} />
                        </div>
                        
                        <div className="flex-1">
                            <label htmlFor={social.id} className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 px-1">
                                {social.label}
                            </label>
                            <input
                                id={social.id}
                                name={social.id}
                                type="text"
                                value={(data.socialLinks && data.socialLinks[social.id]) || ''}
                                onChange={handleChange}
                                placeholder={social.placeholder}
                                className={`w-full bg-transparent border-none p-0 text-sm font-medium text-slate-900 placeholder:text-slate-300 focus:ring-0 outline-none`}
                            />
                        </div>

                        <div className="hidden group-focus-within:flex items-center gap-1 text-[10px] font-bold text-slate-400 animate-fadeIn">
                             <MessageCircle size={10} /> Optional
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 p-5 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-xs text-slate-500 text-center leading-relaxed">
                    Providing these links is <span className="font-bold">highly recommended</span>. Verified businesses with social presence get 2x more leads on Bookooda.
                </p>
            </div>
        </div>
    );
};

export default StepSocialLinks;
