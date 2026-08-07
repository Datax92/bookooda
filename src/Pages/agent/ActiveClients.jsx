import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { adminServiceListings } from '../../data/adminData';
import { Mail, Phone, Clock, CalendarCheck, Users, DollarSign, Star, MapPin, Package, X, Check, Globe } from 'lucide-react';

const ROLE_CONFIG = {
    hotel_provider: { label: 'Hotel', gradient: 'from-rose-500 to-pink-600', clientLabel: 'Guests', bookingLabel: 'Reservations' },
    car_rental: { label: 'Car Rental', gradient: 'from-emerald-500 to-emerald-600', clientLabel: 'Renters', bookingLabel: 'Active Rentals' },
    trip_provider: { label: 'Trip', gradient: 'from-amber-500 to-orange-500', clientLabel: 'Travelers', bookingLabel: 'Active Trips' },
    umrah_provider: { label: 'Umrah', gradient: 'from-teal-500 to-cyan-600', clientLabel: 'Pilgrims', bookingLabel: 'Active Packages' },
    travel_agency: { label: 'Agency', gradient: 'from-blue-500 to-indigo-600', clientLabel: 'Clients', bookingLabel: 'Active Cases' },
    individual_agent: { label: 'Agent', gradient: 'from-indigo-500 to-indigo-600', clientLabel: 'Clients', bookingLabel: 'Active Cases' },
};

// Generate role-specific client data from listings
const generateClients = (role, listings) => {
    const clientNames = {
        hotel_provider: [
            { name: 'Ahmad Raza', service: 'Deluxe Room · 3 Nights', status: 'In Progress', progress: 60 },
            { name: 'Fatima Noor', service: 'Premium Suite · 5 Nights', status: 'Documents Pending', progress: 10 },
            { name: 'Usman Tariq', service: 'Standard Room · 2 Nights', status: 'In Progress', progress: 80 },
            { name: 'Saba Mirza', service: 'Executive Room · 4 Nights', status: 'Documents Ready', progress: 25 },
        ],
        car_rental: [
            { name: 'Bilal Khan', service: 'Toyota Corolla · 7 Days', status: 'In Progress', progress: 70 },
            { name: 'Zainab Fatima', service: 'Land Cruiser · Weekend', status: 'In Progress', progress: 50 },
            { name: 'Sara Javed', service: 'Suzuki Alto · Monthly', status: 'In Progress', progress: 30 },
            { name: 'Ahmed Ali', service: 'Honda Civic · 3 Days', status: 'Documents Ready', progress: 95 },
        ],
        trip_provider: [
            { name: 'Kamran Shah', service: 'Hunza Valley Tour · 5 Days', status: 'In Progress', progress: 60 },
            { name: 'Hira Batool', service: 'Fairy Meadows Trek · 3 Days', status: 'In Progress', progress: 40 },
            { name: 'Zain Sheikh', service: 'Skardu & Deosai · 7 Days', status: 'Documents Pending', progress: 15 },
            { name: 'Omar Hayat', service: 'Neelum Valley · 2 Days', status: 'Documents Ready', progress: 90 },
        ],
        umrah_provider: [
            { name: 'Haji Muhammad', service: 'Premium Umrah · 14 Days', status: 'In Progress', progress: 50 },
            { name: 'Amina Bibi', service: 'Economy Package · 10 Days', status: 'In Progress', progress: 70 },
            { name: 'Tariq Mehmood', service: 'Family Package · 12 Days', status: 'Documents Pending', progress: 10 },
            { name: 'Khadija Nawaz', service: 'Ramadan Special · 15 Days', status: 'Documents Ready', progress: 90 },
        ],
        travel_agency: [
            { name: 'Asad Mehmood', service: 'Turkey Visit Visa', status: 'In Progress', progress: 60 },
            { name: 'Rabia Shafiq', service: 'UAE Visit Visa', status: 'In Progress', progress: 40 },
            { name: 'Junaid Khan', service: 'London Flight Booking', status: 'Case Completed', progress: 100 },
            { name: 'Maria Ahmed', service: 'Thailand Tour + Visa', status: 'In Progress', progress: 30 },
            { name: 'Hassan Raza', service: 'Canada Study File', status: 'Documents Pending', progress: 20 },
        ],
        individual_agent: [
            { name: 'Sana Malik', service: 'UAE Visa Assistance', status: 'In Progress', progress: 55 },
            { name: 'Imran Shah', service: 'Malaysia eVisa', status: 'Documents Ready', progress: 75 },
            { name: 'Nadia Bukhari', service: 'Travel Consultation', status: 'In Progress', progress: 40 },
            { name: 'Waqas Ali', service: 'Flight Deal Finder', status: 'Documents Pending', progress: 30 },
        ],
    };

    return (clientNames[role] || clientNames.travel_agency).map((c, i) => ({
        id: `CL-${String(i + 1).padStart(3, '0')}`,
        ...c,
        email: `${c.name.split(' ')[0].toLowerCase()}@email.com`,
        phone: `+92 3${Math.floor(Math.random() * 9)}${Math.floor(Math.random() * 9)} ${Math.floor(1000000 + Math.random() * 9000000)}`,
        startDate: `2026-02-${String(28 - i * 3).padStart(2, '0')}`,
    }));
};

