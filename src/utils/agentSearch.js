// Finds agents for the "Find Trusted Agents" form.
// If nobody matches everything, it drops one wish at a time and says so,
// so the customer never lands on an empty map.
import { findCity } from '../data/pakistanCities';

// How countries are written in agents' services, when different from the country name
const COUNTRY_WORDS = {
    'United Kingdom': ['uk'],
    'United States': ['usa', 'us'],
    'United Arab Emirates': ['uae', 'dubai'],
    'Saudi Arabia': ['saudi', 'umrah', 'hajj'],
    'Türkiye': ['turkey'],
    Turkey: ['turkey'],
};
const SCHENGEN = ['France', 'Spain', 'Italy', 'Germany', 'Netherlands', 'Belgium', 'Austria', 'Greece',
    'Portugal', 'Switzerland', 'Sweden', 'Norway', 'Denmark', 'Finland', 'Poland', 'Czech Republic', 'Hungary',
    'Malta', 'Croatia', 'Iceland', 'Luxembourg', 'Slovakia', 'Slovenia', 'Estonia', 'Latvia', 'Lithuania',
    'Liechtenstein', 'Bulgaria', 'Romania'];

const VISA_TESTS = {
    study: (s) => /study|scholarship|ielts/.test(s),
    umrah: (s) => /umrah|hajj/.test(s),
    work: (s) => /work/.test(s),
    tourist: (s) => /\bvisa\b/.test(s) && !/study|umrah|hajj|insurance|work/.test(s),
};
const VISA_LABELS = { study: 'study visa', umrah: 'Umrah visa', work: 'work visa', tourist: 'tourist visa' };

const countryTest = (country) => {
    const words = [country.toLowerCase(), ...(COUNTRY_WORDS[country] || [])];
    if (SCHENGEN.includes(country)) words.push('schengen');
    return (s) => words.some((w) => ` ${s} `.includes(` ${w} `));
};

const distance = (a, b) => {
    const x = (a.lng - b.lng) * Math.cos(((a.lat + b.lat) / 2) * (Math.PI / 180));
    return Math.hypot(x, a.lat - b.lat);
};

const listAnd = (items) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : items[0]);

export const searchAgents = (agents, { country = '', visa = '', city = '', rating = '', budget = '' } = {}) => {
    const cityInfo = findCity(city);
    const minRating = Number(rating) || 0;
    const maxPrice = Number(budget) || 0;
    const visaTest = VISA_TESTS[visa];
    const wishes = {
        city: cityInfo && ((a) => a.city === cityInfo.name),
        rating: minRating > 0 && ((a) => a.rating >= minRating),
        budget: maxPrice > 0 && ((a) => a.startingPrice > 0 && a.startingPrice <= maxPrice),
    };
    const run = (use) => {
        const tests = [use.country && countryTest(country), use.visa && visaTest].filter(Boolean);
        return agents.filter((a) => (!use.city || wishes.city(a))
            && (!use.rating || wishes.rating(a))
            && (!use.budget || wishes.budget(a))
            // One service has to fit both the country and the visa type
            && (!tests.length || a.services.some((s) => tests.every((t) => t(s.toLowerCase())))
                // or the agent has done files for that country and offers that visa type
                || (use.country && a.files[country] > 0 && (!use.visa || a.services.some((s) => visaTest(s.toLowerCase()))))));
    };

    const asked = { country: Boolean(country), visa: Boolean(visaTest), city: Boolean(cityInfo), rating: minRating > 0, budget: maxPrice > 0 };
    const names = {
        country, city: cityInfo?.name, visa: VISA_LABELS[visa],
        rating: minRating >= 5 ? '5 stars' : `${minRating}+ stars`,
        budget: `up to PKR ${maxPrice.toLocaleString('en-US')}`,
    };
    const askedKeys = ['city', 'country', 'visa', 'rating', 'budget'].filter((k) => asked[k]);
    const title = askedKeys.map((k) => names[k]).join(' · ');

    // The city is kept longest: customers want someone near them
    const orders = [[], ['rating'], ['budget'], ['rating', 'budget'], ['visa'], ['rating', 'budget', 'visa'],
        ['country', 'visa'], ['rating', 'budget', 'country', 'visa']];
    for (const order of orders) {
        const drop = order.filter((k) => asked[k]);
        if (order.length && !drop.length) continue;
        const use = { ...asked };
        drop.forEach((k) => { use[k] = false; });
        const found = run(use);
        if (found.length) {
            return {
                title,
                agents: found,
                notice: drop.length
                    ? `No agent${asked.city ? ` in ${names.city}` : ''} matches ${listAnd(drop.map((k) => names[k]))} yet. Showing other agents${asked.city ? ` in ${names.city}` : ''}.`
                    : '',
            };
        }
    }
    if (cityInfo) {
        const near = [...agents].sort((a, b) => distance(a.coordinates, cityInfo) - distance(b.coordinates, cityInfo)).slice(0, 5);
        return { title, agents: near, notice: `No agent in ${names.city} yet. Showing the nearest agents.` };
    }
    return { title, agents, notice: 'No exact match yet. Showing all agents.' };
};
