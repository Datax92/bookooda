import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import SearchPanel from '../Components/Search/SearchPanel';
import MapView from '../Components/Search/MapView';
import MobileSheet from '../Components/Search/MobileSheet';
import { catalogApi } from '../api/catalogApi';
import { agents as mockAgents, cities as mockCities, defaultCenter } from '../Components/Search/searchData';

import 'leaflet/dist/leaflet.css';

const SERVICE_TYPE_LABELS = {
    visa_filing: 'Visa Filing',
    evisa_consulting: 'E-Visa Consulting',
    local_trip: 'Local Trip',
};

const DEFAULT_SERVICE_TYPE_OPTIONS = [
    { value: 'visa_filing', label: 'Visa Filing' },
    { value: 'evisa_consulting', label: 'E-Visa Consulting' },
    { value: 'local_trip', label: 'Local Trip' },
];

const cityCoordinates = Object.fromEntries(
    mockAgents
        .filter(agent => agent.city)
        .map(agent => [agent.city, agent.coordinates])
);

const getInitials = (text) => {
    if (!text) return 'SV';
    return text
        .split(' ')
        .map(word => word[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
};

const mapServiceToAgent = (service) => {
    const city = service.city || 'Unknown';
    const coordinates = cityCoordinates[city] || defaultCenter;

    const price = service.packages?.length
        ? Number(Math.min(...service.packages.map(pkg => Number(pkg.price || 0))))
        : 0;

    const typeLabel = SERVICE_TYPE_LABELS[service.service_type] || service.service_type || 'Service';

    return {
        id: service.id,
        name: service.title,
        city,
        coordinates,
        rating: 4.5,
        reviews: service.packages?.length ? service.packages.length * 5 : 0,
        experience: typeLabel,
        services: [service.description || service.title],
        tags: [typeLabel],
        startingPrice: price,
        avatar: getInitials(service.title),
        verified: true,
        description: service.description,
        country: service.country,
        serviceType: service.service_type,
        packages: service.packages || [],
    };
};

const Search = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedAgent, setSelectedAgent] = useState(null);
    const [hoveredAgent, setHoveredAgent] = useState(null);
    const [filters, setFilters] = useState({
        city: '',
        serviceType: '',
        minRating: 0,
        maxPrice: 100000,
    });
    const [agents, setAgents] = useState([]);
    const [availableCities, setAvailableCities] = useState([]);
    const [availableServiceTypes, setAvailableServiceTypes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

    const fetchServices = useCallback(async () => {
        setIsLoading(true);
        setLoadError('');

        try {
            const serviceType = filters.serviceType || undefined;
            const city = filters.city || undefined;
            const services = await catalogApi.searchServices({ serviceType, city });
            const mappedAgents = services.map(mapServiceToAgent);

            setAgents(mappedAgents);
            setAvailableCities(
                Array.from(new Set(mappedAgents.map(agent => agent.city).filter(Boolean))).sort()
            );
            setAvailableServiceTypes(
                Array.from(new Set(services.map(service => service.service_type).filter(Boolean))).map(value => ({
                    value,
                    label: SERVICE_TYPE_LABELS[value] || value,
                }))
            );
        } catch (error) {
            setAgents([]);
            setAvailableCities([]);
            setAvailableServiceTypes([]);
            setLoadError(error.message || 'Unable to load catalog services');
        } finally {
            setIsLoading(false);
        }
    }, [filters.city, filters.serviceType]);

    useEffect(() => {
        fetchServices();
    }, [fetchServices]);

    const filteredAgents = useMemo(() => {
        return agents.filter(agent => {
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                const matchesName = agent.name?.toLowerCase().includes(query);
                const matchesCity = agent.city?.toLowerCase().includes(query);
                const matchesServices = agent.services?.some(s => s.toLowerCase().includes(query));
                const matchesTags = agent.tags?.some(t => t.toLowerCase().includes(query));
                const matchesDescription = agent.description?.toLowerCase().includes(query);
                if (!matchesName && !matchesCity && !matchesServices && !matchesTags && !matchesDescription) return false;
            }

            if (filters.city && agent.city !== filters.city) return false;
            if (filters.serviceType && agent.serviceType !== filters.serviceType) return false;
            if (filters.minRating && agent.rating < filters.minRating) return false;
            if (filters.maxPrice < 100000 && agent.startingPrice > filters.maxPrice) return false;

            return true;
        });
    }, [agents, searchQuery, filters]);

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
                            agents={filteredAgents}
                            searchQuery={searchQuery}
                            onSearchChange={handleSearchChange}
                            hoveredAgent={hoveredAgent}
                            selectedAgent={selectedAgent}
                            onHoverAgent={handleHoverAgent}
                            onLeaveAgent={handleLeaveAgent}
                            onSelectAgent={handleSelectAgent}
                            filters={filters}
                            onFilterChange={handleFilterChange}
                            cities={availableCities.length ? availableCities : mockCities}
                            serviceTypes={availableServiceTypes.length ? availableServiceTypes : DEFAULT_SERVICE_TYPE_OPTIONS}
                            isLoading={isLoading}
                            loadError={loadError}
                        />
                    </div>

                    {/* Right Panel – Map */}
                    <div className="flex-1 relative">
                        <MapView
                            agents={filteredAgents}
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
                    agents={filteredAgents}
                    searchQuery={searchQuery}
                    onSearchChange={handleSearchChange}
                    selectedAgent={selectedAgent}
                    onSelectAgent={handleSelectAgent}
                    onClosePopup={handleClosePopup}
                />
            </div>
        </>
    );
};

export default Search;
