/**
 * Real API client for agent_service backend.
 * Place at: src/api/agentApi.js
 */
const BASE_URL = import.meta.env.VITE_AGENT_SERVICE_URL || 'http://localhost:8003';

class AgentApi {
  // POST /addAgent
  async createAgent(data) {
    const res = await fetch(`${BASE_URL}/addAgent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Agent registration failed');
    }
    return res.json(); // returns created Agent
  }

  // GET /getAgentByUser/{user_id} — returns 404 if none yet, treated as null
  async getAgentByUserId(userId) {
    const res = await fetch(`${BASE_URL}/getAgentByUser/${userId}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Failed to fetch agent profile');
    return res.json();
  }

  // GET /getAsingleagent/{agent_id}
  async getAgent(agentId) {
    const res = await fetch(`${BASE_URL}/getAsingleagent/${agentId}`);
    if (!res.ok) throw new Error('Agent not found');
    return res.json();
  }

  // GET /agents
  async listAgents({ agentType, verificationStatus } = {}) {
    const params = new URLSearchParams();
    if (agentType) params.set('agent_type', agentType);
    if (verificationStatus) params.set('verification_status', verificationStatus);
    const res = await fetch(`${BASE_URL}/agents?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to list agents');
    return res.json();
  }

  // GET /searchAgents
  async searchAgents({ specialization, country, city } = {}) {
    const params = new URLSearchParams();
    if (specialization) params.set('specialization', specialization);
    if (country) params.set('country', country);
    if (city) params.set('city', city);
    const res = await fetch(`${BASE_URL}/searchAgents?${params.toString()}`);
    if (!res.ok) throw new Error('Search failed');
    return res.json();
  }

  // PUT /updateAgent/{agent_id}
  async updateAgent(agentId, updates) {
    const res = await fetch(`${BASE_URL}/updateAgent/${agentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Update failed');
    }
    return res.json();
  }

  // PUT /agents/{agent_id}/verification — privileged, state-machine guarded.
  // Backend allows only: pending -> verified|rejected, verified -> suspended,
  // suspended -> verified|rejected, rejected -> pending. Any other transition
  // (or setting the same status again) throws a 409 with a descriptive message.
  async updateVerificationStatus(agentId, verificationStatus) {
    const res = await fetch(`${BASE_URL}/agents/${agentId}/verification`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verification_status: verificationStatus }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Verification status update failed');
    }
    return res.json();
  }

  // DELETE /deleteAgent/{agent_id}
  async deleteAgent(agentId) {
    const res = await fetch(`${BASE_URL}/deleteAgent/${agentId}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete failed');
    return res.json();
  }

  // POST /agents/{agent_id}/documents
  async addDocument(agentId, { documentType, fileUrl }) {
    const res = await fetch(`${BASE_URL}/agents/${agentId}/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ document_type: documentType, file_url: fileUrl }),
    });
    if (!res.ok) throw new Error('Document upload failed');
    return res.json();
  }

  // ⚠️ STILL MOCKED — used by travel/company onboarding (Step6Services.jsx).
  // agent_service has no matching "/services" concept yet; needs its own
  // schema/design pass before being wired for real (see handoff notes).
  async submitService(serviceId, serviceData) {
    console.log(`[MOCK] Submitting service: ${serviceId}`, serviceData);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: `${serviceId} details submitted successfully.`,
          verificationId: `VER-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        });
      }, 800);
    });
  }

  async finalizeOnboarding(agentData) {
    console.log('[MOCK] Finalizing agent onboarding', agentData);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, message: 'Agent profile created and pending verification.' });
      }, 1200);
    });
  }
}

export const agentApi = new AgentApi();