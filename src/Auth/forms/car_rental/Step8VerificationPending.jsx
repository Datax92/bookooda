import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiClipboard, FiSearch, FiCheckCircle, FiClock, FiInfo, FiArrowRight } from 'react-icons/fi';

const TIMELINE = [
    { icon: <FiClipboard className="w-5 h-5" />, label: 'Submitted',   desc: 'Your application has been received', done: true  },
    { icon: <FiSearch className="w-5 h-5" />, label: 'Under Review', desc: 'Admin team is verifying your documents', done: false },
    { icon: <FiCheckCircle className="w-5 h-5" />, label: 'Approved',     desc: 'Your listing goes live on the platform', done: false },
];

const Step8VerificationPending = () => {
    const navigate = useNavigate();

    return (
        <div className="animate-fadeIn py-10 px-4 sm:px-8 text-center max-w-2xl mx-auto">
            {/* Animated icon */}
            <div className="relative inline-flex items-center justify-center mb-8">
                <div className="absolute w-28 h-28 rounded-full bg-emerald-400/10 animate-ping" />
                <div className="absolute w-24 h-24 rounded-full bg-emerald-400/10 animate-pulse" />
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-2xl shadow-emerald-400/40 relative z-10">
                    <FiClock className="w-10 h-10 text-white" />
                </div>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
                Verification Pending
            </h2>
            <p className="text-base text-slate-500 font-medium max-w-md mx-auto mb-8">
                Your car rental profile and vehicle details have been submitted successfully. Our team will review your application shortly.
            </p>

            {/* Progress timeline */}
            <div className="flex items-start justify-center gap-0 mb-8 max-w-sm mx-auto">
                {TIMELINE.map((step, i) => (
                    <React.Fragment key={step.label}>
                        <div className="flex flex-col items-center gap-1.5 flex-1">
                            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl font-medium border-2 transition-all
                                ${step.done
                                    ? 'bg-gradient-to-br from-emerald-400 to-teal-600 border-transparent shadow-lg shadow-emerald-400/30'
                                    : 'bg-slate-100 border-slate-200 text-slate-400'
                                }`}>
                                {step.icon}
                            </div>
                            <span className={`text-[10px] font-bold uppercase tracking-wide text-center leading-tight ${step.done ? 'text-emerald-600' : 'text-slate-400'}`}>
                                {step.label}
                            </span>
                        </div>
                        {i < TIMELINE.length - 1 && (
                            <div className={`h-0.5 flex-1 mt-5 mx-1 rounded-full ${step.done ? 'bg-emerald-300' : 'bg-slate-200'}`} />
                        )}
                    </React.Fragment>
                ))}
            </div>

            {/* Info box */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6 text-left">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
                        <FiInfo className="w-4 h-4 text-amber-500" />
                    </div>
                    <p className="text-sm font-bold text-slate-700">What happens next?</p>
                </div>
                <ul className="space-y-1.5 pl-1">
                    {[
                        'Our admin team will verify your driving license and vehicle documents.',
                        'You will be notified via email once your application is approved.',
                        'Estimated review time: 24–48 hours.',
                    ].map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-500">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-1.5 shrink-0" />
                            {item}
                        </li>
                    ))}
                </ul>
            </div>

            <button
                onClick={() => navigate('/car-rental/dashboard')}
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-white text-sm font-bold shadow-lg shadow-slate-900/20 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-slate-900/10"
            >
                Go to Dashboard
                <FiArrowRight className="w-4 h-4" />
            </button>
        </div>
    );
};

export default Step8VerificationPending;
