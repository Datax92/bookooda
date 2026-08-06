import React, { useState } from 'react';
import { Car, Fuel, Settings2, Trash2, Edit2, Search, SlidersHorizontal, Plus, AlertCircle, Wrench, ShieldAlert } from 'lucide-react';

const FleetList = ({ cars, onStatusChange, onAddCar, onDeleteCar }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [categoryFilter, setCategoryFilter] = useState('All');

    // Filter cars based on search and filters
    const filteredCars = cars.filter(car => {
        const title = `${car.brand} ${car.model} ${car.year}`.toLowerCase();
        const matchesSearch = title.includes(searchTerm.toLowerCase()) || 
                             (car.registrationNumber && car.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesStatus = statusFilter === 'All' || car.status === statusFilter;
        const matchesCategory = categoryFilter === 'All' || car.category === categoryFilter;
        return matchesSearch && matchesStatus && matchesCategory;
    });

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Available':
                return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
            case 'Rented':
                return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
            case 'Under Maintenance':
                return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
            default:
                return 'bg-slate-500/10 text-slate-600 border-slate-500/20';
        }
    };

    return (
        <div className="space-y-6">
            {/* Filter and Search Bar */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    {/* Search */}
                    <div className="relative w-full md:max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by brand, model or plate number..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 w-full md:w-auto justify-end">
                        <button
                            onClick={onAddCar}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm transition-all shadow-md shadow-emerald-600/10"
                        >
                            <Plus className="w-4 h-4" /> Add Vehicle
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-50">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mr-2">
                        <SlidersHorizontal className="w-3.5 h-3.5" /> Filters:
                    </span>
                    
                    {/* Status Select */}
                    <div className="flex items-center gap-1 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                        <span className="text-xs text-slate-400">Status:</span>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
                        >
                            <option value="All">All Statuses</option>
                            <option value="Available">Available</option>
                            <option value="Rented">Rented</option>
                            <option value="Under Maintenance">Maintenance</option>
                        </select>
                    </div>

                    {/* Category Select */}
                    <div className="flex items-center gap-1 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                        <span className="text-xs text-slate-400">Category:</span>
                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
                        >
                            <option value="All">All Categories</option>
                            <option value="Sedan">Sedan</option>
                            <option value="SUV">SUV</option>
                            <option value="Hatchback">Hatchback</option>
                            <option value="Crossover">Crossover</option>
                            <option value="Luxury">Luxury</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Fleet List */}
            {filteredCars.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-sm">
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
                        <Car className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-base font-bold text-slate-800">No vehicles found</h3>
                    <p className="text-sm text-slate-400 max-w-sm mx-auto mt-1">
                        Try adjusting your filters, searching for something else, or add a new vehicle to your fleet list.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCars.map((car) => (
                        <div key={car.id} className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group">
                            {/* Image Header */}
                            <div className="h-48 bg-slate-100 relative overflow-hidden shrink-0">
                                {car.image ? (
                                    <img
                                        src={car.image}
                                        alt={`${car.brand} ${car.model}`}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                                        <Car className="w-12 h-12 stroke-[1.5] mb-2" />
                                        <span className="text-xs">No image provided</span>
                                    </div>
                                )}
                                {/* Registration tag */}
                                {car.registrationNumber && (
                                    <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-white font-mono text-[10px]">
                                        {car.registrationNumber}
                                    </div>
                                )}
                                {/* Status badge */}
                                <div className={`absolute top-4 right-4 border px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm ${getStatusStyle(car.status)}`}>
                                    {car.status}
                                </div>
                            </div>

                            {/* Details Panel */}
                            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                <div className="space-y-1">
                                    <div className="flex items-start justify-between">
                                        <h4 className="text-base font-bold text-slate-800 line-clamp-1">{car.brand} {car.model}</h4>
                                        <span className="text-xs bg-slate-50 px-2 py-0.5 rounded-lg border border-slate-100 text-slate-500 font-semibold">{car.category}</span>
                                    </div>
                                    <p className="text-xs text-slate-400 font-semibold">{car.year} Model</p>
                                </div>

                                {/* Spec badges */}
                                <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-slate-50">
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                        <Settings2 className="w-3.5 h-3.5 text-slate-400" />
                                        <span className="font-medium truncate">{car.transmission}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                        <Fuel className="w-3.5 h-3.5 text-slate-400" />
                                        <span className="font-medium truncate">{car.fuelType}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500 justify-end">
                                        <span className="font-bold text-slate-700">{car.seats || 5} Seats</span>
                                    </div>
                                </div>

                                {/* Actions row */}
                                <div className="flex items-center justify-between pt-2">
                                    {/* Price info */}
                                    <div>
                                        <span className="text-xs text-slate-400 font-semibold block">Daily Rate</span>
                                        <span className="text-base font-extrabold text-emerald-600">PKR {Number(car.pricePerDay || car.price || 0).toLocaleString()}</span>
                                    </div>

                                    {/* Availability actions */}
                                    <div className="flex items-center gap-2">
                                        {car.status !== 'Under Maintenance' ? (
                                            <button
                                                onClick={() => onStatusChange(car.id, 'Under Maintenance')}
                                                title="Mark as Under Maintenance"
                                                className="p-2 text-amber-600 hover:bg-amber-50 rounded-xl border border-slate-100 transition-colors"
                                            >
                                                <Wrench className="w-4 h-4" />
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => onStatusChange(car.id, 'Available')}
                                                title="Mark as Available"
                                                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl border border-slate-100 transition-colors"
                                            >
                                                <Car className="w-4 h-4" />
                                            </button>
                                        )}

                                        <button
                                            onClick={() => onDeleteCar(car.id)}
                                            className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl border border-slate-100 transition-colors"
                                            title="Delete vehicle"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FleetList;
