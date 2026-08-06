import React, { useState, useEffect } from 'react';
import {
  Users, Search, Phone, Mail, Calendar, DollarSign, Eye,
  Ban, CheckCircle, Download, TrendingUp
} from 'lucide-react';
import LoadingState, { SkeletonTable } from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { customersApi, bookingsApi } from '../services/api';

const CustomersTab = ({ userEmail, onToast }) => {
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerBookings, setCustomerBookings] = useState([]);

  useEffect(() => {
    loadCustomers();
  }, [userEmail]);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const data = await customersApi.getAll(userEmail);
      setCustomers(data);
    } catch (error) {
      console.error('Failed to load customers:', error);
      onToast?.('Failed to load customers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleViewCustomer = async (customer) => {
    setSelectedCustomer(customer);
    // Load customer's bookings
    const allBookings = await bookingsApi.getAll(userEmail);
    const custBookings = allBookings.filter(
      b => b.customerName === customer.name || b.email === customer.email || b.phone === customer.phone
    );
    setCustomerBookings(custBookings);
  };

  const handleBlockCustomer = async (customerId) => {
    try {
      await customersApi.updateStatus(customerId, 'blocked', userEmail);
      setCustomers(prev => prev.map(c => 
        c.id === customerId ? { ...c, status: 'blocked' } : c
      ));
      onToast?.('Customer blocked successfully', 'warning');
    } catch (error) {
      onToast?.('Failed to block customer', 'error');
    }
  };

  const handleUnblockCustomer = async (customerId) => {
    try {
      await customersApi.updateStatus(customerId, 'active', userEmail);
      setCustomers(prev => prev.map(c => 
        c.id === customerId ? { ...c, status: 'active' } : c
      ));
      onToast?.('Customer unblocked successfully', 'success');
    } catch (error) {
      onToast?.('Failed to unblock customer', 'error');
    }
  };

  const exportToCSV = () => {
    const headers = ['Customer ID', 'Name', 'Email', 'Phone', 'Total Bookings', 'Total Spent', 'Last Booking', 'Status'];
    const rows = filteredCustomers.map(c => [
      c.id,
      c.name,
      c.email || 'N/A',
      c.phone,
      c.totalBookings,
      `PKR ${c.totalSpent}`,
      c.lastBooking || 'N/A',
      c.status,
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('Customers exported successfully', 'success');
  };

  // Filter customers
  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.phone.includes(searchQuery)
  );

  if (loading) {
    return <SkeletonTable rows={6} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Customer Management</h2>
          <p className="text-sm text-slate-600 mt-1">{customers.length} total customers</p>
        </div>
        <button
          onClick={exportToCSV}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-blue-600" />
            <h4 className="font-semibold text-blue-900">Total Customers</h4>
          </div>
          <p className="text-3xl font-bold text-blue-900">{customers.length}</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-6 border border-emerald-200">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <h4 className="font-semibold text-emerald-900">Active</h4>
          </div>
          <p className="text-3xl font-bold text-emerald-900">
            {customers.filter(c => c.status === 'active').length}
          </p>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-6 border border-amber-200">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-amber-600" />
            <h4 className="font-semibold text-amber-900">Total Bookings</h4>
          </div>
          <p className="text-3xl font-bold text-amber-900">
            {customers.reduce((sum, c) => sum + c.totalBookings, 0)}
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-5 h-5 text-purple-600" />
            <h4 className="font-semibold text-purple-900">Total Revenue</h4>
          </div>
          <p className="text-3xl font-bold text-purple-900">
            PKR {(customers.reduce((sum, c) => sum + c.totalSpent, 0) / 1000).toFixed(0)}K
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Customers Table */}
      {filteredCustomers.length === 0 ? (
        <EmptyState
          type="customers"
          title="No customers found"
          description={searchQuery 
            ? "Try adjusting your search query."
            : "You haven't had any customers yet."}
        />
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Contact</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Bookings</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Total Spent</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Last Booking</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                          {customer.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{customer.name}</p>
                          <p className="text-xs text-slate-500">{customer.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        {customer.email && (
                          <p className="text-sm text-slate-600 flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {customer.email}
                          </p>
                        )}
                        <p className="text-sm text-slate-600 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {customer.phone}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm font-semibold text-slate-900">{customer.totalBookings}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm font-bold text-slate-900">PKR {customer.totalSpent.toLocaleString()}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-slate-600">{customer.lastBooking || 'N/A'}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`
                        px-3 py-1 rounded-full text-xs font-semibold border
                        ${customer.status === 'active'
                          ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                          : 'bg-rose-100 text-rose-700 border-rose-200'
                        }
                      `}>
                        {customer.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewCustomer(customer)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {customer.status === 'active' ? (
                          <button
                            onClick={() => handleBlockCustomer(customer.id)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Block Customer"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUnblockCustomer(customer.id)}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Unblock Customer"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Customer Details</h3>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                ×
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Customer Info */}
              <div className="flex items-start gap-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-3xl">
                  {selectedCustomer.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-bold text-slate-900">{selectedCustomer.name}</h4>
                  <div className="mt-2 space-y-1">
                    {selectedCustomer.email && (
                      <p className="text-slate-600 flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {selectedCustomer.email}
                      </p>
                    )}
                    <p className="text-slate-600 flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      {selectedCustomer.phone}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`
                    px-4 py-2 rounded-full text-sm font-semibold border
                    ${selectedCustomer.status === 'active'
                      ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                      : 'bg-rose-100 text-rose-700 border-rose-200'
                    }
                  `}>
                    {selectedCustomer.status}
                  </span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <p className="text-sm text-blue-600 font-medium">Total Bookings</p>
                  <p className="text-2xl font-bold text-blue-900 mt-1">{selectedCustomer.totalBookings}</p>
                </div>
                <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
                  <p className="text-sm text-emerald-600 font-medium">Total Spent</p>
                  <p className="text-2xl font-bold text-emerald-900 mt-1">PKR {selectedCustomer.totalSpent.toLocaleString()}</p>
                </div>
                <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                  <p className="text-sm text-amber-600 font-medium">Last Booking</p>
                  <p className="text-2xl font-bold text-amber-900 mt-1">{selectedCustomer.lastBooking || 'N/A'}</p>
                </div>
              </div>

              {/* Booking History */}
              <div>
                <h4 className="text-lg font-bold text-slate-900 mb-4">Booking History</h4>
                {customerBookings.length === 0 ? (
                  <p className="text-slate-600 text-center py-8">No bookings found</p>
                ) : (
                  <div className="space-y-3">
                    {customerBookings.map(booking => (
                      <div key={booking.id} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-slate-900">{booking.id}</p>
                            <p className="text-sm text-slate-600 mt-1">
                              {booking.startDate} → {booking.endDate} ({booking.durationDays} days)
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-slate-900">PKR {booking.totalCost.toLocaleString()}</p>
                            <span className={`
                              inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold border
                              ${booking.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                                booking.status === 'Approved' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                booking.status === 'Pending' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                                'bg-rose-100 text-rose-700 border-rose-200'}
                            `}>
                              {booking.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomersTab;
