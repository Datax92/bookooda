// What a customer may see about an agent before paying.
// This is a whitelist: anything not listed here (agency name, address, phone,
// email, website, licence number, exact location) never reaches a component.
// Real protection must also be done by the server: it should send contact
// details only for a paid booking (see bookingApi.getAgentContact).

// "Ahmed Raza Khan" -> "Ahmed K."
export const shortName = (fullName = '') => {
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length < 2) return parts[0] || 'Travel agent';
    return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
};

const initialsOf = (name) => name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

// Move the pin to the middle of a ~2 km grid square, then nudge it by agent id so
// that neighbours do not overlap. The real position cannot be worked out from it.
const GRID = 0.02;
export const APPROX_RADIUS_M = 2000;
export const approximateLocation = ({ lat, lng }, id) => {
    const seed = [...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7);
    const centre = (v) => (Math.floor(v / GRID) + 0.5) * GRID;
    return {
        lat: centre(lat) + ((seed % 11) - 5) * 0.0008,
        lng: centre(lng) + ((seed % 13) - 6) * 0.0008,
    };
};

export const toPublicAgent = (agent) => {
    const name = shortName(agent.personName);
    return {
        id: agent.id,
        name,
        avatar: initialsOf(name),
        photo: agent.personPhoto || null,
        city: agent.city,
        coordinates: approximateLocation(agent.coordinates, agent.id),
        rating: agent.rating,
        reviews: agent.reviews,
        experience: agent.experience,
        services: agent.services,
        tags: agent.tags,
        startingPrice: agent.startingPrice,
        verified: Boolean(agent.verified) && !agent.sample,
        sample: Boolean(agent.sample),
    };
};

// True when text gives a way to reach someone directly: phone, email or link.
export const hasContactDetails = (text = '') => {
    const s = String(text);
    return /[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(s)
        || /(https?:\/\/|www\.|wa\.me|\b[\w-]+\.(com|pk|net|org)\b)/i.test(s)
        || /(\+|00)?\d(?:[\s().-]*\d){9,}/.test(s);
};
