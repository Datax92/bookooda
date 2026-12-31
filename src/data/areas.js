// Areas a customer can pick as "your area" to see how far agents are. [name, lat, lng], roughly the middle.
export const AREAS = {
    Islamabad: [['Blue Area', 33.712, 73.06], ['E-11', 33.699, 72.979], ['F-6', 33.729, 73.075], ['F-7', 33.7215, 73.054], ['F-8', 33.71, 73.04], ['F-10', 33.695, 73.012], ['F-11', 33.684, 72.988], ['G-6', 33.715, 73.086], ['G-7', 33.706, 73.068], ['G-8', 33.697, 73.05], ['G-9', 33.689, 73.03], ['G-10', 33.677, 73.014], ['G-11', 33.669, 72.998], ['G-13', 33.648, 72.965], ['H-8', 33.683, 73.066], ['I-8', 33.668, 73.075], ['I-9', 33.659, 73.054], ['I-10', 33.648, 73.038], ['Bahria Enclave', 33.69, 73.215], ['Bani Gala', 33.71, 73.155], ['DHA Phase 2', 33.533, 73.165]],
    Rawalpindi: [['Saddar', 33.597, 73.052], ['Satellite Town', 33.637, 73.068], ['Commercial Market', 33.633, 73.074], ['Raja Bazaar', 33.617, 73.057], ['Chaklala', 33.592, 73.095], ['Bahria Town', 33.525, 73.105], ['Adyala Road', 33.553, 73.035], ['Westridge', 33.607, 73.022]],
    Lahore: [['Gulberg', 31.516, 74.348], ['DHA', 31.472, 74.405], ['Johar Town', 31.468, 74.279], ['Model Town', 31.485, 74.326], ['Garden Town', 31.503, 74.322], ['Iqbal Town', 31.51, 74.285], ['Cantt', 31.533, 74.385], ['Wapda Town', 31.434, 74.265], ['Bahria Town', 31.368, 74.185], ['Walled City', 31.583, 74.32]],
    Karachi: [['Clifton', 24.821, 67.032], ['DHA', 24.797, 67.062], ['Saddar', 24.86, 67.023], ['PECHS', 24.87, 67.06], ['Gulshan-e-Iqbal', 24.918, 67.095], ['Gulistan-e-Jauhar', 24.918, 67.13], ['North Nazimabad', 24.942, 67.045], ['Shahrah-e-Faisal', 24.866, 67.079], ['Korangi', 24.834, 67.134], ['Malir', 24.893, 67.2]],
};

export const findArea = (city, area) => {
    const row = AREAS[city]?.find(([name]) => name === area);
    return row && { label: `${area}, ${city}`, lat: row[1], lng: row[2] };
};
