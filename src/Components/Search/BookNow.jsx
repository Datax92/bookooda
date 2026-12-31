import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiLock } from 'react-icons/fi';

// Shown wherever a customer looks at an agent. There is no contact option before payment.
const BookNow = ({ agentId, note = true }) => {
    const { search } = useLocation(); // keeps the travel date and travellers from the search
    return (
    <div>
        {note && (
            <p className="flex items-start gap-1.5 !m-0 !mb-2.5 px-2.5 py-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 text-[11px] leading-snug text-gray-600">
                <FiLock className="w-3 h-3 mt-0.5 flex-shrink-0" />
                Agency name, office address, phone and chat open after payment.
            </p>
        )}
        <Link
            to={agentId ? `/book/${agentId}${search}` : '/search'}
            className="block w-full text-center py-2.5 rounded-xl bg-blue-600 !text-white text-sm font-bold hover:bg-blue-700 transition-colors"
        >
            Book Now
        </Link>
    </div>
    );
};

export default BookNow;
