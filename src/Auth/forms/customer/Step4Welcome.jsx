import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PartyPopper, CheckCircle2, ArrowRight } from 'lucide-react';

const Step4Welcome = ({ data }) => {
    const navigate = useNavigate();

    useEffect(() => {
        // Auto redirect after a delay if needed
    }, []);

    const handleGoDashboard = () => navigate('/dashboard/user');

    return (
        <div className="animate-fadeIn flex flex-col items-center justify-center py-10 px-4 text-center">
            <div className="mb-8 relative">
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 shadow-lg shadow-emerald-500/10 scale-125 animate-popIn">
                    <CheckCircle2 className="w-12 h-12" strokeWidth={2.5} />
                </div>
                <div className="absolute -top-4 -right-12 text-4xl animate-bounce delay-100">✨</div>
                <div className="absolute -bottom-8 -left-12 text-4xl animate-bounce delay-300">🎉</div>
            </div>

            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-4">Welcome aboard, {data.fullName.split(' ')[0]}!</h2>
            <p className="text-base text-slate-500 max-w-sm mx-auto leading-relaxed font-medium">
                Your account is ready. Explore curated travel services, verified providers, and exclusive bookings in Pakistan.
            </p>

            <div className="mt-12 w-full space-y-4">
                <button
                    onClick={handleGoDashboard}
                    className="w-full flex items-center justify-center gap-3 py-4 bg-slate-900 text-white rounded-2xl text-base font-bold hover:bg-black transition-all shadow-xl shadow-black/10 group"
                >
                    Go to Your Dashboard
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </button>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">or browse public listings</p>
                <div className="flex gap-4">
                    <button onClick={() => navigate('/search')} className="flex-1 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all">
                        Search Tours
                    </button>
                    <button onClick={() => navigate('/search')} className="flex-1 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all">
                        Visa Help
                    </button>
                </div>
            </div>

            <div className="mt-12 flex items-center gap-2">
                <PartyPopper className="w-5 h-5 text-amber-500" />
                <p className="text-xs text-slate-400 font-medium">Let's find your next destination together.</p>
            </div>
        </div>
    );
};

export default Step4Welcome;
