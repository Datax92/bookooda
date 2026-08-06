import React from 'react';
import { FaRoute, FaBuilding, FaPlane, FaCalendarAlt, FaCalendarWeek, FaCalendarCheck, FaCity } from 'react-icons/fa';
import { FiCheck } from 'react-icons/fi';
import { MdMiscellaneousServices } from 'react-icons/md';

const RENTAL_SERVICES = [
    { id: 'city_to_city', label: 'City to City Travel',   icon: FaRoute,         desc: 'Long-distance travel between cities' },
    { id: 'within_city',  label: 'Within City Rental',    icon: FaBuilding,      desc: 'Short-distance trips inside the city' },
    { id: 'airport',      label: 'Airport Transfers',     icon: FaPlane,         desc: 'Transfers to and from airports' },
    { id: 'daily',        label: 'Daily Rental',          icon: FaCalendarAlt,   desc: 'Full-day car hire' },
    { id: 'weekly',       label: 'Weekly Rental',         icon: FaCalendarWeek,  desc: 'Seven-day hire packages' },
    { id: 'monthly',      label: 'Monthly Rental',        icon: FaCalendarCheck, desc: 'Long-term monthly agreements' },
    { id: 'long_term',    label: 'Long Term Leasing',     icon: FaCity,          desc: 'Extended leasing beyond a month' },
];

const Step5RentalServices = ({ selectedServices, onChange, error }) => {
    const toggleService = (id) => {
        const safe = selectedServices || [];
        const newValue = safe.includes(id)
            ? safe.filter(item => item !== id)
            : [...safe, id];
        onChange({ target: { name: 'rentalServices', value: newValue } });
    };

    const selected = selectedServices || [];
    const count = selected.length;

    return (
        <div className="animate-fadeIn">

            {/* Header */}
            <div className="flex items-center gap-3 mb-7">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center border border-blue-100 shadow-sm">
                    <MdMiscellaneousServices className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                    <h2 className="text-xl font-black tracking-tight text-slate-900">Rental Services</h2>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">Select all services you offer to customers</p>
                </div>
                {count > 0 && (
                    <div className="ml-auto px-3 py-1 bg-blue-50 border border-blue-100 rounded-full">
                        <span className="text-xs font-bold text-blue-600">{count} selected</span>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {RENTAL_SERVICES.map((service) => {
                    const isSelected = selected.includes(service.id);
                    const Icon = service.icon;
                    return (
                        <button
                            key={service.id}
                            type="button"
                            onClick={() => toggleService(service.id)}
                            className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-200 text-left group
                                ${isSelected
                                    ? 'bg-blue-50 border-blue-500 shadow-sm shadow-blue-100'
                                    : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-blue-50/20'
                                }`}
                        >
                            {/* Icon box */}
                            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-200
                                ${isSelected
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                                    : 'bg-slate-100 text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-600'
                                }`}>
                                <Icon className="w-5 h-5" />
                            </div>

                            {/* Label + desc */}
                            <div className="flex-1 min-w-0">
                                <h4 className={`font-bold text-sm ${isSelected ? 'text-blue-900' : 'text-slate-700'}`}>
                                    {service.label}
                                </h4>
                                <p className="text-[11px] text-slate-400 mt-0.5 font-medium truncate">{service.desc}</p>
                            </div>

                            {/* Checkbox */}
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-200
                                ${isSelected ? 'bg-blue-600 border-blue-600 shadow-sm' : 'border-slate-300 bg-white'}`}>
                                {isSelected && <FiCheck className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                            </div>
                        </button>
                    );
                })}
            </div>

            {error && (
                <p className="mt-4 text-sm text-red-500 font-bold text-center flex items-center justify-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 block" /> {error}
                </p>
            )}
        </div>
    );
};

export default Step5RentalServices;
