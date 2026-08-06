import React, { useState, useEffect } from 'react';
import { Car, Calendar, DollarSign, Star, TrendingUp, Users } from 'lucide-react';
import StatsCard from '../components/StatsCard';
import LoadingState, { SkeletonCard } from '../components/LoadingState';
import { analyticsApi, carsApi, bookingsApi, reviewsApi } from '../services/api';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const OverviewTab = ({ userEmail }) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [dateFilter, setDateFilter] = useState('7d');

  useEffect(() => {
    loadData();
  }, [userEmail, dateFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [overview, chartData] = await Promise.all([
        analyticsApi.getOverview(userEmail),
        analyticsApi.getRevenueChart(userEmail, dateFilter),
      ]);
      setStats(overview);
      setRevenueData(chartData);
    } catch (error) {
      console.error('Failed to load overview:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <LoadingState message="Loading dashboard..." />
      </div>
    );
  }

  if (!stats) {
    return <div className="text-center py-12 text-slate-600">Failed to load dashboard data</div>;
  }

  const formatCurrency = (n) => n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : `${(n / 1000).toFixed(0)}K`;

  return (
    <div className="space-y-6">
      {/* Date Filter */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Dashboard Overview</h2>
        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Fleet"
          value={stats.totalCars}
          icon={Car}
          color="blue"
          subtitle={`${stats.availableCars} available, ${stats.rentedCars} rented`}
          trend="up"
          trendValue="+2"
        />
        <StatsCard
          title="Total Bookings"
          value={stats.totalBookings}
          icon={Calendar}
          color="emerald"
          subtitle={`${stats.pendingBookings} pending approval`}
          trend="up"
          trendValue="+12%"
        />
        <StatsCard
          title="Total Revenue"
          value={`PKR ${formatCurrency(stats.totalRevenue)}`}
          icon={DollarSign}
          color="amber"
          subtitle="After 15% commission"
          trend="up"
          trendValue="+8.5%"
        />
        <StatsCard
          title="Average Rating"
          value={`${stats.avgRating} ★`}
          icon={Star}
          color="purple"
          subtitle={`${stats.totalReviews} reviews`}
          trend="up"
          trendValue="+0.3"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ fill: '#3b82f6', r: 4 }}
                name="Revenue (PKR)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Bookings Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Bookings Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Bar dataKey="bookings" fill="#10b981" name="Bookings" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            <h4 className="font-semibold text-blue-900">Approved Bookings</h4>
          </div>
          <p className="text-3xl font-bold text-blue-900">{stats.approvedBookings}</p>
          <p className="text-sm text-blue-700 mt-1">Ready for pickup</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-6 border border-emerald-200">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <h4 className="font-semibold text-emerald-900">Completed Trips</h4>
          </div>
          <p className="text-3xl font-bold text-emerald-900">{stats.completedBookings}</p>
          <p className="text-sm text-emerald-700 mt-1">Successfully finished</p>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-6 border border-amber-200">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-amber-600" />
            <h4 className="font-semibold text-amber-900">Active Customers</h4>
          </div>
          <p className="text-3xl font-bold text-amber-900">{stats.totalBookings}</p>
          <p className="text-sm text-amber-700 mt-1">Total customer base</p>
        </div>
      </div>
    </div>
  );
};

export default OverviewTab;
