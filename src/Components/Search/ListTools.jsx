import React, { useState } from 'react';
import { FiCrosshair } from 'react-icons/fi';
import { AREAS, findArea } from '../../data/areas';
import { shortCountry } from '../../utils/agentFiles';

// The customer's own area (for distances), agent type, and the order of the list.
const ListTools = ({ id, place, onPlace, sort, onSort, type, onType, country }) => {
    const [message, setMessage] = useState('');
    const value = place ? place.label : '';

    const pickArea = (e) => {
        setMessage('');
        const [area, city] = e.target.value.split(', ');
        if (e.target.value !== 'My location') onPlace(findArea(city, area) || null);
    };

    const locate = () => {
        if (!navigator.geolocation) return setMessage('Your phone or browser cannot share its location. Please choose your area.');
        setMessage('Finding you...');
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setMessage('');
                onPlace({ label: 'My location', lat: coords.latitude, lng: coords.longitude });
            },
            () => setMessage('We could not get your location. Please choose your area.'),
            { timeout: 10000, maximumAge: 300000 },
        );
    };

    const chip = (on) => `px-2.5 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap cursor-pointer ${on ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-200'}`;
    const sorts = [...(place ? [['near', 'Nearest']] : []), ['files', country ? `Most ${shortCountry(country)} files` : 'Most work done'], ['rating', 'Top rated'], ['price', 'Price']];

    return (
        <div className="px-4 py-3 border-b border-gray-100 bg-white space-y-2.5">
            <div>
                <label htmlFor={id} className="block text-xs font-semibold text-gray-700 mb-1">Your area, to see how far agents are</label>
                <div className="flex gap-2">
                    <select id={id} value={value} onChange={pickArea} className="flex-1 min-w-0 px-2.5 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-800">
                        <option value="">Choose your area</option>
                        {value === 'My location' && <option>My location</option>}
                        {Object.entries(AREAS).map(([city, areas]) => (
                            <optgroup key={city} label={city}>
                                {areas.map(([name]) => <option key={name} value={`${name}, ${city}`}>{name}, {city}</option>)}
                            </optgroup>
                        ))}
                    </select>
                    <button type="button" onClick={locate} className="flex items-center gap-1.5 px-2.5 rounded-lg border border-blue-200 text-blue-700 text-xs font-semibold cursor-pointer">
                        <FiCrosshair className="w-4 h-4" /> Find me
                    </button>
                </div>
                {message && <p role="status" className="!mt-1.5 !mb-0 text-xs text-gray-600">{message}</p>}
            </div>
            <div className="flex flex-wrap gap-1.5">
                {sorts.map(([key, label]) => <button key={key} type="button" aria-pressed={sort === key} onClick={() => onSort(key)} className={chip(sort === key)}>{label}</button>)}
            </div>
            <div className="flex flex-wrap gap-1.5">
                {[['', 'All agents'], ['agency', 'Travel agency'], ['individual', 'Individual']].map(([key, label]) => (
                    <button key={key} type="button" aria-pressed={type === key} onClick={() => onType(key)} className={chip(type === key)}>{label}</button>
                ))}
            </div>
        </div>
    );
};

export default ListTools;
