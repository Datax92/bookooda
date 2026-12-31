/**
 * Real API client for review_service backend (Bookooda Review Service).
 * Place at: src/api/reviewApi.js
 *
 * Backend routes (see Back-End/review_service/app.py), port 8006:
 *   POST /reviews                    { user_id, agent_id, booking_id, rating, comment? } -> ReviewRead (409 if booking already reviewed)
 *   GET  /reviews                    ?agent_id&user_id&skip&limit                        -> ReviewRead[]
 *   GET  /reviews/{id}                                                                   -> ReviewRead
 *   PATCH /reviews/{id}              { rating?, comment?, is_flagged? }                  -> ReviewRead
 *   POST /reviews/{id}/flag                                                              -> ReviewRead
 */
import { hasContactDetails } from '../utils/publicAgent';

const BASE_URL = import.meta.env.VITE_REVIEW_SERVICE_URL || 'http://localhost:8006';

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

class ReviewApi {
  // POST /reviews — one review per booking, 409 if already exists
  async createReview({ userId, agentId, bookingId, rating, comment }) {
    if (hasContactDetails(comment)) {
      throw new Error('Please remove phone numbers, emails and links from your review.');
    }
    const res = await fetch(`${BASE_URL}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        agent_id: agentId,
        booking_id: bookingId,
        rating,
        comment: comment ?? null,
      }),
    });
    return handle(res);
  }

  // GET /reviews
  async listReviews({ agentId, userId, skip = 0, limit = 100 } = {}) {
    const params = new URLSearchParams();
    if (agentId) params.set('agent_id', agentId);
    if (userId) params.set('user_id', userId);
    params.set('skip', skip);
    params.set('limit', limit);
    const res = await fetch(`${BASE_URL}/reviews?${params.toString()}`);
    return handle(res);
  }

  // GET /reviews/{id}
  async getReview(id) {
    const res = await fetch(`${BASE_URL}/reviews/${id}`);
    return handle(res);
  }

  // PATCH /reviews/{id}
  async updateReview(id, { rating, comment, isFlagged } = {}) {
    const payload = {};
    if (rating !== undefined) payload.rating = rating;
    if (comment !== undefined) payload.comment = comment;
    if (isFlagged !== undefined) payload.is_flagged = isFlagged;
    const res = await fetch(`${BASE_URL}/reviews/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handle(res);
  }

  // POST /reviews/{id}/flag
  async flagReview(id) {
    const res = await fetch(`${BASE_URL}/reviews/${id}/flag`, {
      method: 'POST',
    });
    return handle(res);
  }
}

export const reviewApi = new ReviewApi();
export default reviewApi;
