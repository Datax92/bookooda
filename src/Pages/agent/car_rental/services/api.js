/**
 * API Service Layer for Car Rental Dashboard
 * 
 * This service abstracts all data operations and provides a clean interface
 * for components to interact with data storage (currently localStorage,
 * but can be easily swapped with real API calls).
 */

// Helper to get user-scoped storage key
const getStorageKey = (baseKey, userEmail) => {
  return userEmail ? `bookooda_${baseKey}_${userEmail}` : `bookooda_${baseKey}_guest`;
};

// Simulate API delay for realistic loading states
const simulateDelay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

// ============================================================================
// FLEET / CARS API
// ============================================================================

export const carsApi = {
  async getAll(userEmail) {
    await simulateDelay();
    const key = getStorageKey('fleet', userEmail);
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  },

  async getById(id, userEmail) {
    const cars = await this.getAll(userEmail);
    return cars.find(car => car.id === id);
  },

  async create(carData, userEmail) {
    await simulateDelay();
    const cars = await this.getAll(userEmail);
    const newCar = {
      ...carData,
      id: `CAR-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [...cars, newCar];
    const key = getStorageKey('fleet', userEmail);
    localStorage.setItem(key, JSON.stringify(updated));
    return newCar;
  },

  async update(id, updates, userEmail) {
    await simulateDelay();
    const cars = await this.getAll(userEmail);
    const updated = cars.map(car => car.id === id ? { ...car, ...updates } : car);
    const key = getStorageKey('fleet', userEmail);
    localStorage.setItem(key, JSON.stringify(updated));
    return updated.find(car => car.id === id);
  },

  async delete(id, userEmail) {
    await simulateDelay();
    const cars = await this.getAll(userEmail);
    const updated = cars.filter(car => car.id !== id);
    const key = getStorageKey('fleet', userEmail);
    localStorage.setItem(key, JSON.stringify(updated));
    return true;
  },

  async bulkUpdateStatus(ids, status, userEmail) {
    await simulateDelay();
    const cars = await this.getAll(userEmail);
    const updated = cars.map(car => 
      ids.includes(car.id) ? { ...car, status } : car
    );
    const key = getStorageKey('fleet', userEmail);
    localStorage.setItem(key, JSON.stringify(updated));
    return updated.filter(car => ids.includes(car.id));
  },
};

// ============================================================================
// BOOKINGS API
// ============================================================================

export const bookingsApi = {
  async getAll(userEmail) {
    await simulateDelay();
    const key = getStorageKey('requests', userEmail);
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  },

  async getById(id, userEmail) {
    const bookings = await this.getAll(userEmail);
    return bookings.find(booking => booking.id === id);
  },

  async updateStatus(id, status, userEmail) {
    await simulateDelay();
    const bookings = await this.getAll(userEmail);
    const updated = bookings.map(booking =>
      booking.id === id ? { ...booking, status } : booking
    );
    const key = getStorageKey('requests', userEmail);
    localStorage.setItem(key, JSON.stringify(updated));
    return updated.find(booking => booking.id === id);
  },

  async bulkUpdateStatus(ids, status, userEmail) {
    await simulateDelay();
    const bookings = await this.getAll(userEmail);
    const updated = bookings.map(booking =>
      ids.includes(booking.id) ? { ...booking, status } : booking
    );
    const key = getStorageKey('requests', userEmail);
    localStorage.setItem(key, JSON.stringify(updated));
    return updated.filter(booking => ids.includes(booking.id));
  },
};

// ============================================================================
// CUSTOMERS API
// ============================================================================

export const customersApi = {
  async getAll(userEmail) {
    await simulateDelay();
    // Extract unique customers from bookings
    const bookings = await bookingsApi.getAll(userEmail);
    const customerMap = new Map();

    bookings.forEach(booking => {
      const key = booking.email || booking.phone;
      if (!customerMap.has(key)) {
        customerMap.set(key, {
          id: `CUST-${customerMap.size + 1}`,
          name: booking.customerName,
          email: booking.email,
          phone: booking.phone,
          totalBookings: 0,
          totalSpent: 0,
          lastBooking: null,
          status: 'active',
        });
      }
      const customer = customerMap.get(key);
      customer.totalBookings++;
      customer.totalSpent += booking.totalCost || 0;
      if (!customer.lastBooking || new Date(booking.startDate) > new Date(customer.lastBooking)) {
        customer.lastBooking = booking.startDate;
      }
    });

    return Array.from(customerMap.values());
  },

  async getById(id, userEmail) {
    const customers = await this.getAll(userEmail);
    return customers.find(customer => customer.id === id);
  },

  async updateStatus(id, status, userEmail) {
    // For now, this would need to be stored separately
    // In a real app, this would update a customers table
    await simulateDelay();
    return { id, status };
  },
};

// ============================================================================
// REVIEWS API
// ============================================================================

export const reviewsApi = {
  async getAll(userEmail) {
    await simulateDelay();
    const key = getStorageKey('reviews', userEmail);
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  },

  async reply(id, replyText, userEmail) {
    await simulateDelay();
    const reviews = await this.getAll(userEmail);
    const updated = reviews.map(review =>
      review.id === id ? { ...review, reply: replyText } : review
    );
    const key = getStorageKey('reviews', userEmail);
    localStorage.setItem(key, JSON.stringify(updated));
    return updated.find(review => review.id === id);
  },

  async deleteReply(id, userEmail) {
    return this.reply(id, '', userEmail);
  },

  async flag(id, userEmail) {
    await simulateDelay();
    const reviews = await this.getAll(userEmail);
    const updated = reviews.map(review =>
      review.id === id ? { ...review, reported: !review.reported } : review
    );
    const key = getStorageKey('reviews', userEmail);
    localStorage.setItem(key, JSON.stringify(updated));
    return updated.find(review => review.id === id);
  },
};

// ============================================================================
// NOTIFICATIONS API
// ============================================================================

export const notificationsApi = {
  async getAll(userEmail) {
    await simulateDelay();
    const key = getStorageKey('notifications', userEmail);
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  },

  async markAsRead(id, userEmail) {
    await simulateDelay();
    const notifications = await this.getAll(userEmail);
    const updated = notifications.map(notif =>
      notif.id === id ? { ...notif, read: true } : notif
    );
    const key = getStorageKey('notifications', userEmail);
    localStorage.setItem(key, JSON.stringify(updated));
    return updated.find(notif => notif.id === id);
  },

  async markAllAsRead(userEmail) {
    await simulateDelay();
    const notifications = await this.getAll(userEmail);
    const updated = notifications.map(notif => ({ ...notif, read: true }));
    const key = getStorageKey('notifications', userEmail);
    localStorage.setItem(key, JSON.stringify(updated));
    return updated;
  },

  async delete(id, userEmail) {
    await simulateDelay();
    const notifications = await this.getAll(userEmail);
    const updated = notifications.filter(notif => notif.id !== id);
    const key = getStorageKey('notifications', userEmail);
    localStorage.setItem(key, JSON.stringify(updated));
    return true;
  },
};

// ============================================================================
// ACTIVITY LOG API
// ============================================================================

export const activityApi = {
  async getAll(userEmail) {
    await simulateDelay();
    const key = getStorageKey('activity', userEmail);
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  },

  async log(action, detail, userEmail) {
    await simulateDelay();
    const activities = await this.getAll(userEmail);
    const newActivity = {
      id: `ACT-${Date.now()}`,
      action,
      detail,
      time: new Date().toISOString(),
      icon: 'activity',
      color: 'blue',
    };
    const updated = [newActivity, ...activities].slice(0, 100); // Keep last 100
    const key = getStorageKey('activity', userEmail);
    localStorage.setItem(key, JSON.stringify(updated));
    return newActivity;
  },
};

// ============================================================================
// ANALYTICS API
// ============================================================================

export const analyticsApi = {
  async getOverview(userEmail) {
    await simulateDelay();
    const cars = await carsApi.getAll(userEmail);
    const bookings = await bookingsApi.getAll(userEmail);
    const reviews = await reviewsApi.getAll(userEmail);

    const totalRevenue = bookings
      .filter(b => b.status === 'Completed')
      .reduce((sum, b) => sum + (b.totalCost || 0), 0);

    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    return {
      totalCars: cars.length,
      availableCars: cars.filter(c => c.status === 'Available').length,
      rentedCars: cars.filter(c => c.status === 'Rented').length,
      totalBookings: bookings.length,
      pendingBookings: bookings.filter(b => b.status === 'Pending').length,
      approvedBookings: bookings.filter(b => b.status === 'Approved').length,
      completedBookings: bookings.filter(b => b.status === 'Completed').length,
      totalRevenue,
      avgRating: avgRating.toFixed(1),
      totalReviews: reviews.length,
    };
  },

  async getRevenueChart(userEmail, period = '7d') {
    await simulateDelay();
    // Generate mock chart data
    // In real app, this would aggregate bookings by date
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: Math.floor(Math.random() * 50000) + 10000,
        bookings: Math.floor(Math.random() * 10) + 1,
      });
    }
    return data;
  },
};

// ============================================================================
// VERIFICATION API
// ============================================================================

export const verificationApi = {
  async getStatus(userEmail) {
    await simulateDelay();
    const key = getStorageKey('biz_verified', userEmail);
    return localStorage.getItem(key) || 'unverified';
  },

  async submit(verificationData, userEmail) {
    await simulateDelay(1000); // Longer delay for submission
    const key = getStorageKey('biz_verified', userEmail);
    localStorage.setItem(key, 'pending');
    
    // Store verification data
    const dataKey = getStorageKey('verify_data', userEmail);
    localStorage.setItem(dataKey, JSON.stringify(verificationData));
    
    return { status: 'pending' };
  },
};

export default {
  cars: carsApi,
  bookings: bookingsApi,
  customers: customersApi,
  reviews: reviewsApi,
  notifications: notificationsApi,
  activity: activityApi,
  analytics: analyticsApi,
  verification: verificationApi,
};
