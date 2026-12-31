import React, { useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import AgentPopup from './AgentPopup';
import { APPROX_RADIUS_M } from '../../utils/publicAgent';
import { defaultCenter, defaultZoom } from './searchData';

// Fix leaflet default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Pakistan map bounds (tighter to minimize visibility of neighboring countries)
const pakistanBounds = L.latLngBounds(
    L.latLng(23.6, 60.8),  // Southwest
    L.latLng(37.1, 77.2)   // Northeast
);

// Create a circular avatar icon for agents
const createCircleIcon = (initials, isHovered, isSelected) => {
    const size = isHovered || isSelected ? 48 : 42;
    const bgColor = isSelected ? '#1e40af' : isHovered ? '#3b82f6' : '#2563eb';
    const borderColor = isSelected ? '#fff' : isHovered ? '#fff' : '#e0e7ff';
    const borderWidth = isSelected ? 3 : 2;
    const shadow = isSelected
        ? 'box-shadow: 0 0 0 4px rgba(37,99,235,0.25), 0 4px 12px rgba(0,0,0,0.2);'
        : isHovered
            ? 'box-shadow: 0 0 0 3px rgba(59,130,246,0.2), 0 4px 10px rgba(0,0,0,0.15);'
            : 'box-shadow: 0 2px 8px rgba(0,0,0,0.18);';

    return L.divIcon({
        className: 'custom-circle-marker',
        html: `
            <div style="
                width: ${size}px;
                height: ${size}px;
                background: ${bgColor};
                border: ${borderWidth}px solid ${borderColor};
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: ${size > 44 ? 14 : 12}px;
                font-weight: 700;
                font-family: 'Poppins', sans-serif;
                ${shadow}
                transition: all 0.3s ease;
                cursor: pointer;
                position: relative;
            ">
                ${initials}
                <div style="
                    position: absolute;
                    bottom: -7px;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 0;
                    height: 0;
                    border-left: 6px solid transparent;
                    border-right: 6px solid transparent;
                    border-top: 6px solid ${bgColor};
                "></div>
            </div>
        `,
        iconSize: [size, size + 7],
        iconAnchor: [size / 2, size + 7],
        popupAnchor: [0, -(size + 10)],
    });
};

// Component to fly map to selected agent & enforce bounds
const MapController = ({ selectedAgent, focusAgents, mapCenter }) => {
    const map = useMap();

    // Enforce Pakistan bounds
    useEffect(() => {
        map.setMaxBounds(pakistanBounds);
        map.setMinZoom(6);
        map.setMaxZoom(15);
    }, [map]);

    useEffect(() => {
        if (selectedAgent) {
            // Leave room for the card: above the pin on desktop, in the bottom sheet on mobile
            const zoom = 12;
            const height = map.getSize().y;
            const shift = window.innerWidth < 768 ? -height * 0.15 : Math.min(210, height / 2 - 50);
            const pin = map.project([selectedAgent.coordinates.lat, selectedAgent.coordinates.lng], zoom);
            map.flyTo(
                map.unproject(pin.subtract([0, shift]), zoom),
                zoom,
                { duration: 1.5, easeLinearity: 0.25 }
            );
        } else {
            // Close all popups when no agent is selected
            map.closePopup();
            if (focusAgents?.length) {
                // Show every agent that was found, clear of the header and the mobile sheet
                const phone = window.innerWidth < 768;
                map.fitBounds(focusAgents.map(a => [a.coordinates.lat, a.coordinates.lng]), {
                    maxZoom: 12,
                    paddingTopLeft: [50, phone ? 120 : 70],
                    paddingBottomRight: [50, phone ? window.innerHeight * 0.45 + 20 : 40],
                });
            } else if (mapCenter) {
                map.flyTo([mapCenter.lat, mapCenter.lng], defaultZoom, { duration: 1 });
            }
        }
    }, [selectedAgent, focusAgents, mapCenter, map]);

    return null;
};

const MapView = ({
    agents,
    focusAgents,
    hoveredAgent,
    selectedAgent,
    onHoverAgent,
    onLeaveAgent,
    onSelectAgent,
    onClosePopup,
}) => {
    const markerRefs = useRef({});

    // Open popup when agent is selected
    useEffect(() => {
        if (selectedAgent && markerRefs.current[selectedAgent.id]) {
            markerRefs.current[selectedAgent.id].openPopup();
        }
    }, [selectedAgent]);

    return (
        <MapContainer
            center={[defaultCenter.lat, defaultCenter.lng]}
            zoom={defaultZoom}
            className="search-map w-full h-full"
            zoomControl={false}
            style={{ background: '#f2efe9' }}
            maxBounds={pakistanBounds}
            maxBoundsViscosity={1.0}
            minZoom={6}
            maxZoom={15}
        >
            <TileLayer
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            <MapController selectedAgent={selectedAgent} focusAgents={focusAgents} />

            {/* The office is somewhere in this circle; the exact place opens after payment. */}
            {selectedAgent && (
                <Circle
                    center={[selectedAgent.coordinates.lat, selectedAgent.coordinates.lng]}
                    radius={APPROX_RADIUS_M}
                    interactive={false}
                    pathOptions={{ color: '#2563eb', weight: 2, dashArray: '6 5', fillOpacity: 0.15 }}
                />
            )}

            {agents.map(agent => (
                <Marker
                    key={agent.id}
                    position={[agent.coordinates.lat, agent.coordinates.lng]}
                    icon={createCircleIcon(
                        agent.avatar,
                        hoveredAgent === agent.id,
                        selectedAgent?.id === agent.id
                    )}
                    ref={(ref) => {
                        if (ref) markerRefs.current[agent.id] = ref;
                    }}
                    eventHandlers={{
                        mouseover: () => onHoverAgent(agent.id),
                        mouseout: () => onLeaveAgent(),
                        click: () => onSelectAgent(agent),
                    }}
                >
                    <Popup
                        closeButton={false}
                        className="agent-popup-container"
                        offset={[0, -5]}
                        autoPan={false}
                    >
                        <AgentPopup agent={agent} onClose={onClosePopup} />
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
};

export default MapView;
