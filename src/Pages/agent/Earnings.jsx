import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../Components/dashboard/StatusBadge';
import ChartWrapper from '../../Components/dashboard/ChartWrapper';
import { adminServiceListings } from '../../data/adminData';
import { DollarSign, TrendingUp, Clock, Wallet, Percent, CreditCard, X, Download, CheckCircle, Printer, FileText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const ROLE_CONFIG = {
    hotel_provider: { label: 'Hotel', gradient: 'from-rose-500 to-pink-600', barColor: '#F43F5E', commissionRate: 12 },
    car_rental: { label: 'Car Rental', gradient: 'from-emerald-500 to-emerald-600', barColor: '#10B981', commissionRate: 10 },
    trip_provider: { label: 'Trip', gradient: 'from-amber-500 to-orange-500', barColor: '#F59E0B', commissionRate: 15 },
    umrah_provider: { label: 'Umrah', gradient: 'from-teal-500 to-cyan-600', barColor: '#14B8A6', commissionRate: 8 },
    travel_agency: { label: 'Agency', gradient: 'from-blue-500 to-indigo-600', barColor: '#3B82F6', commissionRate: 15 },
    individual_agent: { label: 'Agent', gradient: 'from-indigo-500 to-indigo-600', barColor: '#6366F1', commissionRate: 20 },
};

// Generate role-specific transaction data
const generateTransactions = (role, listings) => {
    const txnTemplates = {
        hotel_provider: [
            { client: 'Ahmad Raza', service: 'Deluxe Room · 3 Nights' },
            { client: 'Fatima Noor', service: 'Premium Suite · 5 Nights' },
            { client: 'Usman Tariq', service: 'Standard Room · 2 Nights' },
            { client: 'Saba Mirza', service: 'Executive Room · 4 Nights' },
            { client: 'Ali Hassan', service: 'King Suite · Weekend' },
        ],
        car_rental: [
            { client: 'Bilal Khan', service: 'Toyota Corolla · 7 Days' },
            { client: 'Zainab Fatima', service: 'Land Cruiser · Weekend' },
            { client: 'Sara Javed', service: 'Suzuki Alto · Monthly' },
            { client: 'Ahmed Ali', service: 'Honda Civic · 3 Days' },
        ],
        trip_provider: [
            { client: 'Kamran Shah', service: 'Hunza Valley Tour · 5 Days' },
            { client: 'Hira Batool', service: 'Fairy Meadows Trek · 3 Days' },
            { client: 'Zain Sheikh', service: 'Skardu & Deosai · 7 Days' },
            { client: 'Omar Hayat', service: 'Neelum Valley · 2 Days' },
        ],
        umrah_provider: [
            { client: 'Haji Muhammad', service: 'Premium Umrah · 14 Days' },
            { client: 'Amina Bibi', service: 'Economy Package · 10 Days' },
            { client: 'Tariq Mehmood', service: 'Family Package · 12 Days' },
            { client: 'Khadija Nawaz', service: 'Ramadan Special · 15 Days' },
        ],
        travel_agency: [
            { client: 'Asad Mehmood', service: 'Turkey Visit Visa' },
            { client: 'Rabia Shafiq', service: 'UAE Visit Visa' },
            { client: 'Junaid Khan', service: 'London Flight Booking' },
            { client: 'Maria Ahmed', service: 'Thailand Tour + Visa' },
            { client: 'Hassan Raza', service: 'Travel Insurance' },
        ],
        individual_agent: [
            { client: 'Sana Malik', service: 'UAE Visa Assistance' },
            { client: 'Imran Shah', service: 'Malaysia eVisa' },
            { client: 'Nadia Bukhari', service: 'Travel Consultation' },
            { client: 'Waqas Ali', service: 'Flight Deal Finder' },
        ],
    };
    const config = ROLE_CONFIG[role] || ROLE_CONFIG.travel_agency;
    const templates = txnTemplates[role] || txnTemplates.travel_agency;
    const statuses = ['Completed', 'Completed', 'Completed', 'Pending', 'In Progress'];

    return templates.map((t, i) => {
        const amount = Math.round((15000 + Math.random() * 80000) / 100) * 100;
        return {
            id: `TXN-${String(i + 1).padStart(3, '0')}`,
            client: t.client,
            service: t.service,
            date: `2026-02-${String(28 - i * 4).padStart(2, '0')}`,
            amount,
            commission: Math.round(amount * config.commissionRate / 100),
            status: statuses[i % statuses.length],
        };
    });
};

const Earnings = () => {
    const { user } = useAuth();
    const role = user?.role || 'agent';
    const config = ROLE_CONFIG[role] || ROLE_CONFIG.travel_agency;
    const listings = adminServiceListings[role] || [];
    const transactions = generateTransactions(role, listings);

    const [selectedTransaction, setSelectedTransaction] = useState(null);

    // Calculate earnings from listings
    const totalRevenue = listings.reduce((a, l) => a + (l.revenue || 0), 0);
    const totalBookings = listings.reduce((a, l) => a + (l.bookings || 0), 0);
    const commission = Math.round(totalRevenue * config.commissionRate / 100);

    const earnings = {
        total: totalRevenue,
        thisMonth: Math.round(totalRevenue * 0.22),
        lastMonth: Math.round(totalRevenue * 0.18),
        pending: Math.round(totalRevenue * 0.08),
        commission: commission,
    };

    // Monthly chart
    const monthlyChart = [
        { month: 'Oct', earnings: Math.round(totalRevenue * 0.12) },
        { month: 'Nov', earnings: Math.round(totalRevenue * 0.15) },
        { month: 'Dec', earnings: Math.round(totalRevenue * 0.18) },
        { month: 'Jan', earnings: Math.round(totalRevenue * 0.16) },
        { month: 'Feb', earnings: Math.round(totalRevenue * 0.20) },
        { month: 'Mar', earnings: Math.round(totalRevenue * 0.22) },
    ];

    const formatCurrency = (n) => n >= 1000000 ? `PKR ${(n / 1000000).toFixed(1)}M` : `PKR ${(n / 1000).toFixed(0)}K`;

    const CustomTooltip = ({ active, payload, label }) => {
        if (!active || !payload?.length) return null;
        return (
            <div className="bg-white px-4 py-2.5 rounded-xl shadow-xl border border-gray-100 text-sm">
                <p className="font-medium text-gray-800">{label}</p>
                <p className="text-gray-600">Earnings: <span className="font-semibold">PKR {payload[0].value.toLocaleString()}</span></p>
            </div>
        );
    };

    return (
        <div className="space-y-6 max-w-7xl">
            <div>
                <h1 className="text-xl font-bold text-gray-900">{config.label} Earnings</h1>
                <p className="text-sm text-gray-500 mt-0.5">Track your {config.label.toLowerCase()} income and commissions</p>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                    { label: 'Total Revenue', value: formatCurrency(earnings.total), icon: DollarSign, bg: 'bg-emerald-50 text-emerald-600' },
                    { label: 'This Month', value: formatCurrency(earnings.thisMonth), icon: TrendingUp, bg: 'bg-blue-50 text-blue-600' },
                    { label: 'Last Month', value: formatCurrency(earnings.lastMonth), icon: Wallet, bg: 'bg-indigo-50 text-indigo-600' },
                    { label: 'Pending', value: formatCurrency(earnings.pending), icon: Clock, bg: 'bg-amber-50 text-amber-600' },
                    { label: `Commission (${config.commissionRate}%)`, value: formatCurrency(earnings.commission), icon: Percent, bg: 'bg-purple-50 text-purple-600' },
                ].map((s, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center`}>
                            <s.icon size={22} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">{s.label}</p>
                            <p className="text-xl font-bold text-gray-900">{s.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Chart */}
            <ChartWrapper title={`${config.label} Earnings Overview`} subtitle="Monthly breakdown">
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyChart} barSize={40}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="earnings" fill={config.barColor} radius={[8, 8, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </ChartWrapper>

            {/* Transactions */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="text-base font-semibold text-gray-900">Recent {config.label} Transactions</h3>
                    <span className="text-xs text-gray-400">{transactions.length} transactions</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-100">
                                {['Transaction', 'Client', 'Service', 'Date', 'Amount', 'Commission', 'Status'].map((h) => (
                                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {transactions.map((t) => (
                                <tr key={t.id} onClick={() => setSelectedTransaction(t)} className="hover:bg-gray-50/55 transition-colors cursor-pointer group">
                                    <td className="px-6 py-3.5 font-medium text-gray-800 group-hover:text-indigo-600 transition-colors">{t.id}</td>
                                    <td className="px-6 py-3.5 text-gray-700 font-medium">{t.client}</td>
                                    <td className="px-6 py-3.5 text-gray-600">{t.service}</td>
                                    <td className="px-6 py-3.5 text-gray-600">{t.date}</td>
                                    <td className="px-6 py-3.5 text-gray-900 font-semibold">PKR {t.amount.toLocaleString()}</td>
                                    <td className="px-6 py-3.5 text-emerald-600 font-semibold">PKR {t.commission.toLocaleString()}</td>
                                    <td className="px-6 py-3.5"><StatusBadge status={t.status} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── B2B TRANSACTION OFFICIAL SLIP MODAL ── */}
            {selectedTransaction && (() => {
                const tx = selectedTransaction;
                const commissionRate = config.commissionRate || 20;
                const netRetained = tx.amount - tx.commission;
                const statusColors = {
                    Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
                    'In Progress': 'bg-blue-50 text-blue-700 border-blue-200'
                }[tx.status] || 'bg-slate-50 text-slate-700 border-slate-200';

                // Load bank details safely from localstorage
                let bankTitle = 'Meezan Bank';
                let iban = 'PK89 MEZN 0023 4567 8910 11';
                let holder = user?.name || 'Verified Agent';
                let ptcl = '051-5123456';
                let email = 'settlement@bookooda.com';

                const storedState = localStorage.getItem('bookooda_agent_portal_state');
                if (storedState) {
                    try {
                        const parsed = JSON.parse(storedState);
                        if (parsed.accountHandles) {
                            if (parsed.accountHandles.bankName) bankTitle = parsed.accountHandles.bankName;
                            if (parsed.accountHandles.accountNumber) iban = parsed.accountHandles.accountNumber;
                            if (parsed.accountHandles.accountHolderName) holder = parsed.accountHandles.accountHolderName;
                            if (parsed.accountHandles.ptclNumber) ptcl = parsed.accountHandles.ptclNumber;
                            if (parsed.accountHandles.officialEmail) email = parsed.accountHandles.officialEmail;
                        }
                    } catch (e) {
                        console.error(e);
                    }
                }

                return (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[150] flex items-center justify-center p-4" onClick={() => setSelectedTransaction(null)}>
                        <div 
                            className="bg-white rounded-3xl max-w-sm w-full max-h-[90vh] overflow-y-auto border border-slate-200/50 shadow-2xl p-6 relative animate-fadeIn flex flex-col gap-4 text-left font-sans scrollbar-thin"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Close Button */}
                            <button
                                onClick={() => setSelectedTransaction(null)}
                                className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
                            >
                                <X size={15} />
                            </button>

                            {/* Header */}
                            <div className="text-center pb-3 border-b border-dashed border-slate-200 flex flex-col items-center">
                                <div className="font-black text-xl tracking-tight text-indigo-600 flex items-center justify-center gap-1 select-none">
                                    <span>Book</span><span className="text-orange-500">ooda</span>
                                </div>
                                <p className="text-[9px] font-black tracking-widest text-slate-400 uppercase mt-1">Official B2B Transaction Slip</p>
                                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase border mt-2 ${statusColors}`}>
                                    {tx.status}
                                </span>
                            </div>

                            {/* Transaction Details */}
                            <div className="space-y-2 text-xs font-semibold text-slate-600">
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Transaction ID:</span>
                                    <span className="font-mono font-bold text-slate-800">{tx.id}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Settlement Date:</span>
                                    <span className="font-bold text-slate-800">{tx.date}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">B2B Service Type:</span>
                                    <span className="font-bold text-indigo-600">{tx.service}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Client Name:</span>
                                    <span className="font-bold text-slate-800">{tx.client}</span>
                                </div>
                            </div>

                            {/* Divider */}
                            <div className="border-t border-dashed border-slate-200 my-1" />

                            {/* Settlement Bank Info */}
                            <div className="space-y-2 text-xs font-semibold text-slate-650 bg-slate-50/50 p-3 rounded-2xl border border-slate-100">
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                                    <CreditCard size={10} /> Settlement Account
                                </p>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Bank:</span>
                                    <span className="font-bold text-slate-850">{bankTitle}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Title:</span>
                                    <span className="font-bold text-slate-850 truncate max-w-[65%]">{holder}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">IBAN:</span>
                                    <span className="font-mono font-bold text-slate-800 text-[10px]">{iban}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">PTCL Landline:</span>
                                    <span className="font-bold text-slate-850">{ptcl}</span>
                                </div>
                            </div>

                            {/* Ledger Cost Breakdown */}
                            <div className="space-y-2 text-xs font-semibold text-slate-650">
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Gross Consultation Fee:</span>
                                    <span className="font-bold text-slate-800">PKR {tx.amount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-rose-600">
                                    <span className="text-slate-400 font-semibold">Bookooda Commission ({commissionRate}%):</span>
                                    <span className="font-black">- PKR {tx.commission.toLocaleString()}</span>
                                </div>
                            </div>

                            {/* Double Divider */}
                            <div className="border-t-2 border-double border-slate-800 my-1" />

                            {/* Net Payout */}
                            <div className="bg-indigo-50/15 p-4 rounded-2xl border border-indigo-100 flex flex-col gap-1 text-center">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Net Disbursed to Partner</span>
                                <h3 className="text-xl font-black text-indigo-700">PKR {netRetained.toLocaleString()}</h3>
                                <span className="text-[9px] text-slate-500 font-bold block leading-relaxed mt-1">
                                    Settled to <strong className="text-indigo-600 font-black">{holder}</strong>
                                </span>
                            </div>

                            {/* Barcode Stamp */}
                            <div className="flex flex-col items-center justify-center pt-2 border-t border-dashed border-slate-200">
                                <div className="text-[22px] font-mono tracking-[4px] text-slate-350 leading-none h-6 select-none font-light">||||| | | |||| ||| ||</div>
                                <span className="text-[8px] font-bold text-emerald-600 uppercase tracking-wider mt-1.5 flex items-center gap-0.5 select-none">
                                    <CheckCircle size={10} className="stroke-[2.5]" /> secure & verified bookooda transaction
                                </span>
                            </div>

                            {/* Footer Actions */}
                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setSelectedTransaction(null)}
                                    className="flex-1 px-4 h-11 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-xl text-xs font-bold transition-all cursor-pointer text-center"
                                >
                                    Close Slip
                                </button>
                                <button
                                    onClick={() => {
                                        const printWindow = window.open('', '_blank', 'width=600,height=800');
                                        if (!printWindow) {
                                            alert("Popup blocker is active. Please allow popups to print.");
                                            return;
                                        }
                                        printWindow.document.write(`
                                            <html>
                                                <head>
                                                    <title>Bookooda Transaction Slip - ${tx.id}</title>
                                                    <style>
                                                        body { font-family: sans-serif; color: #334155; padding: 40px; }
                                                        .slip { max-width: 420px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
                                                        .logo { text-align: center; font-size: 24px; font-weight: 800; color: #4f46e5; margin-bottom: 2px; }
                                                        .logo span { color: #f97316; }
                                                        .tagline { text-align: center; font-size: 9px; text-transform: uppercase; color: #94a3b8; letter-spacing: 2px; font-weight: 800; margin-bottom: 16px; }
                                                        .status { text-align: center; margin-bottom: 24px; }
                                                        .status span { padding: 4px 12px; border-radius: 9999px; font-size: 10px; font-weight: 800; border: 1px solid #bbf7d0; background: #f0fdf4; color: #166534; text-transform: uppercase; }
                                                        .row { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 8px; }
                                                        .label { color: #94a3b8; }
                                                        .value { font-weight: 700; color: #1e293b; }
                                                        .divider { border-top: 1px dashed #cbd5e1; margin: 16px 0; }
                                                        .bank { background: #f8fafc; border-radius: 8px; padding: 12px; margin-bottom: 16px; font-size: 11px; }
                                                        .bank-title { font-weight: 800; font-size: 9px; text-transform: uppercase; color: #94a3b8; margin-bottom: 8px; }
                                                        .payout { background: #eef2ff; border: 1px solid #e0e7ff; border-radius: 12px; padding: 16px; text-align: center; }
                                                        .payout-label { font-size: 9px; text-transform: uppercase; color: #64748b; font-weight: 700; letter-spacing: 1px; }
                                                        .payout-amount { font-size: 22px; font-weight: 900; color: #4f46e5; margin: 4px 0; }
                                                        .payout-to { font-size: 10px; color: #475569; }
                                                        .barcode { text-align: center; font-size: 20px; font-family: monospace; letter-spacing: 4px; color: #94a3b8; margin-top: 24px; }
                                                        .verified { text-align: center; font-size: 8px; font-weight: 800; color: #16a34a; text-transform: uppercase; margin-top: 4px; }
                                                    </style>
                                                </head>
                                                <body>
                                                    <div class="slip">
                                                        <div class="logo">Book<span>ooda</span></div>
                                                        <div class="tagline">Official B2B Transaction Slip</div>
                                                        <div class="status"><span>${tx.status}</span></div>
                                                        
                                                        <div class="row"><span class="label">Transaction ID:</span><span class="value">${tx.id}</span></div>
                                                        <div class="row"><span class="label">Settlement Date:</span><span class="value">${tx.date}</span></div>
                                                        <div class="row"><span class="label">B2B Service Type:</span><span class="value" style="color:#4f46e5;">${tx.service}</span></div>
                                                        <div class="row"><span class="label">Client Name:</span><span class="value">${tx.client}</span></div>
                                                        
                                                        <div class="divider"></div>
                                                        
                                                        <div class="bank">
                                                            <div class="bank-title">Settlement Account Details</div>
                                                            <div class="row"><span class="label">Bank:</span><span class="value">${bankTitle}</span></div>
                                                            <div class="row"><span class="label">Title:</span><span class="value">${holder}</span></div>
                                                            <div class="row"><span class="label">IBAN:</span><span class="value" style="font-size:10px;">${iban}</span></div>
                                                            <div class="row"><span class="label">PTCL Landline:</span><span class="value">${ptcl}</span></div>
                                                        </div>
                                                        
                                                        <div class="row"><span class="label">Gross Consultation Fee:</span><span class="value">PKR ${tx.amount.toLocaleString()}</span></div>
                                                        <div class="row" style="color:#e11d48;"><span class="label">Bookooda Commission (${commissionRate}%):</span><span class="value">- PKR ${tx.commission.toLocaleString()}</span></div>
                                                        
                                                        <div class="divider"></div>
                                                        
                                                        <div class="payout">
                                                            <div class="payout-label">Net Disbursed to Partner</div>
                                                            <div class="payout-amount">PKR ${netRetained.toLocaleString()}</div>
                                                            <div class="payout-to">Settled to <strong>${holder}</strong></div>
                                                        </div>
                                                        
                                                        <div class="barcode">||||| | | |||| ||| ||</div>
                                                        <div class="verified">✓ SECURE & VERIFIED BOOKOODA TRANSACTION</div>
                                                    </div>
                                                    <script>
                                                        window.onload = function() {
                                                            setTimeout(function() { window.print(); }, 500);
                                                        };
                                                    <\/script>
                                                </body>
                                            </html>
                                        `);
                                        printWindow.document.close();
                                    }}
                                    className="flex-1 px-4 h-11 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer text-center font-black flex items-center justify-center gap-1.5"
                                >
                                    <Printer size={14} /> Print Slip
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
};

export default Earnings;
