import React from 'react';
import Input from '../../components/Input';
import { User, Mail, MapPin, Phone, Lock } from 'lucide-react';

const Step1Account = ({ data, errors, onChange }) => {
    return (
        <div className="animate-fadeIn">
            <div className="mb-8">
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create Your Account</h2>
                <p className="mt-2 text-sm text-slate-500 font-medium">Join Pakistan's largest verified travel marketplace.</p>
            </div>

            <div className="space-y-4">
                <Input
                    label="Full Name"
                    name="fullName"
                    value={data.fullName}
                    onChange={onChange}
                    error={errors.fullName}
                    placeholder="Muhammad Ali"
                    icon={<User className="w-5 h-5 text-slate-400" />}
                    required
                />

                <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    value={data.email}
                    onChange={onChange}
                    error={errors.email}
                    placeholder="you@example.com"
                    icon={<Mail className="w-5 h-5 text-slate-400" />}
                    required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                        label="Phone Number"
                        name="phoneNumber"
                        type="tel"
                        value={data.phoneNumber}
                        onChange={onChange}
                        error={errors.phoneNumber}
                        placeholder="+92 300 1234567"
                        icon={<Phone className="w-5 h-5 text-slate-400" />}
                        required
                    />
                    <Input
                        label="City"
                        name="city"
                        value={data.city}
                        onChange={onChange}
                        error={errors.city}
                        placeholder="Lahore"
                        icon={<MapPin className="w-5 h-5 text-slate-400" />}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                        label="Password"
                        name="password"
                        type="password"
                        value={data.password}
                        onChange={onChange}
                        error={errors.password}
                        placeholder="••••••••"
                        icon={<Lock className="w-5 h-5 text-slate-400" />}
                        required
                    />
                    <Input
                        label="Confirm Password"
                        name="confirmPassword"
                        type="password"
                        value={data.confirmPassword}
                        onChange={onChange}
                        error={errors.confirmPassword}
                        placeholder="••••••••"
                        icon={<Lock className="w-5 h-5 text-slate-400" />}
                        required
                    />
                </div>

                <div className="mt-6 p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
                    <p className="text-[11px] text-blue-600 leading-relaxed font-medium">
                        By clicking continue, you agree to Bookooda's Terms of Service and Privacy Policy.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Step1Account;
