import { priceText } from '../../utils/agentText';
import React, { useState, useRef } from 'react';
import { FiSearch, FiX, FiChevronUp, FiChevronDown, FiStar } from 'react-icons/fi';
import BookNow from './BookNow';
import TripSummary from './TripSummary';
import AgentCard from './AgentCard';
import ProfileLink from './ProfileLink';
import { AgentPhoto, FilesLine, PlaceLine, SampleTag, TypeBadge } from './AgentFacts';

const MobileSheet = ({
    agents,
    trip,
    country,
    place,
    comparedIds,
    onCompare,
    renderTools,
    onClearTrip,
    searchQuery,
    onSearchChange,
    selectedAgent,
    onSelectAgent,
    onClosePopup,
}) => {
    const [sheetState, setSheetState] = useState('peek'); // 'collapsed' | 'peek' | 'full'
    const sheetRef = useRef(null);
    const startY = useRef(0);
    const currentY = useRef(0);

    const handleTouchStart = (e) => {
        startY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e) => {
        currentY.current = e.touches[0].clientY;
    };

    const handleTouchEnd = () => {
        const diff = startY.current - currentY.current;
        if (diff > 50) {
            // Swiped up
            setSheetState(prev => prev === 'collapsed' ? 'peek' : 'full');
        } else if (diff < -50) {
            // Swiped down
            setSheetState(prev => prev === 'full' ? 'peek' : 'collapsed');
        }
    };

    const getSheetHeight = () => {
        switch (sheetState) {
            case 'collapsed': return 'h-[80px]';
            case 'peek': return 'h-[45vh]';
            case 'full': return 'h-[85vh]';
            default: return 'h-[45vh]';
        }
    };

    return (
        <>
            {/* Mobile Search Bar - Fixed Top */}
            <div className="fixed top-[70px] left-0 right-0 z-[1000] px-3 pt-2 md:hidden">
                <div className="relative bg-white rounded-xl shadow-lg border border-gray-100">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search visa, study, insurance…"
                        className="w-full pl-9 pr-9 py-3 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => onSearchChange('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center cursor-pointer"
                        >
                            <FiX className="w-3 h-3 text-gray-500" />
                        </button>
                    )}
                </div>
            </div>

            {/* Bottom Sheet */}
            <div
                ref={sheetRef}
                className={`fixed bottom-0 left-0 right-0 z-[1000] bg-white rounded-t-3xl shadow-2xl transition-all duration-300 ease-out md:hidden ${getSheetHeight()}`}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                {/* Drag Handle */}
                <div className="flex justify-center pt-2.5 pb-1">
                    <div className="w-10 h-1 rounded-full bg-gray-300" />
                </div>

                {/* Toggle buttons */}
                <div className="flex items-center justify-between px-4 pb-2 border-b border-gray-100">
                    <p className="text-xs font-semibold text-gray-500">
                        {agents.length} {agents.length === 1 ? 'agent' : 'agents'} found
                    </p>
                    <div className="flex gap-1">
                        <button onClick={() => setSheetState('full')} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer">
                            <FiChevronUp className="w-4 h-4 text-gray-400" />
                        </button>
                        <button onClick={() => setSheetState('collapsed')} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer">
                            <FiChevronDown className="w-4 h-4 text-gray-400" />
                        </button>
                    </div>
                </div>

                {/* Selected Agent Detail */}
                {selectedAgent && (
                    <div className="p-4 border-b border-gray-100 bg-blue-50/50 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                                <AgentPhoto agent={selectedAgent} className="w-10 h-10 text-sm" />
                                <b className="text-base text-gray-900">{selectedAgent.name}</b>
                                <SampleTag agent={selectedAgent} />
                                <span className="flex items-center gap-1 text-xs font-medium text-amber-700"><FiStar className="w-3 h-3 fill-amber-400" />{selectedAgent.rating || 'New'}</span>
                            </span>
                            <button onClick={onClosePopup} aria-label="Close" className="p-1 cursor-pointer">
                                <FiX className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <div className="flex items-center justify-between">
                            <TypeBadge agent={selectedAgent} />
                            <b className="text-sm text-gray-900">{priceText(selectedAgent)}</b>
                        </div>
                        <FilesLine agent={selectedAgent} country={country} />
                        <PlaceLine agent={selectedAgent} place={place} />
                        <div className="grid grid-cols-2 gap-2">
                            <ProfileLink agentId={selectedAgent.id} />
                            <BookNow agentId={selectedAgent.id} note={false} />
                        </div>
                    </div>
                )}

                {/* Agent List */}
                <div className="overflow-y-auto flex-1" style={{ height: 'calc(100% - 60px)' }}>
                    {!selectedAgent && <TripSummary trip={trip} onClear={onClearTrip} />}
                    {!selectedAgent && renderTools('my-area-phone')}
                    <div className="p-3 pb-20 space-y-2">
                        {agents.map(agent => (
                            <AgentCard
                                key={agent.id}
                                agent={agent}
                                country={country}
                                place={place}
                                isCompared={comparedIds.includes(agent.id)}
                                compareFull={comparedIds.length >= 3}
                                onCompare={onCompare}
                                isSelected={selectedAgent?.id === agent.id}
                                onClick={onSelectAgent}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
};

export default MobileSheet;
