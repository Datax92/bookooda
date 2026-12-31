import { useCallback, useState } from 'react';

// Where the customer is, for distances. Kept only in this browser tab.
const KEY = 'bookooda_my_place';

const read = () => {
    try {
        const place = JSON.parse(sessionStorage.getItem(KEY));
        return Number.isFinite(place?.lat) && Number.isFinite(place?.lng) ? place : null;
    } catch {
        return null;
    }
};

export const useMyPlace = () => {
    const [place, setPlace] = useState(read);
    const save = useCallback((next) => {
        setPlace(next);
        try {
            if (next) sessionStorage.setItem(KEY, JSON.stringify(next));
            else sessionStorage.removeItem(KEY);
        } catch { /* storage is off: the place still works on this page */ }
    }, []);
    return [place, save];
};
