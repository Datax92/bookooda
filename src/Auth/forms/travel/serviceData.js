// The answers and files of the chosen services, named the way the admin reads them
const SERVICES = {
    visa_process: ['Visa process', { vpCountries: 'countries', vpProcessingTime: 'days', vpDescription: 'description' }, { vpCertificates: 'certificates', vpSuccessDocs: 'past work' }],
    visa_filing: ['Visa filing', { vfCountries: 'countries', vfSpecificServices: 'services', vfPrepTime: 'days', vfMethod: 'method' }, { vfSampleDocs: 'sample' }],
    request_letter: ['Request letter', { rlTypes: 'types', rlLanguages: 'languages', rlTurnaround: 'days' }, {}],
    travel_guide: ['Travel guide', { tgRegion: 'regions', tgLanguages: 'languages', tgGroups: 'groups', tgVehicle: 'vehicle' }, {}],
    individual_guide: ['Tour guide', { igRegion: 'regions', igDayRange: 'minimum days', igPastPlaces: 'past places', igExperience: 'experience', igLanguages: 'languages' }, { igCertificates: 'certificates', igGroupPhotos: 'group photos' }],
    umrah: ['Umrah', { umrahLicenseNumber: 'licence number', umrahExperience: 'experience' }, { umrahLicense: 'licence', umrahCertificates: 'certificates' }],
    group_tours: ['Group tours', { gtDestinations: 'destinations', gtSpecialty: 'specialty', gtGroupSize: 'group size', gtGuide: 'guide' }, { gtLicense: 'licence', gtPortfolio: 'past work' }],
};

const collect = (data, part, change = (x) => x) => Object.fromEntries((data.services || []).flatMap((id) => {
    const [title] = SERVICES[id];
    return Object.entries(SERVICES[id][part]).map(([field, label]) => [`${title}: ${label}`, change(data[field])]);
}));
const readable = (value) => (Array.isArray(value) ? value.join(', ') : typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value);

export const serviceDetails = (data) => collect(data, 1, readable);
export const serviceFiles = (data) => collect(data, 2);
