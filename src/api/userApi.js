/**
 * Real API client for user_service backend (Bookooda Identity Service).
 * Place at: src/api/userApi.js
 *
 * Backend routes (see Back-End/user_service/app.py), port 8002:
 *   POST /register        { full_name, email?, phone?, password, role? } -> TokenResponse
 *   POST /login            { identifier, password }                     -> TokenResponse
 *   POST /refresh           { refresh_token }                            -> TokenResponse
 *   POST /logout            { refresh_token }                            -> { revoked }
 *   GET  /me                (Bearer token)                               -> UserRead
 *   GET  /users              (Bearer token)                              -> UserRead[]
 *   GET  /users/{id}         (Bearer token)                              -> UserRead
 *   PUT  /users/{id}         (Bearer token)                              -> UserRead
 *   DELETE /users/{id}       (Bearer token)                              -> { deleted }
 */
const BASE_URL = import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:8002';

async function handle(res) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    let message = `Request failed (${res.status})`;
    if (typeof err.detail === 'string') {
      message = err.detail;
    } else if (Array.isArray(err.detail)) {
      message = err.detail.map(d => `${d.loc ? d.loc.slice(1).join('.') + ': ' : ''}${d.msg}`).join('; ');
    } else if (err.message) {
      message = err.message;
    }
    throw new Error(message);
  }
  return res.json();
}

class UserApi {
  // POST /register — signup. Returns TokenResponse { access_token, refresh_token, token_type }.
  async signup({ full_name, email, phone, password, role }) {
    const res = await fetch(`${BASE_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name, email, phone, password, role }),
    });
    return handle(res); // { access_token, refresh_token, token_type }
  }

  // POST /login — identifier (email or phone) + password, JSON body.
  async login(identifier, password) {
    const res = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });
    return handle(res); // { access_token, refresh_token, token_type }
  }

  // POST /refresh — rotate refresh token, get new access token.
  async refresh(refresh_token) {
    const res = await fetch(`${BASE_URL}/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token }),
    });
    return handle(res);
  }

  // POST /logout — revoke refresh token.
  async logout(refresh_token) {
    const res = await fetch(`${BASE_URL}/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token }),
    });
    return handle(res); // { revoked: true/false }
  }

  // GET /me — needs Bearer token, returns current user.
  async getCurrentUser(token) {
    const res = await fetch(`${BASE_URL}/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return handle(res);
  }

  // GET /users — needs Bearer token (any authenticated user, per current backend).
  async listUsers(token) {
    const res = await fetch(`${BASE_URL}/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return handle(res);
  }

  // GET /users/{id} — needs Bearer token.
  async getUser(id, token) {
    const res = await fetch(`${BASE_URL}/users/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return handle(res);
  }

  // PUT /users/{id} — needs Bearer token.
  async updateUser(id, updates, token) {
    const res = await fetch(`${BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updates),
    });
    return handle(res);
  }

  // DELETE /users/{id} — needs Bearer token.
  async deleteUser(id, token) {
    const res = await fetch(`${BASE_URL}/users/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    return handle(res); // { deleted: true }
  }
}

export const userApi = new UserApi();