// Choices for the part of an agent's profile that customers see before booking.
// Only fixed choices and numbers, so nobody can put a phone number or agency name there.
export const VISA_COUNTRIES = ['UK', 'USA', 'Canada', 'Australia', 'Germany', 'France', 'Italy', 'Spain', 'Schengen', 'Turkey', 'UAE', 'Saudi', 'Malaysia', 'Thailand', 'Azerbaijan', 'China'];

export const PUBLIC_SERVICES = [
    ...VISA_COUNTRIES.map((country) => `${country} Visa`),
    'Study Visa', 'Work Visa', 'Umrah Packages', 'Flight Booking', 'Hotel Booking', 'Travel Insurance', 'Tour Guide', 'Group Tours',
];

export const PUBLIC_LANGUAGES = ['Urdu', 'English', 'Punjabi', 'Pashto', 'Sindhi', 'Balochi', 'Saraiki', 'Arabic', 'Persian', 'Hindi', 'French', 'Spanish'];

export const EMPTY_LISTING = { services: [], languages: [], startingPrice: '', years: '' };

export const listingErrors = (listing) => {
    const errors = {};
    if (!listing.services.length) errors.services = 'Please choose at least one service';
    if (!listing.languages.length) errors.languages = 'Please choose at least one language';
    if (!(Number(listing.startingPrice) >= 1)) errors.startingPrice = 'Please enter your starting price';
    if (!(Number(listing.years) >= 1)) errors.years = 'Please enter your years of experience';
    return errors;
};

// The words the search page filters by
export const tagFor = (service) => {
    if (service === 'Study Visa') return 'Study Consultant';
    if (/Visa$/.test(service)) return 'Visa Expert';
    return {
        'Umrah Packages': 'Umrah Specialist',
        'Flight Booking': 'Flight Specialist',
        'Hotel Booking': 'Hotel Specialist',
        'Travel Insurance': 'Insurance Provider',
    }[service] || 'Travel Agent';
};
