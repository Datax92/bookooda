import React, { useState } from 'react';
import SearchInput from '../common/SearchInput';
import SearchSelect from '../common/SearchSelect';
import SearchButton from '../common/SearchButton';
import { PlaneTakeoff, PlaneLanding, Calendar, Users, Search, ArrowLeftRight, Armchair } from 'lucide-react';

const FlightSearch = () => {
    const [tripType, setTripType] = useState('roundtrip');
    const [formData, setFormData] = useState({
        from: '',
        to: '',
        departure: '',
        return: '',
        passengers: '1',
        cabinClass: 'economy'
    });

    const passengerOptions = [
        { value: '1', label: '1 Passenger' },
        { value: '2', label: '2 Passengers' },
        { value: '3', label: '3 Passengers' },
        { value: '4', label: '4 Passengers' },
        { value: '5+', label: '5+ Passengers' }
    ];

    const cabinOptions = [
        { value: 'economy', label: 'Economy' },
        { value: 'premium', label: 'Premium Economy' },
        { value: 'business', label: 'Business' },
        { value: 'first', label: 'First Class' }
    ];

    const handleChange = (e) => {
        setFormData(prev => ({
            ...prev,
            [e.target.id]: e.target.value
        }));
    };

    const handleSearch = () => {
        console.log('Searching flights with:', { tripType, ...formData });
    };

    return (
        <div className="space-y-5">
            {/* Trip Type Toggle */}
            <div className="flex items-center gap-2">
                {[
                    { id: 'roundtrip', label: 'Round Trip' },
                    { id: 'oneway', label: 'One Way' },
                    { id: 'multicity', label: 'Multi-City' }
                ].map((option) => (
                    <button
                        key={option.id}
                        type="button"
                        onClick={() => setTripType(option.id)}
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${tripType === option.id
                                ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        {option.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end relative">
                <SearchInput
                    label="From"
                    id="from"
                    placeholder="Departure city or airport"
                    value={formData.from}
                    onChange={handleChange}
                    icon={<PlaneTakeoff size={20} />}
                />

                <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, from: prev.to, to: prev.from }))}
                    className="hidden md:flex absolute left-1/2 top-[38px] -translate-x-1/2 z-10 w-9 h-9 items-center justify-center rounded-full bg-white border border-gray-200 shadow-md text-blue-600 hover:bg-blue-50 hover:rotate-180 transition-all duration-300"
                    aria-label="Swap origin and destination"
                >
                    <ArrowLeftRight size={16} />
                </button>

                <SearchInput
                    label="To"
                    id="to"
                    placeholder="Arrival city or airport"
                    value={formData.to}
                    onChange={handleChange}
                    icon={<PlaneLanding size={20} />}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <SearchInput
                    label="Departure Date"
                    id="departure"
                    type="date"
                    value={formData.departure}
                    onChange={handleChange}
                    icon={<Calendar size={20} />}
                />

                <SearchInput
                    label="Return Date"
                    id="return"
                    type="date"
                    value={formData.return}
                    onChange={handleChange}
                    icon={<Calendar size={20} />}
                    minDate={formData.departure || undefined}
                    disabled={tripType === 'oneway'}
                    className={tripType === 'oneway' ? 'opacity-50 pointer-events-none' : ''}
                />

                <SearchSelect
                    label="Passengers"
                    id="passengers"
                    value={formData.passengers}
                    onChange={handleChange}
                    options={passengerOptions}
                    placeholder="Select passengers"
                    icon={<Users size={20} />}
                />

                <SearchSelect
                    label="Cabin Class"
                    id="cabinClass"
                    value={formData.cabinClass}
                    onChange={handleChange}
                    options={cabinOptions}
                    placeholder="Select class"
                    icon={<Armchair size={20} />}
                />
            </div>

            <SearchButton onClick={handleSearch} icon={<Search size={20} />}>
                Search Flights
            </SearchButton>
        </div>
    );
};

export default FlightSearch;