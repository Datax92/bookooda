import React, { useState, useEffect } from 'react';
import {
  Search, Filter, Download, Check, X, Eye, Calendar, Phone, Mail,
  MapPin, DollarSign, Clock, CheckSquare, FileText
} from 'lucide-react';
import LoadingState, { SkeletonTable } from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { bookingsApi, carsApi } from '../services/api';

const BookingsTab = ({ userEmail, onToast }) => {
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [cars, setCars] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    loadData();
  }, [userEmail]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bookingsData, carsData] = await Promise.all([
        bookingsApi.getAll(userEmail),
        carsApi.getAll(userEmail),
      ]);
      setBookings(bookingsData);
      setCars(carsData);
    } catch (error) {
      console.error('Failed to load bookings:', error);
      onToast?.('Failed to load bookings', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Filter bookings
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = 
      booking.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.phone.includes(searchQuery);
    
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Paginate
  const totalPages = Math.ceil(filteredBookings.length / ITEMS_PER_PAGE);
  const paginatedBookings = filteredBookings.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  // Status counts
  const statusCounts = {
    all: bookings.length,
    Pending: bookings.filter(b => b.status === 'Pending').length,
    Approved: bookings.filter(b => b.status === 'Approved').length,
    Completed: bookings.filter(b => b.status === 'Completed').length,
    Rejected: bookings.filter(b => b.status === 'Rejected').length,
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await bookingsApi.updateStatus(id, newStatus, userEmail);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
      onToast?.(`Booking ${newStatus.toLowerCase()} successfully`, 'success');
    } catch (error) {
      onToast?.('Failed to update booking status', 'error');
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedIds.length === 0) {
      onToast?.('Please select bookings first', 'warning');
      return;
    }

    try {
      if (action === 'approve') {
        await bookingsApi.bulkUpdateStatus(selectedIds, 'Approved', userEmail);
        setBookings(prev => prev.map(b => 
          selectedIds.includes(b.id) ? { ...b, status: 'Approved' } : b
        ));
        onToast?.(`${selectedIds.length} bookings approved`, 'success');
      } else if (action === 'reject') {
        await bookingsApi.bulkUpdateStatus(selectedIds, 'Rejected', userEmail);
        setBookings(prev => prev.map(b => 
          selectedIds.includes(b.id) ? { ...b, status: 'Rejected' } : b
        ));
        onToast?.(`${selectedIds.length} bookings rejected`, 'warning');
      } else if (action === 'export') {
        exportToCSV(bookings.filter(b => selectedIds.includes(b.id)));
        onToast?.('Bookings exported successfully', 'success');
      }
      setSelectedIds([]);
    } catch (error) {
      onToast?.('Bulk action failed', 'error');
    }
  };

  const exportToCSV = (data) => {
    const headers = ['Booking ID', 'Customer', 'Phone', 'Email', 'Start Date', 'End Date', 'Duration', 'Total Cost', 'Status'];
    const rows = data.map(b => [
      b.id,
      b.customerName,
      b.phone,
      b.email || 'N/A',
      b.startDate,
      b.endDate,
      `${b.durationDays} days`,
      `PKR ${b.totalCost}`,
      b.status,
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedBookings.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedBookings.map(b => b.id));
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const getStatusColor = (status) => {
    const colors = {
      Pending: 'bg-amber-100 text-amber-700 border-amber-200',
      Approved: 'bg-blue-100 text-blue-700 border-blue-200',
      Completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      Rejected: 'bg-rose-100 text-rose-700 border-rose-200',
    };
    return colors[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  if (loading) {
    return <SkeletonTable rows={8} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Bookings Management</h2>
        <button
          onClick={() => exportToCSV(filteredBookings)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
        >
          <Download className="w-4 h-4" />
          Export All
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {['all', 'Pending', 'Approved', 'Completed', 'Rejected'].map(status => (
          <button
            key={status}
            onClick={() => {
              setStatusFilter(status);
              setPage(1);
            }}
            className={`
              px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all
              ${statusFilter === status
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'
              }
            `}
          >
            {status === 'all' ? 'All' : status}
            <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-bold bg-white/20">
              {statusCounts[status]}
            </span>
          </button>
        ))}
      </div>

      {/* Search & Bulk Actions */}
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by customer name, booking ID, or phone..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-600">
              {selectedIds.length} selected
            </span>
            <button
              onClick={() => handleBulkAction('approve')}
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium text-sm"
            >
              Approve All
            </button>
            <button
              onClick={() => handleBulkAction('reject')}
              className="px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors font-medium text-sm"
            >
              Reject All
            </button>
            <button
              onClick={() => handleBulkAction('export')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
            >
              Export Selected
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      {paginatedBookings.length === 0 ? (
        <EmptyState
          type="bookings"
          title="No bookings found"
          description={searchQuery || statusFilter !== 'all' 
            ? "Try adjusting your filters or search query."
            : "You haven't received any booking requests yet."}
        />
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === paginatedBookings.length && paginatedBookings.length > 0}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Booking ID</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Trip Details</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Duration</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Total Cost</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginatedBookings.map((booking) => {
                  const car = cars.find(c => c.id === booking.vehicleId);
                  return (
                    <tr key={booking.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(booking.id)}
                          onChange={() => toggleSelect(booking.id)}
                          className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-4">
                        <span className="font-mono text-sm font-semibold text-slate-900">{booking.id}</span>
                      </td>
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-semibold text-slate-900">{booking.customerName}</p>
                          <p className="text-sm text-slate-600 flex items-center gap-1 mt-1">
                            <Phone className="w-3 h-3" />
                            {booking.phone}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-medium text-slate-900">
                            {car ? `${car.brand} ${car.model}` : 'N/A'}
                          </p>
                          <p className="text-sm text-slate-600 flex items-center gap-1 mt-1">
                            <Calendar className="w-3 h-3" />
                            {booking.startDate} → {booking.endDate}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm font-medium text-slate-900">{booking.durationDays} days</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm font-bold text-slate-900">PKR {booking.totalCost.toLocaleString()}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedBooking(booking)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {booking.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleStatusChange(booking.id, 'Approved')}
                                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                title="Approve"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleStatusChange(booking.id, 'Rejected')}
                                className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                title="Reject"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between">
              <p className="text-sm text-slate-600">
                Showing {((page - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(page * ITEMS_PER_PAGE, filteredBookings.length)} of {filteredBookings.length} bookings
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-sm font-medium text-slate-700">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Booking Details</h3>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Customer Info */}
              <div>
                <h4 className="text-sm font-semibold text-slate-600 uppercase mb-3">Customer Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Name</p>
                    <p className="font-semibold text-slate-900">{selectedBooking.customerName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Phone</p>
                    <p className="font-semibold text-slate-900">{selectedBooking.phone}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="font-semibold text-slate-900">{selectedBooking.email || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Trip Details */}
              <div>
                <h4 className="text-sm font-semibold text-slate-600 uppercase mb-3">Trip Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Start Date</p>
                    <p className="font-semibold text-slate-900">{selectedBooking.startDate}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">End Date</p>
                    <p className="font-semibold text-slate-900">{selectedBooking.endDate}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Pickup Location</p>
                    <p className="font-semibold text-slate-900">{selectedBooking.pickupLocation}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Dropoff Location</p>
                    <p className="font-semibold text-slate-900">{selectedBooking.dropoffLocation}</p>
                  </div>
                </div>
              </div>

              {/* Payment Info */}
              <div>
                <h4 className="text-sm font-semibold text-slate-600 uppercase mb-3">Payment Information</h4>
                <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Duration</span>
                    <span className="font-semibold">{selectedBooking.durationDays} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Total Cost</span>
                    <span className="font-bold text-lg">PKR {selectedBooking.totalCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Payment Status</span>
                    <span className="font-semibold text-emerald-600">{selectedBooking.paymentStatus || 'Paid'}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              {selectedBooking.status === 'Pending' && (
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      handleStatusChange(selectedBooking.id, 'Approved');
                      setSelectedBooking(null);
                    }}
                    className="flex-1 px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold"
                  >
                    Approve Booking
                  </button>
                  <button
                    onClick={() => {
                      handleStatusChange(selectedBooking.id, 'Rejected');
                      setSelectedBooking(null);
                    }}
                    className="flex-1 px-4 py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors font-semibold"
                  >
                    Reject Booking
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingsTab;
