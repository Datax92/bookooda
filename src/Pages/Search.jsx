import React, { useState, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import SearchPanel from '../Components/Search/SearchPanel';
import MapView from '../Components/Search/MapView';
import MobileSheet from '../Components/Search/MobileSheet';
import { usePublicAgents } from '../utils/usePublicAgents';
import { searchAgents } from '../utils/agentSearch';
import { filesFor } from '../utils/agentFiles';
import { roadKm } from '../utils/distance';
import { useMyPlace } from '../utils/useMyPlace';
import ListTools from '../Components/Search/ListTools';
import CompareAgents from '../Components/Search/CompareAgents';

import 'leaflet/dist/leaflet.css';

const Search = () => {
    const { agents: allAgents } = usePublicAgents();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedAgent, setSelectedAgent] = useState(null);
    const [hoveredAgent, setHoveredAgent] = useState(null);
    const [filters, setFilters] = useState({
        city: '',
        serviceType: '',
        minRating: 0,
        maxPrice: 100000,
    });

    // What the customer chose in "Find Trusted Agents" on the home page
    const [params, setParams] = useSearchParams();
    const trip = useMemo(() => {
        const wanted = Object.fromEntries(['country', 'visa', 'city', 'rating', 'budget'].map(k => [k, params.get(k) || '']));
        const result = searchAgents(allAgents, wanted);
        return result.title ? result : null;
    }, [allAgents, params]);
    const clearTrip = useCallback(() => {
        setSelectedAgent(null);
        setParams({});
    }, [setParams]);

    const country = params.get('country') || '';
    const [place, setPlace] = useMyPlace();
    const [chosenSort, setChosenSort] = useState('');
    const [type, setType] = useState('');
    const [comparedIds, setComparedIds] = useState([]);
    const sort = chosenSort === 'near' && !place ? 'files' : chosenSort || (place ? 'near' : 'files');
    const changePlace = useCallback((next) => {
        setPlace(next);
        setChosenSort(next ? 'near' : '');
    }, [setPlace]);
    const toggleCompare = useCallback((id) => {
        setComparedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id].slice(0, 3));
    }, []);

    // Filter agents based on search query and filters
    const filteredAgents = useMemo(() => {
        return (trip ? trip.agents : allAgents).filter(agent => {
            // Search query
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                const matchesName = agent.name.toLowerCase().includes(query);
                const matchesCity = agent.city.toLowerCase().includes(query);
                const matchesServices = agent.services.some(s => s.toLowerCase().includes(query));
                const matchesTags = agent.tags.some(t => t.toLowerCase().includes(query));
                if (!matchesName && !matchesCity && !matchesServices && !matchesTags) return false;
            }

            if (type && agent.type !== type) return false;

            // City filter
            if (filters.city && agent.city !== filters.city) return false;

            // Service type filter
            if (filters.serviceType && !agent.tags.includes(filters.serviceType)) return false;

            // Rating filter
            if (filters.minRating && agent.rating < filters.minRating) return false;

            // Price filter
            if (filters.maxPrice < 100000 && agent.startingPrice > filters.maxPrice) return false;

            return true;
        });
    }, [allAgents, searchQuery, filters, trip, type]);

    const sortedAgents = useMemo(() => {
        const orders = {
            near: (a, b) => roadKm(a.coordinates, place) - roadKm(b.coordinates, place),
            files: (a, b) => filesFor(b, country) - filesFor(a, country) || b.completed - a.completed,
            rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
            price: (a, b) => (a.startingPrice || Infinity) - (b.startingPrice || Infinity),
        };
        // Real agents come before samples, except when sorting by distance
        return [...filteredAgents].sort((a, b) => (sort === 'near' ? 0 : a.sample - b.sample) || orders[sort](a, b));
    }, [filteredAgents, sort, place, country]);

    const listProps = {
        country,
        place,
        comparedIds,
        onCompare: toggleCompare,
        renderTools: (id) => (
            <ListTools
                id={id}
                country={country}
                place={place}
                onPlace={changePlace}
                sort={sort}
                onSort={setChosenSort}
                type={type}
                onType={(next) => { setType(next); setSelectedAgent(null); }}
            />
        ),
    };

    const handleSearchChange = useCallback((value) => {
        setSearchQuery(value);
        setSelectedAgent(null);
    }, []);

    const handleFilterChange = useCallback((key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setSelectedAgent(null);
    }, []);

    const handleHoverAgent = useCallback((id) => {
        setHoveredAgent(id);
    }, []);

    const handleLeaveAgent = useCallback(() => {
        setHoveredAgent(null);
    }, []);

    const handleSelectAgent = useCallback((agent) => {
        setSelectedAgent(prev => prev?.id === agent.id ? null : agent);
    }, []);

    const handleClosePopup = useCallback(() => {
        setSelectedAgent(null);
    }, []);

    return (
        <>
            <Helmet>
                <title>Find Travel Agents | Bookooda - Search Visa, Study & Travel Experts</title>
                <meta name="description" content="Find verified travel agents near you on Bookooda. Search for visa experts, study consultants, flight booking, hotel reservation, and travel insurance agents across Pakistan." />
            </Helmet>

            <div className="h-screen flex flex-col pt-[68px] md:pt-[78px]">
                {/* Desktop Layout */}
                <div className="flex-1 flex relative overflow-hidden">
                    {/* Left Panel – Desktop only */}
                    <div className="hidden md:flex w-[380px] flex-shrink-0 border-r border-gray-200 shadow-[2px_0_8px_rgba(0,0,0,0.04)] z-10 flex-col">
                        <SearchPanel
                            {...listProps}
                            agents={sortedAgents}
                            searchQuery={searchQuery}
                            onSearchChange={handleSearchChange}
                            hoveredAgent={hoveredAgent}
                            selectedAgent={selectedAgent}
                            onHoverAgent={handleHoverAgent}
                            onLeaveAgent={handleLeaveAgent}
                            onSelectAgent={handleSelectAgent}
                            trip={trip}
                            onClearTrip={clearTrip}
                            filters={filters}
                            onFilterChange={handleFilterChange}
                        />
                    </div>

                    {/* Right Panel – Map */}
                    <div className="flex-1 relative">
                        <MapView
                            agents={filteredAgents}
                            focusAgents={trip?.agents}
                            country={country}
                            place={place}
                            hoveredAgent={hoveredAgent}
                            selectedAgent={selectedAgent}
                            onHoverAgent={handleHoverAgent}
                            onLeaveAgent={handleLeaveAgent}
                            onSelectAgent={handleSelectAgent}
                            onClosePopup={handleClosePopup}
                        />
                    </div>
                </div>

                {/* Mobile Sheet */}
                <MobileSheet
                    {...listProps}
                    agents={sortedAgents}
                    searchQuery={searchQuery}
                    onSearchChange={handleSearchChange}
                    selectedAgent={selectedAgent}
                    onSelectAgent={handleSelectAgent}
                    onClosePopup={handleClosePopup}
                    trip={trip}
                    onClearTrip={clearTrip}
                />
                <CompareAgents
                    agents={comparedIds.map(id => allAgents.find(a => a.id === id))}
                    country={country}
                    place={place}
                    onClear={() => setComparedIds([])}
                />
            </div>
        </>
    );
};

export default Search;
