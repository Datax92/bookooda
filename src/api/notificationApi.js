/**
 * Real API client for notification_service backend (Bookooda Notification Service).
 * Place at: src/api/notificationApi.js
 *
 * Backend routes (see Back-End/notification_service/app.py), port 8008:
 *   POST /notifications                     { recipient_id, type, title, body, channel? } -> NotificationRead
 *   GET  /notifications                     ?recipient_id&notification_type&is_read&skip&limit -> NotificationRead[]
 *   POST /notifications/read-all             { recipient_id }                              -> { marked_read: number }
 *   GET  /notifications/{id}                                                               -> NotificationRead
 *   PATCH /notifications/{id}                { is_read?, title?, body? }                   -> NotificationRead
 *   POST /notifications/{id}/read                                                          -> NotificationRead
 */
const BASE_URL = import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:8008';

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

class NotificationApi {
  // POST /notifications
  // type: booking | payment | chat | dispute | subscription | fraud | system
  // channel: in_app | email | sms | push (default in_app)
  async createNotification({ recipientId, type, title, body, channel = 'in_app' }) {
    const res = await fetch(`${BASE_URL}/notifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient_id: recipientId,
        type,
        title,
        body,
        channel,
      }),
    });
    return handle(res);
  }

  // GET /notifications
  async fetchNotifications({ recipientId, notificationType, isRead, skip = 0, limit = 100 } = {}) {
    const params = new URLSearchParams();
    if (recipientId) params.set('recipient_id', recipientId);
    if (notificationType) params.set('notification_type', notificationType);
    if (isRead !== undefined && isRead !== null) params.set('is_read', isRead);
    params.set('skip', skip);
    params.set('limit', limit);
    const res = await fetch(`${BASE_URL}/notifications?${params.toString()}`);
    return handle(res);
  }

  // GET /notifications/{id}
  async getNotification(id) {
    const res = await fetch(`${BASE_URL}/notifications/${id}`);
    return handle(res);
  }

  // PATCH /notifications/{id}
  async updateNotification(id, { isRead, title, body } = {}) {
    const payload = {};
    if (isRead !== undefined) payload.is_read = isRead;
    if (title !== undefined) payload.title = title;
    if (body !== undefined) payload.body = body;
    const res = await fetch(`${BASE_URL}/notifications/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handle(res);
  }

  // POST /notifications/{id}/read
  async markAsRead(id) {
    const res = await fetch(`${BASE_URL}/notifications/${id}/read`, {
      method: 'POST',
    });
    return handle(res);
  }

  // POST /notifications/read-all
  async markAllAsRead(recipientId) {
    const res = await fetch(`${BASE_URL}/notifications/read-all`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient_id: recipientId }),
    });
    return handle(res);
  }
}

export default new NotificationApi();
