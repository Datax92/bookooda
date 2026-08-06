/**
 * Real API client for admin_service backend (Bookooda Admin Service).
 * Place at: src/api/adminApi.js
 *
 * Backend routes (see Back-End/admin_service/app.py), port 8011:
 *   POST /admin/action-logs          { actor_id, action, target_type, target_id?, notes? } -> AdminActionLogRead
 *   GET  /admin/action-logs           ?actor_id&admin_action&skip&limit                     -> AdminActionLogRead[]
 *   POST /admin/metrics                { period, period_start, total_users, ... }            -> MetricSnapshotRead
 *   GET  /admin/metrics                 ?metric_period&skip&limit                            -> MetricSnapshotRead[]
 *   GET  /admin/metrics/latest           ?metric_period (required)                           -> MetricSnapshotRead
 *   GET  /admin/metrics/{snapshot_id}                                                        -> MetricSnapshotRead
 */
const BASE_URL = import.meta.env.VITE_ADMIN_SERVICE_URL || 'http://localhost:8011';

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

class AdminApi {
  // POST /admin/action-logs
  // action: verify_agent | suspend_user | suspend_agent | approve_agent |
  //         update_commission | update_subscription_plan | resolve_dispute |
  //         override_escrow | other
  // target_type: user | agent | booking | payment | dispute | subscription | system
  async createActionLog({ actorId, action, targetType, targetId, notes }) {
    const res = await fetch(`${BASE_URL}/admin/action-logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actor_id: actorId,
        action,
        target_type: targetType,
        target_id: targetId ?? null,
        notes: notes ?? null,
      }),
    });
    return handle(res);
  }

  // GET /admin/action-logs
  async listActionLogs({ actorId, action, skip = 0, limit = 100 } = {}) {
    const params = new URLSearchParams();
    if (actorId) params.set('actor_id', actorId);
    if (action) params.set('admin_action', action);
    params.set('skip', skip);
    params.set('limit', limit);
    const res = await fetch(`${BASE_URL}/admin/action-logs?${params.toString()}`);
    return handle(res);
  }

  // POST /admin/metrics
  async createMetricSnapshot(data) {
    const res = await fetch(`${BASE_URL}/admin/metrics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handle(res);
  }

  // GET /admin/metrics
  async listMetricSnapshots({ period, skip = 0, limit = 100 } = {}) {
    const params = new URLSearchParams();
    if (period) params.set('metric_period', period);
    params.set('skip', skip);
    params.set('limit', limit);
    const res = await fetch(`${BASE_URL}/admin/metrics?${params.toString()}`);
    return handle(res);
  }

  // GET /admin/metrics/latest?metric_period=... — 404 if none, treated as null
  async latestMetricSnapshot(period) {
    const params = new URLSearchParams({ metric_period: period });
    const res = await fetch(`${BASE_URL}/admin/metrics/latest?${params.toString()}`);
    if (res.status === 404) return null;
    return handle(res);
  }

  // GET /admin/metrics/{snapshot_id}
  async getMetricSnapshot(snapshotId) {
    const res = await fetch(`${BASE_URL}/admin/metrics/${snapshotId}`);
    if (res.status === 404) return null;
    return handle(res);
  }
}

export const adminApi = new AdminApi();
