import React from 'react';
import { priceText, ratingText, experienceText } from '../../utils/agentText';
import { Link, useLocation } from 'react-router-dom';
import { FiStar, FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import { AgentPhoto, FilesLine, PlaceLine, SampleTag, TypeBadge } from './AgentFacts';

const AgentCard = ({ agent, country, place, isHovered, isSelected, onHover, onLeave, onClick, isCompared, onCompare, compareFull }) => {
    const { search } = useLocation();
    return (
        <div
            onMouseEnter={() => onHover?.(agent.id)}
            onMouseLeave={onLeave}
            onClick={() => onClick(agent)}
            className={`p-3.5 rounded-xl border cursor-pointer transition-all duration-300 ${isSelected
                ? 'bg-blue-50 border-blue-300 shadow-md shadow-blue-100'
                : isHovered ? 'bg-blue-50/50 border-blue-100 shadow-sm' : 'bg-white border-gray-100 hover:border-blue-100 hover:shadow-sm'}`}
        >
            <div className="flex items-start gap-3 mb-2">
                <AgentPhoto agent={agent} />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-bold text-gray-900 truncate">{agent.name}</h3>
                        {agent.verified && <FiCheckCircle className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />}
                        <SampleTag agent={agent} />
                    </div>
                    <p className="flex items-center gap-1 text-xs text-gray-500 !m-0">
                        <FiStar className="w-3 h-3 text-amber-500 fill-amber-400" />
                        <b className="text-amber-700">{ratingText(agent)}</b>{agent.experience && ` · ${experienceText(agent)}`}
                    </p>
                </div>
                <div className="text-right flex-shrink-0">
                    <span className="block text-[10px] text-gray-500">From</span>
                    <span className="block text-sm font-bold text-gray-900">{priceText(agent)}</span>
                </div>
            </div>
            <div className="space-y-2">
                <TypeBadge agent={agent} />
                <FilesLine agent={agent} country={country} />
                <PlaceLine agent={agent} place={place} />
            </div>
            <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-gray-100" onClick={(e) => e.stopPropagation()}>
                <label className={`flex items-center gap-1.5 text-xs ${!isCompared && compareFull ? 'text-gray-400' : 'text-gray-600 cursor-pointer'}`}>
                    <input type="checkbox" className="w-4 h-4 accent-blue-600" checked={isCompared} disabled={!isCompared && compareFull} onChange={() => onCompare(agent.id)} />
                    Compare
                </label>
                <Link to={`/agent/${agent.id}${search}`} className="flex items-center gap-1 py-1 text-xs font-semibold !text-blue-700">
                    View Profile <FiArrowRight className="w-3 h-3" />
                </Link>
            </div>
        </div>
    );
};

export default AgentCard;
