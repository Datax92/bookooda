import React from 'react';
import { UserSearch, Stamp, PlaneTakeoff, Hotel, Backpack } from 'lucide-react';

const SearchTabs = ({ activeTab, onTabChange }) => {
    const tabs = [
        { id: 'agents', label: 'Agents', icon: UserSearch },
        { id: 'visa', label: 'Visa', icon: Stamp },
        { id: 'flights', label: 'Flights', icon: PlaneTakeoff },
        { id: 'hotels', label: 'Hotels', icon: Hotel },
        { id: 'packages', label: 'Packages', icon: Backpack }
    ];

    return (
        <div className="flex border-b border-gray-200 mb-6">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        className={`flex items-center gap-2 px-6 py-3 font-semibold text-sm transition-all duration-300 relative ${activeTab === tab.id
                                ? 'text-blue-600'
                                : 'text-gray-600 hover:text-blue-600'
                            }`}
                    >
                        <Icon size={18} />
                        <span>{tab.label}</span>
                        {activeTab === tab.id && (
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full transition-all duration-300"></div>
                        )}
                    </button>
                );
            })}
        </div>
    );
};

export default SearchTabs;