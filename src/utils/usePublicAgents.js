import { useEffect, useState } from 'react';
import { request } from '../api/http';
import { publicAgents as samples } from '../data/publicAgents';

let cache = null; // asked once per visit, shared by all pages

// Approved agents from the server first, then the samples. Without the server only the samples show.
export const usePublicAgents = () => {
    const [agents, setAgents] = useState(cache);
    useEffect(() => {
        if (cache) return undefined;
        let active = true;
        request('GET', '/agents')
            .then((real) => { cache = [...real, ...samples]; return cache; }, () => samples)
            .then((list) => active && setAgents(list));
        return () => { active = false; };
    }, []);
    return { agents: agents || samples, loading: !agents };
};

export const findAgent = (agents, id) => agents.find((a) => String(a.id) === String(id));
