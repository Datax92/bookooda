const SHORT = { 'United Kingdom': 'UK', 'United States': 'USA', 'United Arab Emirates': 'UAE' };
export const shortCountry = (country) => SHORT[country] || country;

export const filesFor = (agent, country) => (country && agent.files[country]) || 0;
