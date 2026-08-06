import React, { useState } from 'react';
import { completedCases } from '../../data/mockData';
import { 
    Star, CheckCircle, X, Calendar, Clock, User, Globe, FileText, CheckCircle2,
    Search, Filter, RefreshCw, BarChart2, PieChart as PieIcon, TrendingUp, DollarSign
} from 'lucide-react';
import { 
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid,
    PieChart, Pie, Cell
} from 'recharts';

const CompletedCases = () => {
    const [selectedCase, setSelectedCase] = useState(null);
    
    // Filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedMonth, setSelectedMonth] = useState('All');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Service category mapping
    const getServiceCategory = (serviceName) => {
        const s = serviceName.toLowerCase();
        if (s.includes('visa') || s.includes('e-visa') || s.includes('evisa')) return 'Visa';
        if (s.includes('flight') || s.includes('ticket')) return 'Flight';
        if (s.includes('hotel') || s.includes('stay')) return 'Hotel';
        if (s.includes('tour') || s.includes('package') || s.includes('trip') || s.includes('guide')) return 'Tours & Guides';
        if (s.includes('insurance')) return 'Insurance';
        if (s.includes('study') || s.includes('uk') || s.includes('consult')) return 'Study File';
        return 'Other';
    };

    const getMonthYearString = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleString('default', { month: 'short', year: 'numeric' });
    };

    // Build unique months for dropdown
    const allowedCases = completedCases.filter(c => {
        const cat = getServiceCategory(c.service);
        return cat !== 'Hotel' && cat !== 'Insurance' && cat !== 'Flight';
    });

    const availableMonths = Array.from(new Set(allowedCases.map(c => getMonthYearString(c.completedDate))))
        .sort((a, b) => new Date(a) - new Date(b));

    // Dynamic filtering
    const filteredCases = allowedCases.filter(c => {
        const matchesSearch = c.client.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              c.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              c.id.toLowerCase().includes(searchTerm.toLowerCase());
        
        const monthStr = getMonthYearString(c.completedDate);
        const matchesMonth = selectedMonth === 'All' || monthStr === selectedMonth;
        
        const date = new Date(c.completedDate);
        const start = startDate ? new Date(startDate) : null;
        const end = endDate ? new Date(endDate) : null;
        
        let matchesDateRange = true;
        if (start) {
            start.setHours(0, 0, 0, 0);
            matchesDateRange = matchesDateRange && date >= start;
        }
        if (end) {
            end.setHours(23, 59, 59, 999);
            matchesDateRange = matchesDateRange && date <= end;
        }
        
        return matchesSearch && matchesMonth && matchesDateRange;
    });

    const handleClearFilters = () => {
        setSearchTerm('');
        setSelectedMonth('All');
        setStartDate('');
        setEndDate('');
    };

    // Aggregate statistics
    const totalRevenue = filteredCases.reduce((s, c) => s + c.amount, 0);
    const avgRating = filteredCases.length > 0 
        ? (filteredCases.reduce((s, c) => s + c.rating, 0) / filteredCases.length).toFixed(1)
        : '0.0';

    // Chart 1 configurations (Monthly progress by service type)
    const categories = ['Visa', 'Tours & Guides', 'Study File', 'Other'];
    const colors = {
        'Visa': '#4F46E5',         // Indigo
        'Tours & Guides': '#F59E0B', // Amber
        'Study File': '#8B5CF6',   // Violet
        'Other': '#6B7280'         // Gray
    };

    // Unique month strings present in *filtered* cases
    const chartMonths = Array.from(new Set(filteredCases.map(c => getMonthYearString(c.completedDate))))
        .sort((a, b) => new Date(a) - new Date(b));

    const monthlyServiceData = chartMonths.map(m => {
        const casesInMonth = filteredCases.filter(c => getMonthYearString(c.completedDate) === m);
        const row = { month: m };
        categories.forEach(cat => {
            row[cat] = casesInMonth
                .filter(c => getServiceCategory(c.service) === cat)
                .reduce((sum, c) => sum + c.amount, 0);
        });
        return row;
    });

    // Chart 2 configurations (Count/Volume Share by service type)
    const volumeData = categories.map(cat => {
        const count = filteredCases.filter(c => getServiceCategory(c.service) === cat).length;
        return { name: cat, count, fill: colors[cat] };
    }).filter(d => d.count > 0);

    // Custom recharts tooltips
    const CustomBarTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const total = payload.reduce((sum, entry) => sum + Number(entry.value), 0);
            return (
                <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-4 shadow-xl text-left font-sans text-xs min-w-[200px]">
                    <p className="font-black text-slate-350 border-b border-slate-800 pb-1.5 mb-2">{label}</p>
                    <div className="space-y-1">
                        {payload.map((entry, idx) => (
                            <div key={idx} className="flex justify-between items-center gap-4">
                                <span className="flex items-center gap-1.5 font-semibold text-slate-350">
                                    <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: entry.color }} />
                                    {entry.name}:
                                </span>
                                <span className="font-bold font-mono">PKR {Number(entry.value).toLocaleString()}</span>
                            </div>
                        ))}
                        <div className="flex justify-between items-center gap-4 border-t border-slate-800 pt-1.5 mt-1.5 font-bold text-emerald-400">
                            <span>Monthly Total:</span>
                            <span className="font-mono">PKR {total.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            );
        }
        return null;
    };

    const CustomPieTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const entry = payload[0];
            const fill = entry.payload?.fill || entry.color || '#6B7280';
            return (
                <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-3 shadow-xl text-left font-sans text-xs">
                    <span className="flex items-center gap-1.5 font-bold text-slate-300 mb-1">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: fill }} />
                        {entry.name}
                    </span>
                    <p className="font-medium text-slate-400">Completed Cases: <strong className="text-white font-mono">{entry.value} cases</strong></p>
                </div>
            );
        }
        return null;
    };

    const renderCustomLegend = (props) => {
        const { payload } = props;
        if (!payload || !payload.length) return null;
        
        // Safely calculate the total count from the volumeData
        const totalCount = volumeData.reduce((sum, d) => sum + (d.count || 0), 0);
        
        return (
            <div className="flex flex-col gap-2 max-h-[250px] overflow-y-auto pr-1 pt-2">
                {payload.map((entry, index) => {
                    if (!entry) return null;
                    
                    // Look up matching service data directly from volumeData to stay immune to Recharts internal structures
                    const matched = volumeData.find(d => d.name === entry.value) || {};
                    const count = matched.count || 0;
                    const fill = matched.fill || entry.color || '#6B7280';
                    const percentage = totalCount > 0 ? ((count / totalCount) * 100).toFixed(0) : 0;
                    
                    return (
                        <div key={index} className="flex items-center justify-between text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-100 rounded-xl p-2 md:p-2.5 gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                                <span className="w-2.5 h-2.5 rounded-md shrink-0" style={{ backgroundColor: fill }} />
                                <span className="truncate">{entry.value}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <span className="font-mono text-slate-500 text-[10px]">{count} cases</span>
                                <span className="bg-indigo-50 border border-indigo-100/50 text-indigo-700 text-[9px] font-black px-1.5 py-0.5 rounded-lg">{percentage}%</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="space-y-8 max-w-7xl">
            {/* Header Title */}
            <div className="text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-850 tracking-tight">Completed Cases</h1>
                    <p className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-wider">History and diagnostic analytics of completed client services</p>
                </div>
                {((searchTerm || selectedMonth !== 'All' || startDate || endDate)) && (
                    <button 
                        onClick={handleClearFilters}
                        className="px-4 py-2 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-500 hover:text-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 self-start sm:self-auto shadow-sm shrink-0"
                    >
                        <RefreshCw size={13} className="animate-spin" style={{ animationDuration: '3s' }} /> Reset Active Filters
                    </button>
                )}
            </div>

            {/* Diagnostics Stats Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex items-center gap-4.5 text-left relative overflow-hidden">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 shadow-sm">
                        <CheckCircle size={20} className="stroke-[2.5]" />
                    </div>
                    <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Processed Volume</p>
                        <p className="text-2xl font-black text-slate-850 font-mono mt-0.5">{filteredCases.length} <span className="text-xs font-bold text-slate-400">cases</span></p>
                    </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex items-center gap-4.5 text-left relative overflow-hidden">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center border border-amber-100/60 shadow-sm">
                        <Star size={20} className="stroke-[2.5] fill-amber-500" />
                    </div>
                    <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Satisfaction Index</p>
                        <p className="text-2xl font-black text-slate-850 font-mono mt-0.5">{avgRating} <span className="text-xs font-black text-amber-500">/ 5.0</span></p>
                    </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex items-center gap-4.5 text-left relative overflow-hidden">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100/60 shadow-sm">
                        <DollarSign size={20} className="stroke-[2.5]" />
                    </div>
                    <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Service Commission Earned</p>
                        <p className="text-2xl font-black text-indigo-650 font-mono mt-0.5">PKR {totalRevenue.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            {/* Dynamic B2B Filtering Bar */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm text-left space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                    <Filter size={14} className="text-indigo-600" />
                    <span className="text-xs font-black text-slate-800 uppercase tracking-wider">Search & Temporal Scope Controls</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Search client/service */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Client name or Service ID</label>
                        <div className="relative">
                            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input 
                                type="text"
                                placeholder="Search e.g. Imran Shah..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl pl-9 pr-4 py-2 text-xs outline-none font-semibold text-slate-700 transition-all"
                            />
                        </div>
                    </div>

                    {/* Month selector dropdown */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Select Billing Month</label>
                        <div className="relative">
                            <Calendar size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            <select 
                                value={selectedMonth}
                                onChange={e => setSelectedMonth(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl pl-9 pr-4 py-2 text-xs outline-none font-semibold text-slate-700 transition-all appearance-none cursor-pointer"
                            >
                                <option value="All">All Months (Dynamic)</option>
                                {availableMonths.map(m => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Date Picker Start */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Completed Since Date</label>
                        <input 
                            type="date"
                            value={startDate}
                            onChange={e => setStartDate(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-1.5 text-xs outline-none font-semibold text-slate-700 transition-all"
                        />
                    </div>

                    {/* Date Picker End */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Completed Until Date</label>
                        <input 
                            type="date"
                            value={endDate}
                            onChange={e => setEndDate(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-1.5 text-xs outline-none font-semibold text-slate-700 transition-all"
                        />
                    </div>
                </div>
            </div>

            {/* Cases Data Table */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden text-left">
                <div className="overflow-x-auto">
                    {filteredCases.length === 0 ? (
                        <div className="py-16 text-center border-b border-slate-100 flex flex-col items-center justify-center p-6 space-y-3">
                            <Clock size={36} className="text-slate-300 animate-pulse" />
                            <div>
                                <h4 className="font-extrabold text-sm text-slate-800">No completed cases found</h4>
                                <p className="text-[11px] text-slate-400 mt-0.5">Modify your search query or temporal range parameters</p>
                            </div>
                            <button 
                                onClick={handleClearFilters}
                                className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
                            >
                                Reset Search Constraints
                            </button>
                        </div>
                    ) : (
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-150 bg-slate-50/50">
                                    {['Case ID', 'Client', 'Service Rendered', 'Completion Date', 'Amount Settled', 'Rating Given'].map((h) => (
                                        <th key={h} className="px-6 py-4.5 text-left text-[10px] font-black text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredCases.map((c) => (
                                    <tr 
                                        key={c.id} 
                                        onClick={() => setSelectedCase(c)}
                                        className="hover:bg-indigo-50/30 transition-all cursor-pointer group text-left"
                                    >
                                        <td className="px-6 py-4 font-bold text-indigo-650 group-hover:text-indigo-800 transition-colors font-mono text-xs">{c.id}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-xl bg-slate-100/80 flex items-center justify-center text-slate-600 font-black text-xs shrink-0 select-none border border-slate-200/50">
                                                    {c.client.charAt(0)}
                                                </div>
                                                <span className="text-slate-800 font-extrabold text-xs">{c.client}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-650 font-bold text-xs">
                                            <div className="flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colors[getServiceCategory(c.service)] }} />
                                                {c.service}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 font-bold text-xs">{c.completedDate}</td>
                                        <td className="px-6 py-4 font-black text-slate-800 font-mono text-xs">PKR {c.amount.toLocaleString()}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-0.5">
                                                {Array.from({ length: 5 }).map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        size={12}
                                                        className={i < c.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-200'}
                                                    />
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Diagnostic Visualization Suite */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
                
                {/* Column 1: Services Monthly Revenue Progress */}
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <TrendingUp size={16} className="text-indigo-600" />
                            <h3 className="text-sm font-extrabold text-slate-850">Service Revenue Stack (Monthly Progress)</h3>
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Aggregated financial invoicing of services done over time</p>
                    </div>

                    {monthlyServiceData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-[320px] bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                            <BarChart2 className="w-8 h-8 text-slate-350 animate-pulse" />
                            <p className="text-[11px] font-bold text-slate-500 mt-2">No invoicing data available for this range</p>
                        </div>
                    ) : (
                        <div className="h-[320px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyServiceData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                    <XAxis 
                                        dataKey="month" 
                                        tickLine={false} 
                                        axisLine={false}
                                        tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 700 }}
                                    />
                                    <YAxis 
                                        tickLine={false} 
                                        axisLine={false}
                                        tickFormatter={v => `₨${v >= 1000 ? (v / 1000) + 'k' : v}`}
                                        tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 700 }}
                                    />
                                    <Tooltip content={<CustomBarTooltip />} cursor={{ fill: '#EEF2F6/50' }} />
                                    <Legend 
                                        iconType="circle"
                                        iconSize={8}
                                        wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', paddingTop: '10px' }}
                                    />
                                    {categories.map((cat, idx) => (
                                        <Bar 
                                            key={cat} 
                                            dataKey={cat} 
                                            stackId="a" 
                                            fill={colors[cat]} 
                                            radius={idx === 0 ? [0, 0, 4, 4] : idx === categories.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                                        />
                                    ))}
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                {/* Column 2: Completed Service completions share */}
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <PieIcon size={16} className="text-indigo-600" />
                            <h3 className="text-sm font-extrabold text-slate-850">Service Completion Share (Volume Distribution)</h3>
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Which B2B category has processed the most complete cases</p>
                    </div>

                    {volumeData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-[320px] bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                            <PieIcon className="w-8 h-8 text-slate-350 animate-pulse" />
                            <p className="text-[11px] font-bold text-slate-500 mt-2">No volume data available for this range</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                            {/* Pie Chart container */}
                            <div className="h-[250px] md:h-[280px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={volumeData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={85}
                                            paddingAngle={3}
                                            dataKey="count"
                                        >
                                            {volumeData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.fill} className="outline-none" />
                                            ))}
                                        </Pie>
                                        <Tooltip content={<CustomPieTooltip />} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            
                            {/* Advanced Legend */}
                            {renderCustomLegend({ payload: volumeData })}
                        </div>
                    )}
                </div>
            </div>

            {/* ── CASE HISTORY DETAILS MODAL ── */}
            {selectedCase && (() => {
                const c = selectedCase;
                
                // Simulated timeline of actions
                const timeline = [
                    { title: "Case Created & Confirmed", date: "2026-01-02", desc: "Consultation booked and agent assignment complete", done: true },
                    { title: "Documents Verified", date: "2026-01-05", desc: "Passport copies, bank details, and NOC forms checked", done: true },
                    { title: "Filing & Embassy Submission", date: "2026-01-12", desc: "Official visa papers submitted to processing portal", done: true },
                    { title: "Case Completed Successfully", date: c.completedDate, desc: "Final verification complete, traveler notified", done: true }
                ];

                return (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[150] flex items-center justify-center p-4" onClick={() => setSelectedCase(null)}>
                        <div 
                            className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200/50 shadow-2xl p-6 relative animate-fadeIn flex flex-col gap-5 text-left font-sans scrollbar-thin"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Close Button */}
                            <button
                                onClick={() => setSelectedCase(null)}
                                className="absolute top-5 right-5 p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                            >
                                <X size={16} className="stroke-[2.5]" />
                            </button>

                            {/* Header */}
                            <div className="border-b border-gray-100 pb-4">
                                <div className="flex items-center gap-2 mb-1.5">
                                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 select-none">
                                        Case Completed
                                    </span>
                                    <span className="text-xs font-mono font-bold text-slate-400">ID: {c.id}</span>
                                </div>
                                <h3 className="text-lg font-black text-slate-900">{c.service}</h3>
                                <p className="text-xs text-gray-500 mt-0.5">Comprehensive dossier tracking history</p>
                            </div>

                            {/* Client Summary */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100/60 text-xs">
                                <div className="space-y-2">
                                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Client Details</p>
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center text-xs shrink-0 select-none">
                                            {c.client.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800">{c.client}</p>
                                            <p className="text-[10px] text-slate-500 font-medium">{c.client.toLowerCase().replace(' ', '')}@email.com</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-2.5">
                                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Financial Breakdown</p>
                                    <div className="space-y-1 font-semibold text-slate-600">
                                        <div className="flex justify-between">
                                            <span>Consultation Fee:</span>
                                            <span className="font-bold text-slate-800">PKR {c.amount.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between text-emerald-600">
                                            <span>Service Rating:</span>
                                            <span className="font-black flex items-center gap-0.5 select-none">
                                                {c.rating}★
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Process Timeline */}
                            <div className="space-y-3">
                                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Case Activity Log</h4>
                                <div className="relative border-l border-indigo-100 ml-3 space-y-4">
                                    {timeline.map((step, idx) => (
                                        <div key={idx} className="relative pl-6 text-xs text-left">
                                            <div className="absolute -left-[7px] top-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white select-none">
                                                <CheckCircle2 size={10} className="stroke-[3]" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="font-black text-slate-800">{step.title}</p>
                                                    <span className="text-[9px] font-bold text-slate-400">{step.date}</span>
                                                </div>
                                                <p className="text-[11px] text-slate-500 font-medium leading-relaxed mt-0.5">{step.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Verified Stamps */}
                            <div className="border-t border-dashed border-slate-200 pt-4 flex items-center justify-between text-[9px] font-black tracking-widest text-slate-400 uppercase select-none">
                                <div className="flex items-center gap-1">
                                    <Globe size={11} className="text-slate-350" /> verified filings
                                </div>
                                <div className="text-[12px] font-mono tracking-[2px] text-slate-300">|||| |||| ||</div>
                            </div>

                            {/* Action Button */}
                            <div className="pt-2">
                                <button
                                    onClick={() => setSelectedCase(null)}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20 cursor-pointer text-center select-none active:scale-95 transition-all"
                                >
                                    Close Case History
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
};

export default CompletedCases;
