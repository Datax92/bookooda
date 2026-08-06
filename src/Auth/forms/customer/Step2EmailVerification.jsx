import React, { useState, useEffect } from 'react';
import { Mail, ShieldCheck, Loader2 } from 'lucide-react';

const Step2EmailVerification = ({ data, errors, onChange }) => {
    const [timeLeft, setTimeLeft] = useState(60);
    const [resending, setResending] = useState(false);

    useEffect(() => {
        if (timeLeft > 0) {
            const timer = setInterval(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearInterval(timer);
        }
    }, [timeLeft]);

    const handleResend = () => {
        setResending(true);
        setTimeout(() => {
            setResending(false);
            setTimeLeft(60);
        }, 1500);
    };

    return (
        <div className="animate-fadeIn">
            <div className="mb-8">
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Verify Your Email</h2>
                <p className="mt-2 text-sm text-slate-500 font-medium">We've sent a verification code to <span className="font-bold text-slate-900 underline decoration-blue-500/30">{data.email || 'your email'}</span>.</p>
            </div>

            <div className="bg-slate-50/50 rounded-2xl p-6 border border-slate-100 flex flex-col items-center gap-6">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 shadow-inner">
                    <Mail className="w-8 h-8" />
                </div>

                <div className="w-full text-center">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Enter 6-Digit OTP</label>
                    <div className="flex justify-center gap-3">
                        {[0, 1, 2, 3, 4, 5].map((idx) => (
                            <input
                                key={idx}
                                autoFocus={idx === 0}
                                type="text"
                                maxLength="1"
                                value={data.verificationCode?.[idx] || ''}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/[^0-9]/g, '');
                                    const codeArray = (data.verificationCode || '').split('');
                                    codeArray[idx] = val;
                                    onChange({ target: { name: 'verificationCode', value: codeArray.join('') } });
                                    
                                    // Focus next
                                    if (val && e.target.nextSibling) e.target.nextSibling.focus();
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Backspace' && !data.verificationCode?.[idx] && e.target.previousSibling) {
                                        e.target.previousSibling.focus();
                                    }
                                }}
                                className={`w-12 h-14 bg-white border-2 rounded-xl text-center text-xl font-bold transition-all focus:ring-4 focus:ring-blue-500/10 outline-none ${errors.verificationCode ? 'border-red-400 text-red-500' : 'border-slate-200 focus:border-blue-500 text-slate-900'}`}
                            />
                        ))}
                    </div>
                    {errors.verificationCode && <p className="mt-3 text-xs text-red-500 font-bold">{errors.verificationCode}</p>}
                </div>

                <div className="mt-4 flex flex-col items-center gap-3">
                    {timeLeft > 0 ? (
                        <p className="text-xs text-slate-400 font-medium tracking-wide">Resend code in {timeLeft}s</p>
                    ) : (
                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={resending}
                            className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-2"
                        >
                            {resending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Resend Code'}
                        </button>
                    )}
                </div>
            </div>

            <div className="mt-8 flex items-center gap-3 p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <p className="text-[11px] text-emerald-700 leading-relaxed font-medium">Verify your email to help us keep your account and bookings secure.</p>
            </div>
        </div>
    );
};

export default Step2EmailVerification;
