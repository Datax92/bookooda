import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, Check } from 'lucide-react';

const Step7VerificationPending = ({ servicesSetupCount = 3, docsUploadedCount = 2 }) => {
    const navigate = useNavigate();

    return (
        <div className="w-full text-center py-6 sm:py-8 animate-fadeIn flex flex-col items-center select-none">
            {/* Center Checkmark Badge */}
            <div className="relative mb-6">
                <div className="w-16 h-16 bg-[#eefcf4] rounded-full flex items-center justify-center relative z-10 border border-emerald-100 shadow-[0_4px_12px_rgba(16,185,129,0.1)]">
                    <Check className="h-8 w-8 text-emerald-500 stroke-[3px]" />
                </div>
                <div className="absolute top-0 left-0 w-16 h-16 bg-emerald-400 rounded-full animate-ping opacity-10"></div>
            </div>

            {/* Header Title & Subtitle */}
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
                Application submitted!
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm max-w-sm sm:max-w-md mx-auto mb-8 leading-relaxed">
                Your profile is under review. We'll notify you within <span className="text-slate-800 font-semibold">24–48 hours</span>.
            </p>

            {/* Stats Blocks Row */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-md mb-8">
                {/* Services Count Box */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl py-4 px-2 text-center">
                    <span className="block font-extrabold text-slate-900 text-2xl sm:text-3xl tracking-tight mb-1.5 font-mono">
                        {servicesSetupCount}
                    </span>
                    <span className="block text-slate-500 text-[10px] sm:text-xs font-semibold leading-tight">
                        Services set up
                    </span>
                </div>

                {/* Documents Uploaded Box */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl py-4 px-2 text-center">
                    <span className="block font-extrabold text-slate-900 text-2xl sm:text-3xl tracking-tight mb-1.5 font-mono">
                        {docsUploadedCount}
                    </span>
                    <span className="block text-slate-500 text-[10px] sm:text-xs font-semibold leading-tight">
                        Docs uploaded
                    </span>
                </div>

                {/* Review Status Gold Box */}
                <div className="bg-amber-50/60 border border-amber-200 rounded-2xl py-4 px-2 text-center flex flex-col justify-center items-center">
                    <span className="block font-black text-amber-800 text-sm sm:text-base tracking-tight mb-1">
                        Pending
                    </span>
                    <span className="block text-amber-600 text-[8px] sm:text-[10px] font-bold uppercase tracking-wider leading-tight">
                        Review status
                    </span>
                </div>
            </div>

            {/* Dashboard Redirect Button */}
            <button
                type="button"
                onClick={() => navigate('/dashboard/agent')}
                className="w-full max-w-md bg-slate-900 hover:bg-slate-800 border border-slate-900 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-lg active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer text-sm"
            >
                <LayoutGrid size={16} className="text-slate-400" />
                Go to dashboard
            </button>

            {/* Sub-label under review */}
            <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-4">
                You can still update your profile while under review
            </p>
        </div>
    );
};

export default Step7VerificationPending;
