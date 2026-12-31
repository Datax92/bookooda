import React from 'react';
import { FiHome, FiBriefcase, FiMapPin } from 'react-icons/fi';
import { filesFor, shortCountry } from '../../utils/agentFiles';
import { kmText, roadKm } from '../../utils/distance';

// Small pieces shown on every agent card, so all screens say the same thing.

export const SampleTag = ({ agent }) => agent.sample && (
    <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-semibold flex-shrink-0">Sample</span>
);

export const AgentPhoto = ({ agent, className = 'w-11 h-11 text-sm' }) => (agent.photo
    ? <img src={agent.photo} alt={agent.name} className={`rounded-full object-cover flex-shrink-0 ${className}`} />
    : <span className={`rounded-full text-white font-bold flex items-center justify-center flex-shrink-0 ${agent.type === 'agency' ? 'bg-blue-600' : 'bg-orange-700'} ${className}`}>{agent.avatar}</span>);

export const TypeBadge = ({ agent, long = false }) => {
    const agency = agent.type === 'agency';
    const Icon = agency ? FiBriefcase : FiHome;
    return (
        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-semibold ${agency ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'}`}>
            <Icon className="w-3 h-3" />
            {agency ? 'Travel agency' : 'Individual agent'}{long && (agency ? ' · has an office' : ' · works from home')}
        </span>
    );
};

export const FilesLine = ({ agent, country }) => {
    const total = agent.completed.toLocaleString('en-US');
    const count = filesFor(agent, country);
    return (
        <span className="block rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-800">
            {count > 0
                ? <><b className="text-sm">{count}</b> {shortCountry(country)} files completed <span className="text-gray-600">of {total} in total</span></>
                : <><b className="text-sm">{total}</b> jobs completed{country && <span className="text-gray-600"> · no {shortCountry(country)} files yet</span>}</>}
        </span>
    );
};

export const PlaceLine = ({ agent, place }) => (
    <span className="flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-1 font-medium text-gray-700"><FiMapPin className="w-3 h-3" />{agent.area ? `${agent.area}, ${agent.city}` : agent.city}</span>
        {place && <span className="font-semibold text-blue-700 whitespace-nowrap">{kmText(roadKm(agent.coordinates, place))}</span>}
    </span>
);
