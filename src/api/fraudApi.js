/**
 * Real API client for fraud_service backend (Bookooda Fraud Detection Service).
 * Place at: src/api/fraudApi.js
 *
 * Backend routes (see Back-End/fraud_service/app.py), port 8010:
 *   POST /fraud-alerts                        { subject_id, subject_type, category, risk_score, description, booking_id?, payment_id?, detection_source? } -> FraudAlertRead
 *   GET  /fraud-alerts                        ?subject_id&alert_status&risk_level&category&skip&limit -> FraudAlertRead[]
 *   GET  /fraud-alerts/{id}                                                                            -> FraudAlertRead
 *   POST /fraud-alerts/{id}/resolve           { status, resolved_by_id, resolution_notes? }            -> FraudAlertRead (409 if not open/auto_actioned)
 */
const BASE_URL = import.meta.env.VITE_FRAUD_SERVICE_URL || 'http://localhost:8010';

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

class FraudApi {
  // POST /fraud-alerts
  async createFraudAlert({ subjectId, subjectType, category, riskScore, description, bookingId, paymentId, detectionSource }) {
    const res = await fetch(`${BASE_URL}/fraud-alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject_id: subjectId,
        subject_type: subjectType,
        category,
        risk_score: riskScore,
        description,
        booking_id: bookingId ?? null,
        payment_id: paymentId ?? null,
        detection_source: detectionSource ?? 'rule_engine',
      }),
    });
    return handle(res);
  }

  // GET /fraud-alerts
  async listFraudAlerts({ subjectId, alertStatus, riskLevel, category, skip = 0, limit = 100 } = {}) {
    const params = new URLSearchParams();
    if (subjectId) params.set('subject_id', subjectId);
    if (alertStatus) params.set('alert_status', alertStatus);
    if (riskLevel) params.set('risk_level', riskLevel);
    if (category) params.set('category', category);
    params.set('skip', skip);
    params.set('limit', limit);
    const res = await fetch(`${BASE_URL}/fraud-alerts?${params.toString()}`);
    return handle(res);
  }

  // GET /fraud-alerts/{id}
  async getFraudAlert(id) {
    const res = await fetch(`${BASE_URL}/fraud-alerts/${id}`);
    return handle(res);
  }

  // POST /fraud-alerts/{id}/resolve — status must be 'resolved_valid' or 'resolved_fraud'
  async resolveFraudAlert(id, { status, resolvedById, resolutionNotes }) {
    const res = await fetch(`${BASE_URL}/fraud-alerts/${id}/resolve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status,
        resolved_by_id: resolvedById,
        resolution_notes: resolutionNotes ?? null,
      }),
    });
    return handle(res);
  }
}

export const fraudApi = new FraudApi();
export default fraudApi;
