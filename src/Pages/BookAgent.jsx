import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiCheckCircle, FiLock, FiMapPin, FiStar } from 'react-icons/fi';
import { findAgent, usePublicAgents } from '../utils/usePublicAgents';
import { ratingText } from '../utils/agentText';

const field = 'w-full mt-1 px-3 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500';

const BookingForm = ({ agent }) => {
    const [params] = useSearchParams();
    const [form, setForm] = useState({ service: agent?.services[0] || '', travellers: /^\d+$/.test(params.get('travelers')) ? params.get('travelers') : 1, date: params.get('date') || '' });
    const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    if (!agent) {
        return (
            <div className="min-h-[70vh] pt-36 px-4 text-center">
                <h1 className="text-xl font-bold text-gray-900 mb-3">We could not find this agent</h1>
                <Link to="/search" className="text-blue-600 font-semibold">Browse agents</Link>
            </div>
        );
    }

    const travellers = Math.max(1, Math.min(20, Number(form.travellers) || 1));
    const total = agent.startingPrice * travellers; // 0 when the agent has not set a price
    const totalText = total ? `PKR ${total.toLocaleString()}` : 'Ask for price';
    const today = new Date().toLocaleDateString('en-CA');

    return (
        <div className="min-h-screen bg-gray-50 pt-28 md:pt-32 pb-16 px-4">
            <Helmet>
                <title>Confirm booking | Bookooda</title>
                <meta name="robots" content="noindex" />
            </Helmet>
            <div className="max-w-xl mx-auto space-y-4">
                <h1 className="text-2xl font-bold text-gray-900">Confirm booking</h1>

                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
                    {agent.photo
                        ? <img src={agent.photo} alt={agent.name} className="w-14 h-14 rounded-full object-cover" />
                        : <div className="w-14 h-14 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center">{agent.avatar}</div>}
                    <div>
                        <p className="font-bold text-lg text-gray-900 flex items-center gap-1.5">
                            {agent.name}
                            {agent.verified && <FiCheckCircle className="w-4 h-4 text-blue-500" aria-label="Verified by Bookooda" />}
                            {agent.sample && <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-semibold">Sample</span>}
                        </p>
                        <p className="flex items-center gap-3 text-sm text-gray-500">
                            <span className="flex items-center gap-1"><FiMapPin className="w-3.5 h-3.5" />{agent.city}</span>
                            <span className="flex items-center gap-1 text-amber-700"><FiStar className="w-3.5 h-3.5" />{ratingText(agent)}</span>
                        </p>
                    </div>
                </section>

                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                    <label className="block text-sm font-medium text-gray-600">Service
                        <select name="service" value={form.service} onChange={set} className={field}>
                            {agent.services.map((s) => <option key={s}>{s}</option>)}
                        </select>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        <label className="block text-sm font-medium text-gray-600">Travellers
                            <input name="travellers" type="number" min="1" max="20" value={form.travellers} onChange={set} className={field} />
                        </label>
                        <label className="block text-sm font-medium text-gray-600">Travel date
                            <input name="date" type="date" min={today} value={form.date} onChange={set} className={field} />
                        </label>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-gray-100 pt-4">
                        <span className="text-gray-600">Starting total</span>
                        <span className="text-xl font-bold text-gray-900">{totalText}</span>
                    </div>
                </section>

                <section className="rounded-2xl border border-dashed border-gray-300 bg-white p-4 flex gap-3 text-sm text-gray-600">
                    <FiLock className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <p>After full payment you get the agency name, office address, phone, WhatsApp and chat.</p>
                </section>

                {/* No payment gateway is connected yet, so no money can be taken here. */}
                <button type="button" disabled className="w-full py-3.5 rounded-xl bg-gray-300 text-gray-700 font-bold cursor-not-allowed">
                    {total ? `Pay ${totalText}` : 'Pay'}
                </button>
                <p className="text-center text-sm text-gray-600">
                    Online payment is not open yet, so you cannot be charged.{agent.sample && ' This is a sample listing.'}
                </p>
                <p className="text-center"><Link to="/search" className="text-sm font-semibold text-blue-600">Back to agents</Link></p>
            </div>
        </div>
    );
};

const BookAgent = () => {
    const { agentId } = useParams();
    const { agents, loading } = usePublicAgents();
    const agent = findAgent(agents, agentId);
    if (!agent && loading) return <p className="min-h-[70vh] pt-36 px-4 text-center text-gray-500">Loading...</p>;
    return <BookingForm agent={agent} />;
};

export default BookAgent;
