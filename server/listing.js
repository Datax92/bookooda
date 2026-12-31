import { randomInt } from 'node:crypto';
import { AREAS } from '../src/data/areas.js';
import { findCity } from '../src/data/pakistanCities.js';
import { PUBLIC_LANGUAGES, PUBLIC_SERVICES, tagFor } from '../src/data/publicInfo.js';
import { APPROX_RADIUS_M, toPublicAgent } from '../src/utils/publicAgent.js';

const METRES_PER_DEGREE = 111320;

// The point customers see: the real place moved 300 to 600 metres in a random direction.
// Call this once per provider and store the result. New points for the same place would give it away.
export const shiftPlace = ({ lat, lng }) => {
    const metres = randomInt(300, APPROX_RADIUS_M + 1);
    const angle = (randomInt(0, 3600) / 1800) * Math.PI;
    return {
        lat: Number((lat + (metres * Math.cos(angle)) / METRES_PER_DEGREE).toFixed(4)),
        lng: Number((lng + (metres * Math.sin(angle)) / (METRES_PER_DEGREE * Math.cos((lat * Math.PI) / 180))).toFixed(4)),
    };
};

const choices = (value, allowed) => (Array.isArray(value) ? allowed.filter((item) => value.includes(item)) : []);
const whole = (value, max) => {
    const n = Math.round(Number(value));
    return Number.isFinite(n) && n > 0 && n <= max ? n : null;
};

export const cleanListing = (listing = {}) => ({
    services: choices(listing?.services, PUBLIC_SERVICES),
    languages: choices(listing?.languages, PUBLIC_LANGUAGES),
    startingPrice: whole(listing?.startingPrice, 5000000),
    years: whole(listing?.years, 70),
});

export const LISTED_ROLES = ['travel_agency', 'individual_agent', 'individual_guide', 'umrah_provider', 'trip_provider'];

const nearestArea = (city, lat, lng) => {
    const near = (AREAS[city] || [])
        .map(([name, aLat, aLng]) => [name, Math.hypot(aLat - lat, (aLng - lng) * Math.cos((lat * Math.PI) / 180)) * METRES_PER_DEGREE])
        .sort((a, b) => a[1] - b[1])[0];
    return near && near[1] < 3000 ? near[0] : '';
};

// One row of the public list. Never select the exact place or contact details for this.
export const toListed = (row) => {
    const { services = [], languages = [], startingPrice = null, years = null } = row.listing;
    const city = findCity(row.city)?.name || row.city;
    return toPublicAgent({
        id: row.id,
        personName: row.full_name,
        city,
        publicLocation: { lat: row.public_lat, lng: row.public_lng },
        area: nearestArea(city, row.public_lat, row.public_lng),
        type: ['individual_agent', 'individual_guide'].includes(row.role) ? 'individual' : 'agency',
        completed: 0,
        files: {},
        replyTime: null,
        onTime: null,
        readyDays: null,
        rating: null,
        reviews: 0,
        languages: languages.join(', '),
        experience: years ? `${years} Years` : '',
        services,
        tags: [...new Set(services.map(tagFor))],
        startingPrice,
        verified: true,
    });
};
