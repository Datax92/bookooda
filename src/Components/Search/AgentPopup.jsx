import { priceText, ratingText, experienceText } from '../../utils/agentText';
import React from 'react';
import { FiStar, FiCheckCircle, FiX } from 'react-icons/fi';
import BookNow from './BookNow';
import ProfileLink from './ProfileLink';
import { AgentPhoto, FilesLine, PlaceLine, SampleTag, TypeBadge } from './AgentFacts';

// Short on purpose: the line to the customer has to stay visible under it.
const AgentPopup = ({ agent, country, place, onClose }) => {
    if (!agent) return null;

    return (
        <div className="w-[300px] bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-fadeIn">
            <div className="relative bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 flex items-center gap-3">
                <button
                    onClick={(e) => { e.stopPropagation(); onClose(); }}
                    aria-label="Close"
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors cursor-pointer"
                >
                    <FiX className="w-3.5 h-3.5" />
                </button>
                <AgentPhoto agent={agent} className="w-12 h-12 text-sm border-2 border-white" />
                <div>
                    <div className="flex items-center gap-1.5">
                        <h3 className="text-white font-bold text-sm">{agent.name}</h3>
                        {agent.verified && <FiCheckCircle className="w-3.5 h-3.5 text-blue-200" />}
                        <SampleTag agent={agent} />
                    </div>
                    <span className="flex items-center gap-1 text-white text-xs mt-0.5">
                        <FiStar className="w-3 h-3 text-yellow-300 fill-yellow-300" />{ratingText(agent)}{agent.experience && ` · ${experienceText(agent)}`}
                    </span>
                </div>
            </div>
            <div className="p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                    <TypeBadge agent={agent} />
                    <b className="text-sm text-gray-900">{priceText(agent)}</b>
                </div>
                <FilesLine agent={agent} country={country} />
                <PlaceLine agent={agent} place={place} />
                <div className="grid grid-cols-2 gap-2">
                    <ProfileLink agentId={agent.id} />
                    <BookNow agentId={agent.id} note={false} />
                </div>
            </div>
        </div>
    );
};

export default AgentPopup;