const ActiveClients = () => {
    const { user } = useAuth();
    const role = user?.role || 'agent';
    const config = ROLE_CONFIG[role] || ROLE_CONFIG.travel_agency;
    const listings = adminServiceListings[role] || [];
    
    const [clients, setClients] = useState(() => {
        const saved = localStorage.getItem('bookooda_active_clients_list');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error(e);
            }
        }
        return generateClients(role, listings);
    });

    const [selectedClient, setSelectedClient] = useState(null);

    const handleStatusChange = (clientId, newStatus) => {
        let newProgress = 50;
        if (newStatus === 'Documents Pending' || newStatus === 'Pending') newProgress = 20;
        else if (newStatus === 'In Progress' || newStatus === 'Under Processing') newProgress = 60;
        else if (newStatus === 'Documents Ready' || newStatus === 'Almost Done') newProgress = 85;
        else if (newStatus === 'Case Completed' || newStatus === 'Completed') newProgress = 100;

        const updated = clients.map(c => {
            if (c.id === clientId) {
                return { ...c, status: newStatus, progress: newProgress };
            }
            return c;
        });
        setClients(updated);
        localStorage.setItem('bookooda_active_clients_list', JSON.stringify(updated));
    };

    return (
        <div className="space-y-6 max-w-7xl">
            <div>
                <h1 className="text-xl font-bold text-gray-900">{config.clientLabel}</h1>
                <p className="text-sm text-gray-500 mt-0.5">Currently active {config.bookingLabel.toLowerCase()}</p>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: `Active ${config.clientLabel}`, value: clients.length, icon: Users, bg: 'bg-blue-50 text-blue-600' },
                    { label: config.bookingLabel, value: clients.filter(c => c.progress > 0 && c.progress < 100).length, icon: CalendarCheck, bg: 'bg-emerald-50 text-emerald-600' },
                    { label: 'Completing Today', value: clients.filter(c => c.progress >= 90).length, icon: Clock, bg: 'bg-amber-50 text-amber-600' },
                    { label: 'New This Week', value: clients.filter(c => c.progress < 30).length, icon: Package, bg: 'bg-purple-50 text-purple-600' },
                ].map((s, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                            <s.icon size={18} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">{s.label}</p>
                            <p className="text-lg font-bold text-gray-900">{s.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Rows Table Layout */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden text-left animate-fadeIn">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 bg-gray-50/50">
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Case ID</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Client</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Service Request</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Pipeline Progress</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Case Pipeline Status</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {clients.map((client) => {
                                const statusSelectColor = {
                                    'Documents Pending': 'bg-rose-50 text-rose-700 border-rose-200',
                                    'Pending': 'bg-rose-50 text-rose-700 border-rose-200',
                                    'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
                                    'Under Processing': 'bg-blue-50 text-blue-700 border-blue-200',
                                    'Documents Ready': 'bg-amber-50 text-amber-700 border-amber-200',
                                    'Almost Done': 'bg-amber-50 text-amber-700 border-amber-200',
                                    'Case Completed': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                    'Completed': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                }[client.status] || 'bg-slate-50 text-slate-700 border-slate-200';

                                return (
                                    <tr key={client.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4 font-mono font-bold text-slate-400 text-xs">
                                            {client.id}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-left">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center text-white font-bold text-sm shrink-0 select-none`}>
                                                    {client.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-semibold text-slate-800">{client.name}</h4>
                                                    <p className="text-xs text-slate-400 font-medium">{client.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-left">
                                            <span className="font-semibold text-slate-700">{client.service}</span>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">{client.startDate}</p>
                                        </td>
                                        <td className="px-6 py-4 min-w-[150px]">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                    <div 
                                                        className={`h-full rounded-full bg-gradient-to-r ${config.gradient} transition-all duration-500`}
                                                        style={{ width: `${client.progress}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs font-bold text-slate-655 w-8">{client.progress}%</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-left">
                                            <select
                                                value={client.status}
                                                onChange={(e) => handleStatusChange(client.id, e.target.value)}
                                                className={`px-3 py-1.5 rounded-xl text-xs font-bold border outline-none cursor-pointer transition-all ${statusSelectColor}`}
                                            >
                                                <option value="Documents Pending">Documents Pending</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Documents Ready">Documents Ready</option>
                                                <option value="Case Completed">Case Completed</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-left">
                                            <div className="flex items-center gap-2">
                                                <button 
                                                    onClick={() => setSelectedClient(client)}
                                                    className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                                                >
                                                    View Details
                                                </button>
                                                <a 
                                                    href={`tel:${client.phone}`}
                                                    className="px-3 py-1.5 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-xl text-xs font-bold cursor-pointer transition-all"
                                                >
                                                    Contact
                                                </a>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── ACTIVE CLIENT CASE DETAILS MODAL ── */}
            {selectedClient && (() => {
                const cl = selectedClient;
                return (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[150] flex items-center justify-center p-4" onClick={() => setSelectedClient(null)}>
                        <div 
                            className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto border border-slate-200/50 shadow-2xl p-6 relative animate-fadeIn flex flex-col gap-5 text-left font-sans scrollbar-thin"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Close Button */}
                            <button
                                onClick={() => setSelectedClient(null)}
                                className="absolute top-5 right-5 p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                            >
                                <X size={16} className="stroke-[2.5]" />
                            </button>

                            {/* Header */}
                            <div className="border-b border-gray-100 pb-4">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-indigo-50 text-indigo-600 border border-indigo-100 select-none">
                                        Active Dossier
                                    </span>
                                    <span className="text-xs font-mono font-bold text-slate-400">ID: {cl.id}</span>
                                </div>
                                <h3 className="text-base font-black text-slate-900">{cl.name}</h3>
                                <p className="text-xs text-gray-500 mt-0.5">{cl.service} File</p>
                            </div>

                            {/* Info Rows */}
                            <div className="space-y-3.5 text-xs font-semibold text-slate-600">
                                <div className="flex justify-between border-b border-slate-50 pb-2">
                                    <span className="text-slate-400">Filing Category:</span>
                                    <span className="font-bold text-slate-800">{cl.service}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-50 pb-2">
                                    <span className="text-slate-400">Commencement Date:</span>
                                    <span className="font-bold text-slate-800">{cl.startDate}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-50 pb-2">
                                    <span className="text-slate-400">Email Channel:</span>
                                    <span className="font-mono font-bold text-indigo-600">{cl.email}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-50 pb-2">
                                    <span className="text-slate-400">Direct Phone Contact:</span>
                                    <span className="font-bold text-slate-800">{cl.phone}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-50 pb-2">
                                    <span className="text-slate-400">Dossier Pipeline Progress:</span>
                                    <span className="font-bold text-slate-800">{cl.progress}%</span>
                                </div>
                            </div>

                            {/* Checklist */}
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                                <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Document Checklist status</p>
                                <div className="space-y-2 text-xs font-bold text-slate-700">
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 rounded bg-emerald-500 flex items-center justify-center text-white shrink-0 text-[10px] font-bold">✓</div>
                                        <span>Passport Scan front Page</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 rounded bg-emerald-500 flex items-center justify-center text-white shrink-0 text-[10px] font-bold">✓</div>
                                        <span>Original Passport Photo Scan</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className={`w-4 h-4 rounded flex items-center justify-center text-white shrink-0 text-[10px] font-bold ${cl.progress >= 60 ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                                            {cl.progress >= 60 ? '✓' : ''}
                                        </div>
                                        <span>Official 6-Month Bank Statement</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className={`w-4 h-4 rounded flex items-center justify-center text-white shrink-0 text-[10px] font-bold ${cl.progress >= 85 ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                                            {cl.progress >= 85 ? '✓' : ''}
                                        </div>
                                        <span>Cover NOC Employment Letter</span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Button */}
                            <div className="pt-2">
                                <button
                                    onClick={() => setSelectedClient(null)}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20 cursor-pointer text-center select-none active:scale-95 transition-all"
                                >
                                    Close Dossier Overview
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
};

export default ActiveClients;
