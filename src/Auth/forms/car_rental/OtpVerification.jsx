import React, { useState, useEffect, useRef } from 'react';
import { FiShield, FiArrowRight, FiRefreshCw } from 'react-icons/fi';

const OtpVerification = ({ email, phone, onVerify, onBack, isSubmitting }) => {
    const [otp, setOtp] = useState(['', '', '', '']);
    const [timer, setTimer] = useState(59);
    const [canResend, setCanResend] = useState(false);
    const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

    useEffect(() => {
        let interval = null;
        if (timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else {
            setCanResend(true);
        }
        return () => clearInterval(interval);
    }, [timer]);

    const handleChange = (index, value) => {
        // Only allow numbers
        if (value && isNaN(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Move to next input if value is filled
        if (value && index < 3) {
            inputRefs[index + 1].current.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        // Move to previous input on backspace if current is empty
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs[index - 1].current.focus();
        }
    };

    const handleResend = () => {
        if (!canResend) return;
        setTimer(59);
        setCanResend(false);
        setOtp(['', '', '', '']);
        inputRefs[0].current.focus();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const code = otp.join('');
        if (code.length === 4) {
            onVerify(code);
        }
    };

    const isComplete = otp.every(val => val !== '');

    return (
        <div className="max-w-md mx-auto py-8 text-center space-y-6">
            {/* Shield Icon */}
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto border border-blue-100 shadow-sm animate-pulse">
                <FiShield className="w-8 h-8 text-blue-600" />
            </div>

            {/* Typography */}
            <div className="space-y-2">
                <h2 className="text-xl font-extrabold text-slate-800">Security Verification</h2>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                    We have sent a 4-digit verification code to <span className="font-semibold text-slate-600">{phone || 'your phone'}</span> and <span className="font-semibold text-slate-600">{email || 'your email'}</span>.
                </p>
                <p className="text-[10px] bg-amber-50 border border-amber-200 text-amber-600 font-semibold rounded-xl px-3 py-1.5 inline-block mt-1">
                    Prototype mode — any 4-digit code works
                </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Digit Inputs */}
                <div className="flex justify-center gap-3">
                    {otp.map((digit, idx) => (
                        <input
                            key={idx}
                            ref={inputRefs[idx]}
                            type="text"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleChange(idx, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(idx, e)}
                            className="w-12 h-14 text-center text-xl font-black text-slate-800 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all font-mono"
                        />
                    ))}
                </div>

                {/* Resend and Actions */}
                <div className="space-y-4 pt-2">
                    <button
                        type="submit"
                        disabled={!isComplete || isSubmitting}
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-600/10 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Verifying Code...' : (
                            <>
                                Verify & Activate <FiArrowRight className="w-4 h-4" />
                            </>
                        )}
                    </button>

                    <div className="flex items-center justify-between text-xs font-semibold px-1">
                        <button
                            type="button"
                            onClick={onBack}
                            className="text-slate-400 hover:text-slate-600 transition-colors"
                        >
                            Change Details
                        </button>
                        
                        {canResend ? (
                            <button
                                type="button"
                                onClick={handleResend}
                                className="text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1"
                            >
                                <FiRefreshCw className="w-3.5 h-3.5 animate-spin-slow" /> Resend Code
                            </button>
                        ) : (
                            <span className="text-slate-400">
                                Resend in <span className="text-slate-600 font-bold">{timer}s</span>
                            </span>
                        )}
                    </div>
                </div>
            </form>
        </div>
    );
};

export default OtpVerification;
