import React from 'react';
import { FaCar } from 'react-icons/fa';
import { FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';

const Step7AddCars = ({ cars, onEdit, onRemove, onAddAnother }) => {
    return (
        <div className="animate-fadeIn">
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30 text-white">
                        <FaCar className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
                            Your Fleet
                        </h2>
                        <p className="text-sm text-slate-500 mt-0.5">Review added vehicles or add more to your profile</p>
                    </div>
                </div>
            </div>

            <div className="space-y-3 mb-5">
                {(cars || []).map((car, index) => (
                    <div
                        key={index}
                        className="group relative bg-white border-2 border-slate-100 rounded-2xl p-4 sm:p-5 transition-all duration-200 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-500/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className="w-14 h-14 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl flex items-center justify-center text-blue-600 shrink-0 border border-blue-100">
                                <FaCar className="w-6 h-6" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-slate-900 text-base leading-tight truncate">
                                    {car.brand || 'Unnamed'} {car.model || 'Car'}
                                    {car.carTitle && <span className="text-slate-400 font-normal text-sm ml-1">— {car.carTitle}</span>}
                                </h4>
                                <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
                                    {[
                                        car.carType || car.category,
                                        car.registrationNumber,
                                        car.year,
                                        car.pricePerDay ? `PKR ${car.pricePerDay}/day` : null
                                    ].filter(Boolean).map((tag, i) => (
                                        <span key={i} className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                                            <span className="w-1 h-1 rounded-full bg-slate-300 inline-block" />
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <button
                                type="button"
                                onClick={() => onEdit(index)}
                                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-slate-200 text-slate-600 text-sm font-bold bg-white hover:bg-slate-50 hover:border-slate-300 transition-all"
                            >
                                <FiEdit2 className="w-4 h-4" />
                                Edit
                            </button>
                            {(cars || []).length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => onRemove(index)}
                                    className="p-2.5 rounded-xl border-2 border-red-100 text-red-400 hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all"
                                >
                                    <FiTrash2 className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Add Another */}
            <button
                type="button"
                onClick={onAddAnother}
                className="w-full flex items-center justify-center gap-3 p-5 rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200 group"
            >
                <div className="w-9 h-9 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:scale-110 transition-transform">
                    <FiPlus className="w-5 h-5" />
                </div>
                <span className="font-extrabold text-base">Add Another Car</span>
            </button>
        </div>
    );
};

export default Step7AddCars;
