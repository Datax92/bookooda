import React, { useState, useEffect, useRef } from 'react';

const Step2EmailVerification = ({ data, onChange, onNext, emailAddress }) => {
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes (300 seconds)
    const [resendDisabled, setResendDisabled] = useState(true);
    const [error, setError] = useState('');
    const inputRefs = useRef([]);

    // Format time (e.g. 5:00 -> 05:00 or 4:12)
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    // Ticking countdown timer
    useEffect(() => {
        if (timeLeft <= 0) {
            setResendDisabled(false);
            return;
        }
        const timer = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    const handleInputChange = (index, value) => {
        // Only allow numbers
        if (value && !/^\d$/.test(value)) return;

        const newCode = [...code];
        newCode[index] = value;
        setCode(newCode);
        setError('');

        // Update form state if needed (or combine all and pass up)
        const combinedCode = newCode.join('');
        onChange({ target: { name: 'emailVerificationCode', value: combinedCode } });

        // Auto-advance focus
        if (value !== '' && index < 5) {
            inputRefs.current[index + 1].focus();
        }
    };

    const handleKeyDown = (index, e) => {
        // Backspace key handling
        if (e.key === 'Backspace') {
            if (code[index] === '' && index > 0) {
                // Focus previous and clear
                const newCode = [...code];
                newCode[index - 1] = '';
                setCode(newCode);
                inputRefs.current[index - 1].focus();
                onChange({ target: { name: 'emailVerificationCode', value: newCode.join('') } });
            } else {
                const newCode = [...code];
                newCode[index] = '';
                setCode(newCode);
                onChange({ target: { name: 'emailVerificationCode', value: newCode.join('') } });
            }
        }
    };

    const handleResend = () => {
        setTimeLeft(300); // Reset countdown
        setResendDisabled(true);
        setCode(['', '', '', '', '', '']);
        setError('');
        inputRefs.current[0].focus();
        alert('Verification code resent successfully to ' + (emailAddress || 'your email'));
    };

    return (
        <div className="w-full animate-fadeIn text-left">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Confirm your email</h2>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                    We've sent a 6-digit confirmation code to <span className="font-semibold text-slate-800">{emailAddress || 'your email address'}</span>. Please enter it below.
                </p>
            </div>

            <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm">
                <div className="flex flex-col items-center">
                    {/* Digit Input Row */}
                    <div className="flex gap-2 sm:gap-3 justify-center mb-6 w-full max-w-md">
                        {code.map((digit, idx) => (
                            <input
                                key={idx}
                                ref={el => inputRefs.current[idx] = el}
                                type="text"
                                maxLength="1"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                value={digit}
                                onChange={(e) => handleInputChange(idx, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(idx, e)}
                                className="w-12 h-14 sm:w-14 sm:h-16 text-center text-xl sm:text-2xl font-bold bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-900 rounded-xl focus:outline-none transition-all duration-200 shadow-inner"
                                placeholder="•"
                            />
                        ))}
                    </div>

                    {error && (
                        <p className="mb-4 text-xs text-red-600 font-semibold">{error}</p>
                    )}

                    {/* Timer & Resend Option */}
                    <div className="flex flex-col sm:flex-row items-center justify-between w-full max-w-md mt-2 text-sm border-t border-slate-200/60 pt-4">
                        <div className="flex items-center gap-2 text-slate-500 mb-2 sm:mb-0">
                            <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></span>
                            <span>Code expires in: <span className="font-bold text-slate-900 font-mono">{formatTime(timeLeft)}</span></span>
                        </div>

                        {resendDisabled ? (
                            <span className="text-slate-400 select-none">Resend code</span>
                        ) : (
                            <button
                                type="button"
                                onClick={handleResend}
                                className="text-blue-600 hover:text-blue-700 font-bold transition-colors cursor-pointer"
                            >
                                Resend code
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Step2EmailVerification;
