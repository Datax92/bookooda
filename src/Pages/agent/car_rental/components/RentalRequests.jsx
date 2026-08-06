import React from 'react';
import { Calendar, Phone, Mail, User, ShieldAlert, CheckCircle, XCircle, Clock } from 'lucide-react';

const RentalRequests = ({ requests, cars, onAccept, onReject }) => {
    
    const getCarTitle = (carId) => {
        const car = cars.find(c => c.id === carId);
        return car ? `${car.brand} ${car.model} (${car.year})` : 'Unknown Vehicle';
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Approved':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'Rejected':
                return 'bg-rose-50 text-rose-700 border-rose-200';
            default:
                return 'bg-amber-50 text-amber-700 border-amber-200';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-base font-bold text-slate-800">Rental Applications</h3>
                    <p className="text-xs text-slate-400">Review, approve, or decline customer booking requests</p>
                </div>
            </div>

            {requests.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-sm">
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
                        <Clock className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-base font-bold text-slate-800">No rental requests</h3>
                    <p className="text-sm text-slate-400 max-w-sm mx-auto mt-1">
                        When clients book vehicles from your fleet, their applications will show up here.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {requests.map((req) => (
                        <div key={req.id} className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                            
                            {/* Customer & Car Info */}
                            <div className="space-y-3 flex-1">
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                                        {req.id}
                                    </span>
                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusStyle(req.status)}`}>
                                        {req.status}
                                    </span>
                                </div>
                                
                                <div>
                                    <h4 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
                                        <User className="w-4 h-4 text-slate-400" /> {req.customerName}
                                    </h4>
                                    <p className="text-sm font-semibold text-slate-600 mt-1">
                                        Car Selected: <span className="text-blue-600">{getCarTitle(req.vehicleId)}</span>
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                                        <span>{req.phone}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                                        <span>{req.email}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                        <span className="font-semibold text-slate-600">
                                            {req.startDate} to {req.endDate} ({req.durationDays} Days)
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Price & Actions Section */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between lg:justify-end gap-6 shrink-0 pt-4 lg:pt-0 border-t border-slate-50 lg:border-t-0">
                                <div className="lg:text-right">
                                    <span className="text-xs text-slate-400 font-semibold block">Total Payment</span>
                                    <span className="text-lg font-extrabold text-slate-800">PKR {Number(req.totalCost).toLocaleString()}</span>
                                    <span className="text-[10px] text-slate-400 block font-medium mt-0.5">Includes Escrow Guarantee</span>
                                </div>

                                {req.status === 'Pending' && (
                                    <div className="flex items-center gap-3 w-full sm:w-auto">
                                        <button
                                            onClick={() => onReject(req.id)}
                                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-rose-200 hover:bg-rose-50 text-rose-600 rounded-xl text-xs font-bold transition-all focus:outline-none"
                                        >
                                            <XCircle className="w-4 h-4" /> Decline
                                        </button>
                                        <button
                                            onClick={() => onAccept(req.id)}
                                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/10 focus:outline-none"
                                        >
                                            <CheckCircle className="w-4 h-4" /> Approve Rental
                                        </button>
                                    </div>
                                )}
                            </div>

                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default RentalRequests;
