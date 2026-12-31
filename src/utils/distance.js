// Rough road distance in km between two points: the straight line plus 30%.
export const roadKm = (a, b) => {
    const x = (a.lng - b.lng) * Math.cos(((a.lat + b.lat) / 2) * (Math.PI / 180)) * 111.3;
    const km = Math.hypot(x, (a.lat - b.lat) * 111.3) * 1.3;
    if (km >= 20) return Math.round(km);
    return Math.max(0.5, Math.round(km * 4) / 4);
};

export const kmText = (km) => `about ${km.toLocaleString('en-US')} km from you`;
