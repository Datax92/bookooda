import React from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Step1BasicInfo = ({ data, errors, onChange }) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

    return (
        <div className="w-full animate-fadeIn text-left">
            <div className="mb-7">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Create Agent Account</h2>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                    Set up your secure credentials to join the Bookooda Travel Agent Network.
                </p>
            </div>

            <div className="space-y-6">
                {/* ── Basic Information ── */}
                <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-6 space-y-5 shadow-sm">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">Account details</h3>
                    
                    {/* Full Name */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                            Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="fullName"
                            placeholder="e.g. Hassan Raza"
                            value={data.fullName || ''}
                            onChange={onChange}
                            className={`w-full px-4 py-3 bg-white border ${errors.fullName ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all placeholder-slate-400`}
                            required
                        />
                        {errors.fullName && <p className="mt-1 text-xs text-red-500">{errors.fullName}</p>}
                    </div>

                    {/* Email Address */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                            Email Address <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="email"
                            name="email"
                            placeholder="e.g. hassan.raza@gmail.com"
                            value={data.email || ''}
                            onChange={onChange}
                            className={`w-full px-4 py-3 bg-white border ${errors.email ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all placeholder-slate-400`}
                            required
                        />
                        {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* Password */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                                Password <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="••••••••"
                                    value={data.password || ''}
                                    onChange={onChange}
                                    className={`w-full pl-4 pr-12 py-3 bg-white border ${errors.password ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all`}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none cursor-pointer"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                                Confirm Password <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    name="confirmPassword"
                                    placeholder="••••••••"
                                    value={data.confirmPassword || ''}
                                    onChange={onChange}
                                    className={`w-full pl-4 pr-12 py-3 bg-white border ${errors.confirmPassword ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} focus:outline-none focus:ring-2 text-slate-900 text-sm rounded-xl transition-all`}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none cursor-pointer"
                                >
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>}
                        </div>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal pt-1">
                        Must contain at least 8 characters, including 1 uppercase letter and 1 number.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Step1BasicInfo;