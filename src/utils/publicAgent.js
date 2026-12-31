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

// How far the shown pin may be from the real office.
// `publicLocation` must be made once by the server when the agent registers: the real
// place moved by a random distance, then saved. Never work it out here (anyone could
// undo it) and never make a new one per visit (many visits would reveal the real place).
// Distances are measured from this point too.
export const APPROX_RADIUS_M = 600;

export const toPublicAgent = (agent) => {
    const name = shortName(agent.personName);
    return {
        id: agent.id,
        name,
        avatar: initialsOf(name),
        photo: agent.personPhoto || null,
        city: agent.city,
        coordinates: agent.publicLocation,
        area: agent.area || '', // empty in small towns, where it could give the agency away
        type: agent.type, // 'agency' (has an office) or 'individual' (works from home)
        completed: agent.completed,
        files: agent.files || {}, // finished visa files by country, counted by Bookooda
        replyTime: agent.replyTime,
        onTime: agent.onTime,
        languages: agent.languages,
        included: agent.included || [],
        notIncluded: agent.notIncluded || '',
        readyDays: agent.readyDays,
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
