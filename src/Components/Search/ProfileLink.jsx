import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const ProfileLink = ({ agentId, className = '' }) => {
    const { search } = useLocation();
    return (
        <Link
            to={`/agent/${agentId}${search}`}
            onClick={(e) => e.stopPropagation()}
            className={`text-center py-2.5 rounded-xl border border-blue-200 !text-blue-700 text-sm font-bold hover:bg-blue-50 transition-colors ${className}`}
        >
            View Profile
        </Link>
    );
};

export default ProfileLink;
