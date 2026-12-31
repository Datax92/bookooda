import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchInput from '../common/SearchInput';
import SearchSelect from '../common/SearchSelect';
import CountrySelect from '../common/CountrySelect';
import SearchButton from '../common/SearchButton';
import { MapPin, FileText, CircleDollarSign, Building, Star, Search, Calendar, Users } from 'lucide-react';
import { searchCities, findCity } from '../../../data/pakistanCities';

const AgentSearch = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        destination: '',
        visaType: '',
        budget: '',
        city: '',
        rating: '',
        travelDate: '',
        travelers: '1'
    });

    const visaTypes = [
        { value: 'tourist', label: 'Tourist Visa' },
        { value: 'work', label: 'Work Visa' },
        { value: 'study', label: 'Study Visa' },
        { value: 'umrah', label: 'Umrah Visa' }
    ];

    const travelerOptions = [
        { value: '1', label: '1 Traveler' },
        { value: '2', label: '2 Travelers' },
        { value: '3-5', label: '3-5 Travelers' },
        { value: '5+', label: '5+ Travelers' }
    ];

    const budgetRanges = [
        { value: '10000', label: 'Up to PKR 10,000' },
        { value: '25000', label: 'Up to PKR 25,000' },
        { value: '50000', label: 'Up to PKR 50,000' },
        { value: '100000', label: 'Up to PKR 100,000' },
        { value: 'any', label: 'Any budget' }
    ];

    const ratings = [
        { value: '5', label: '5 Stars' },
        { value: '4', label: '4+ Stars' },
        { value: '3', label: '3+ Stars' },
        { value: 'any', label: 'Any Rating' }
    ];

    const handleChange = (e) => {
        setFormData(prev => ({
            ...prev,
            [e.target.id]: e.target.value
        }));
    };

    const handleSearch = () => {
        const { destination, visaType, city, rating, budget, travelDate, travelers } = formData;
        const wanted = { country: destination, visa: visaType, city, rating: rating === 'any' ? '' : rating, budget: budget === 'any' ? '' : budget, date: travelDate, travelers };
        const params = new URLSearchParams(Object.entries(wanted).filter(([, value]) => value));
        navigate(`/search?${params}`);
    };

    return (
        <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <CountrySelect
                    label="Destination / Country"
                    id="destination"
                    placeholder="Select or type a country"
                    value={formData.destination}
                    onChange={handleChange}
                    icon={<MapPin size={20} />}
                />

                <SearchSelect
                    label="Visa Type"
                    id="visaType"
                    value={formData.visaType}
                    onChange={handleChange}
                    options={visaTypes}
                    placeholder="Select visa type"
                    icon={<FileText size={20} />}
                />

                <SearchInput
                    label="Travel Date"
                    id="travelDate"
                    type="date"
                    value={formData.travelDate}
                    onChange={handleChange}
                    icon={<Calendar size={20} />}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <SearchSelect
                    label="Budget Range"
                    id="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    options={budgetRanges}
                    placeholder="Select budget"
                    icon={<CircleDollarSign size={20} />}
                />

                <CountrySelect
                    label="Preferred City"
                    id="city"
                    placeholder="Select or type a city"
                    search={searchCities}
                    find={findCity}
                    noMatch="No city found. Check the spelling."
                    value={formData.city}
                    onChange={handleChange}
                    icon={<Building size={20} />}
                />

                <SearchSelect
                    label="Travelers"
                    id="travelers"
                    value={formData.travelers}
                    onChange={handleChange}
                    options={travelerOptions}
                    placeholder="Travelers"
                    icon={<Users size={20} />}
                />

                <SearchSelect
                    label="Rating Filter"
                    id="rating"
                    value={formData.rating}
                    onChange={handleChange}
                    options={ratings}
                    placeholder="Select rating"
                    icon={<Star size={20} />}
                />
            </div>

            <SearchButton onClick={handleSearch} icon={<Search size={20} />}>
                Find Trusted Agents
            </SearchButton>
        </div>
    );
};

export default AgentSearch;
