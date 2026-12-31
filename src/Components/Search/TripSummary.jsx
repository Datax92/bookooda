import React from 'react';

// Shows what was searched for on the home page, and a way back to all agents.
const TripSummary = ({ trip, onClear }) => trip && (
    <div className="px-4 py-2.5 border-b border-blue-100 bg-blue-50 text-xs text-gray-700">
        <div className="flex items-start justify-between gap-3">
            <span className="font-semibold text-gray-900">{trip.title}</span>
            <button type="button" onClick={onClear} className="flex-shrink-0 font-semibold text-blue-600 hover:underline cursor-pointer">Show all agents</button>
        </div>
        {trip.notice && <span className="block mt-1">{trip.notice}</span>}
    </div>
);

export default TripSummary;
