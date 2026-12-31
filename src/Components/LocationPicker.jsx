import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed } from 'lucide-react';
import { findCity } from '../data/pakistanCities';
import { roadKm } from '../utils/distance';

const PAKISTAN = { lat: 30.3753, lng: 69.3451 };

const pinIcon = L.divIcon({
    className: 'custom-circle-marker',
    html: '<svg width="36" height="46" viewBox="0 0 36 46"><path d="M18 45C6 30 1 25 1 17a17 17 0 0134 0c0 8-5 13-17 28z" fill="#dc2626" stroke="#fff" stroke-width="2"/><circle cx="18" cy="17" r="6" fill="#fff"/></svg>',
    iconSize: [36, 46],
    iconAnchor: [18, 45],
});

const toPin = ({ lat, lng }) => ({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });

const ClickToPin = ({ onPin }) => {
    useMapEvents({ click: (e) => onPin(toPin(e.latlng.wrap())) });
    return null;
};

// Moves to the typed city until a pin is placed, and to the pin when it comes from "Use my location"
const Mover = ({ target, cityName, hasPin }) => {
    const map = useMap();
    const pinned = useRef(hasPin);
    useEffect(() => {
        pinned.current = hasPin;
    }, [hasPin]);
    useEffect(() => {
        const info = findCity(cityName);
        if (info && !pinned.current) map.setView([info.lat, info.lng], 12);
    }, [map, cityName]);
    useEffect(() => {
        if (target) map.setView([target.lat, target.lng], target.zoom);
    }, [map, target]);
    return null;
};

// Registration field: the business marks its place on the map.
// `value` is { lat, lng } or null. The real place is private: only the server may keep it,
// and customers get the shifted point described in utils/publicAgent.js.
const LocationPicker = ({ value, onChange, city = '', label = 'Your place on the map', note, error, scrollToError = false }) => {
    const [target, setTarget] = useState(null);
    const [message, setMessage] = useState('');
    const box = useRef(null);
    const cityInfo = findCity(city);
    const cityName = cityInfo?.name;

    useEffect(() => {
        if (error && scrollToError) box.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, [error, scrollToError]);

    const place = (pin) => {
        setMessage('');
        onChange(pin);
    };

    const locate = () => {
        if (!navigator.geolocation) return setMessage('This browser cannot share its location. Please tap the map.');
        setMessage('Finding you...');
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                const pin = toPin({ lat: coords.latitude, lng: coords.longitude });
                place(pin);
                setTarget({ ...pin, zoom: 16 });
            },
            () => setMessage('We could not get your location. Please tap the map.'),
            { enableHighAccuracy: true, timeout: 10000 },
        );
    };

    const away = value && cityInfo ? roadKm(value, cityInfo) : 0;
    const start = value ? { ...value, zoom: 15 } : cityInfo ? { lat: cityInfo.lat, lng: cityInfo.lng, zoom: 12 } : { ...PAKISTAN, zoom: 5 };

    return (
        <div ref={box} className="w-full text-left">
            <div className="flex flex-wrap items-end justify-between gap-2 mb-2">
                <p className="text-sm font-medium text-gray-700">{label} <span className="text-red-500">*</span></p>
                <button type="button" onClick={locate} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-blue-200 text-blue-700 text-xs font-semibold cursor-pointer">
                    <LocateFixed size={14} /> Use my location
                </button>
            </div>
            {/* "isolate" keeps the map under the sticky page header */}
            <div className={`isolate h-72 rounded-2xl overflow-hidden border ${error ? 'border-red-500' : 'border-gray-200'}`}>
                <MapContainer center={[start.lat, start.lng]} zoom={start.zoom} className="w-full h-full" scrollWheelZoom={false}>
                    <TileLayer
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <ClickToPin onPin={place} />
                    <Mover target={target} cityName={cityName} hasPin={Boolean(value)} />
                    {value && (
                        <Marker
                            position={[value.lat, value.lng]}
                            icon={pinIcon}
                            draggable
                            eventHandlers={{ dragend: (e) => place(toPin(e.target.getLatLng().wrap())) }}
                        />
                    )}
                </MapContainer>
            </div>
            <p role="status" className={`mt-1.5 text-sm ${value && !message ? 'text-emerald-700 font-medium' : 'text-gray-600'}`}>
                {message || (value ? 'Pin placed. Drag it or tap the map to change it.' : 'Tap the map to place your pin. Zoom in for the exact spot.')}
            </p>
            {away > 60 && <p className="mt-1 text-sm text-orange-700">This pin is about {away} km from {cityName}. Please check it.</p>}
            {error && <p className="mt-1 text-sm font-medium text-red-600">{error}</p>}
            {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
        </div>
    );
};

export const PIN_REQUIRED = 'Please place your pin on the map to continue';
export const PRIVATE_NOTE = 'Customers see only a rough distance. Your exact place opens after they book and pay.';

export default LocationPicker;
