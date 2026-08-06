/**
 * Real API client for catalog_service backend.
 * Place at: src/api/catalogApi.js
 * Backend port default: 8005
 */
const BASE_URL = import.meta.env.VITE_CATALOG_SERVICE_URL || 'http://localhost:8005';

async function handleResponse(res, fallbackMessage) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const message = err.detail || err.message || fallbackMessage || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return res.json();
}

class CatalogApi {
  // POST /services
  async createService(serviceData) {
    const res = await fetch(`${BASE_URL}/services`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(serviceData),
    });
    return handleResponse(res, 'Failed to create catalog service');
  }

  // GET /services/search
  async searchServices({ serviceType, country, city, skip, limit } = {}) {
    const params = new URLSearchParams();
    if (serviceType) params.set('service_type', serviceType);
    if (country) params.set('country', country);
    if (city) params.set('city', city);
    if (typeof skip !== 'undefined') params.set('skip', String(skip));
    if (typeof limit !== 'undefined') params.set('limit', String(limit));
    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`${BASE_URL}/services/search${query}`);
    return handleResponse(res, 'Failed to search catalog services');
  }

  // GET /services/agent/{agent_id}
  async listServicesByAgent(agentId, includeInactive = false) {
    const params = includeInactive ? `?include_inactive=true` : '';
    const res = await fetch(`${BASE_URL}/services/agent/${agentId}${params}`);
    return handleResponse(res, 'Failed to load agent services');
  }

  // GET /services/{service_id}
  async getService(serviceId) {
    const res = await fetch(`${BASE_URL}/services/${serviceId}`);
    return handleResponse(res, 'Service not found');
  }

  // PUT /services/{service_id}
  async updateService(serviceId, updates) {
    const res = await fetch(`${BASE_URL}/services/${serviceId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return handleResponse(res, 'Failed to update catalog service');
  }

  // DELETE /services/{service_id}
  async deactivateService(serviceId) {
    const res = await fetch(`${BASE_URL}/services/${serviceId}`, {
      method: 'DELETE',
    });
    return handleResponse(res, 'Failed to deactivate catalog service');
  }

  // POST /services/{service_id}/packages
  async addPackage(serviceId, packageData) {
    const res = await fetch(`${BASE_URL}/services/${serviceId}/packages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(packageData),
    });
    return handleResponse(res, 'Failed to add package');
  }

  // GET /services/{service_id}/packages
  async listPackages(serviceId, includeInactive = false) {
    const params = includeInactive ? `?include_inactive=true` : '';
    const res = await fetch(`${BASE_URL}/services/${serviceId}/packages${params}`);
    return handleResponse(res, 'Failed to load service packages');
  }

  // PUT /packages/{package_id}
  async updatePackage(packageId, updates) {
    const res = await fetch(`${BASE_URL}/packages/${packageId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return handleResponse(res, 'Failed to update package');
  }

  // DELETE /packages/{package_id}
  async deactivatePackage(packageId) {
    const res = await fetch(`${BASE_URL}/packages/${packageId}`, {
      method: 'DELETE',
    });
    return handleResponse(res, 'Failed to deactivate package');
  }
}

export const catalogApi = new CatalogApi();
