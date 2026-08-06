import React from 'react';
import ChartWrapper from '../../../../Components/dashboard/ChartWrapper';
import { TrendingUp, DollarSign, CalendarCheck, ShieldCheck, Car } from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';

const FleetAnalytics = ({ cars, requests }) => {
    // Stat calculations
    const totalFleet = cars.length;
    const activeRentals = cars.filter(c => c.status === 'Rented').length;
    const utilizationRate = totalFleet > 0 ? Math.round((activeRentals / totalFleet) * 100) : 0;
    
    // Earnings calculated from Approved bookings
    const approvedRequests = requests.filter(r => r.status === 'Approved');
    const totalEarnings = approvedRequests.reduce((sum, r) => sum + Number(r.totalCost), 0);
    const avgBookingCost = approvedRequests.length > 0 ? Math.round(totalEarnings / approvedRequests.length) : 0;

    // Monthly earnings chart data
    const monthlyEarnings = [
        { name: 'Jan', revenue: Math.round(totalEarnings * 0.15) },
        { name: 'Feb', revenue: Math.round(totalEarnings * 0.25) },
        { name: 'Mar', revenue: Math.round(totalEarnings * 0.40) },
        { name: 'Apr', revenue: Math.round(totalEarnings * 0.60) },
        { name: 'May', revenue: totalEarnings },
    ];

    // Vehicle Category distribution data
    const categoryCounts = {};
    cars.forEach(car => {
        const cat = car.category || 'Other';
        categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    const pieColors = ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EC4899'];
    const pieData = Object.entries(categoryCounts).map(([name, value], i) => ({
        name,
        value,
        color: pieColors[i % pieColors.length]
    }));

    return (
        <div className="space-y-6">
            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Total Revenue */}
                <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <DollarSign className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">Total Revenue</span>
                        <span className="text-lg font-black text-slate-800">PKR {totalEarnings.toLocaleString()}</span>
                    </div>
                </div>

                {/* Utilization */}
                <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">Utilization Rate</span>
                        <span className="text-lg font-black text-slate-800">{utilizationRate}%</span>
                    </div>
                </div>

                {/* Avg Ticket */}
                <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                        <CalendarCheck className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">Avg. Booking</span>
                        <span className="text-lg font-black text-slate-800">PKR {avgBookingCost.toLocaleString()}</span>
                    </div>
                </div>

                {/* Active Fleet */}
                <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <Car className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">Active Fleet Size</span>
                        <span className="text-lg font-black text-slate-800">{totalFleet} Vehicles</span>
                    </div>
                </div>

            </div>

            {/* Graphs Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Revenue trends */}
                <ChartWrapper title="Revenue Progress" subtitle="Cumulative earnings over months">
                    <ResponsiveContainer width="100%" height={260}>
                        <AreaChart data={monthlyEarnings}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={(v) => `${v / 1000}K`} />
                            <Tooltip formatter={(value) => [`PKR ${value.toLocaleString()}`, 'Revenue']} />
                            <Area type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </ChartWrapper>

                {/* Category breakdown */}
                <ChartWrapper title="Fleet Distribution" subtitle="Breakdown by vehicle category">
                    {pieData.length > 0 ? (
                        <div className="flex flex-col sm:flex-row items-center justify-around gap-6 h-[260px]">
                            <ResponsiveContainer width="100%" height={200} className="max-w-[200px]">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={45}
                                        outerRadius={75}
                                        paddingAngle={4}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="space-y-2">
                                {pieData.map((d, i) => (
                                    <div key={i} className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                                        <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                                        <span>{d.name}: {d.value} ({Math.round((d.value / totalFleet) * 100)}%)</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-[200px] text-sm text-slate-400">
                            Add vehicles to see category statistics
                        </div>
                    )}
                </ChartWrapper>

            </div>
        </div>
    );
};

export default FleetAnalytics;
