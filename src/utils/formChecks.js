// Helpers shared by the registration forms

export const isEmpty = (value) =>
    value === undefined || value === null || String(value).trim() === '' || value.length === 0;

// { field: message } for every required field that is still empty
export const missingFields = (data, fields) =>
    Object.fromEntries(fields.filter((field) => isEmpty(data[field])).map((field) => [field, 'This is required']));

// Brings the first error message into view, once the page has drawn it
export const scrollToFirstError = () => {
    setTimeout(() => {
        const messages = [...document.querySelectorAll('p[class*="text-red-"], span[class*="text-red-"]')];
        messages
            .find((el) => el.offsetParent && el.textContent.trim().length > 1)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
};

export const GUIDE_FIELDS = ['igRegion', 'igDayRange', 'igPastPlaces', 'igExperience', 'igLanguages', 'igCertificates', 'igGroupPhotos'];
