import { request } from './http';

// Accounts, applications of providers, and the admin's review of them
export const userApi = {
    me: () => request('GET', '/me').then(({ user }) => user),
    register: (account) => request('POST', '/register', account),
    login: (email, password) => request('POST', '/login', { email, password }),
    logout: () => request('POST', '/logout'),
    submitApplication: (details) => request('POST', '/application', { details }),
    addDocument: (document) => request('POST', '/documents', document),

    // Admin only
    listApplications: () => request('GET', '/applications'),
    reviewApplication: (id, status, notes) => request('PUT', `/applications/${id}`, { status, notes }),
    listUsers: () => request('GET', '/users'),
};
