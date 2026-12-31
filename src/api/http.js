// Calls Bookooda's own server (api/index.js). The login is a cookie the browser sends by itself.
export const request = async (method, path, body) => {
    let res;
    try {
        res = await fetch(`/api${path}`, {
            method,
            credentials: 'same-origin',
            headers: method === 'GET' ? undefined : { 'Content-Type': 'application/json' },
            body: method === 'GET' ? undefined : JSON.stringify(body || {}),
        });
    } catch {
        throw new Error('No connection. Please check your internet and try again.');
    }
    const data = await res.json().catch(() => null);
    if (!res.ok || data === null) throw new Error(data?.detail || 'Something went wrong. Please try again.');
    return data;
};
