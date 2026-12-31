/**
 * Real API client for booking_service backend.
 * Place at: src/api/bookingApi.js
 */
const BASE_URL = import.meta.env.VITE_BOOKING_SERVICE_URL || 'http://localhost:8004';

class BookingApi {
  // POST /bookings
  async createBooking({ userId, agentId, serviceType, scheduledDate, notes }) {
    const res = await fetch(`${BASE_URL}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        agent_id: agentId,
        service_type: serviceType,
        scheduled_date: scheduledDate || undefined,
        notes: notes || undefined,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to create booking');
    }
    return res.json();
  }

  // GET /bookings/{id}
  async getBooking(bookingId) {
    const res = await fetch(`${BASE_URL}/bookings/${bookingId}`);
    if (!res.ok) throw new Error('Booking not found');
    return res.json();
  }

  // GET /bookings/{id}/agent-contact — NOT BUILT ON THE SERVER YET.
  // The server must check the login token, that the booking is this user's and that it
  // is fully paid, and only then return { name, agency_name, phone, whatsapp, email,
  // address, license_number }. Unpaid -> 402 or 403, treated as null (locked).
  async getAgentContact(bookingId) {
    const res = await fetch(`${BASE_URL}/bookings/${encodeURIComponent(bookingId)}/agent-contact`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('bookooda_token') || ''}` },
    });
    if (res.status === 402 || res.status === 403) return null;
    if (!res.ok) throw new Error('Failed to load agent details');
    return res.json();
  }

  // GET /bookings/user/{user_id}
  async listByUser(userId) {
    const res = await fetch(`${BASE_URL}/bookings/user/${userId}`);
    if (!res.ok) throw new Error('Failed to load bookings');
    return res.json();
  }

  // GET /bookings/agent/{agent_id}?status=
  async listByAgent(agentId, status) {
    const params = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await fetch(`${BASE_URL}/bookings/agent/${agentId}${params}`);
    if (!res.ok) throw new Error('Failed to load requests');
    return res.json();
  }

  // PUT /bookings/{id}/confirm
  async confirmBooking(bookingId, totalAmount) {
    const res = await fetch(`${BASE_URL}/bookings/${bookingId}/confirm`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ total_amount: totalAmount ?? undefined }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to confirm booking');
    }
    return res.json();
  }

  // PUT /bookings/{id}/reject
  async rejectBooking(bookingId, rejectionReason) {
    const res = await fetch(`${BASE_URL}/bookings/${bookingId}/reject`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rejection_reason: rejectionReason }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to reject booking');
    }
    return res.json();
  }

  // PUT /bookings/{id}/start
  async startBooking(bookingId) {
    const res = await fetch(`${BASE_URL}/bookings/${bookingId}/start`, {
      method: 'PUT',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to start booking');
    }
    return res.json();
  }

  // PUT /bookings/{id}/complete
  async completeBooking(bookingId) {
    const res = await fetch(`${BASE_URL}/bookings/${bookingId}/complete`, {
      method: 'PUT',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to complete booking');
    }
    return res.json();
  }

  // PUT /bookings/{id}/cancel
  async cancelBooking(bookingId) {
    const res = await fetch(`${BASE_URL}/bookings/${bookingId}/cancel`, {
      method: 'PUT',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to cancel booking');
    }
    return res.json();
  }
}

export const bookingApi = new BookingApi();