import React from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiArrowLeft, FiCheck, FiCheckCircle, FiLock, FiStar } from 'react-icons/fi';
import BookNow from '../Components/Search/BookNow';
import { AgentPhoto, SampleTag, TypeBadge } from '../Components/Search/AgentFacts';
import { findAgent, usePublicAgents } from '../utils/usePublicAgents';
import { experienceText, priceText } from '../utils/agentText';
import { filesFor, shortCountry } from '../utils/agentFiles';
import { kmText, roadKm } from '../utils/distance';
import { useMyPlace } from '../utils/useMyPlace';

const Card = ({ title, children }) => (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        {title && <h2 className="text-base font-bold text-gray-900 mb-3">{title}</h2>}
        {children}
    </section>
);
const Tick = ({ children }) => <li className="flex items-center gap-2 py-1.5 text-sm text-gray-800"><FiCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />{children}</li>;

// What a customer sees about an agent before paying. Nothing here can lead them to the agent directly.
const AgentPublicProfile = () => {
    const { agentId } = useParams();
    const [params] = useSearchParams();
    const [place] = useMyPlace();
    const { agents, loading } = usePublicAgents();
    const agent = findAgent(agents, agentId);
    const back = `/search${params.toString() ? `?${params}` : ''}`;

    if (!agent && loading) return <p className="min-h-[70vh] pt-36 px-4 text-center text-gray-500">Loading...</p>;
    if (!agent) {
        return (
            <div className="min-h-[70vh] pt-36 px-4 text-center">
                <h1 className="text-xl font-bold text-gray-900 mb-3">We could not find this agent</h1>
                <Link to="/search" className="text-blue-600 font-semibold">Browse agents</Link>
            </div>
        );
    }

    const country = params.get('country') || '';
    const files = Object.entries(agent.files).sort((a, b) => b[1] - a[1]);
    const agency = agent.type === 'agency';
    const price = priceText(agent);

    return (
        <div className="min-h-screen bg-gray-50 pt-24 md:pt-32 px-4">
            <Helmet>
                <title>{`${agent.name} | Travel agent in ${agent.city} | Bookooda`}</title>
                {agent.sample && <meta name="robots" content="noindex" />}
            </Helmet>
            <div className="max-w-3xl mx-auto space-y-4 pb-6">
                <Link to={back} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700"><FiArrowLeft /> Back to agents</Link>
                {agent.sample && <p className="rounded-xl bg-amber-100 text-amber-900 text-sm px-4 py-3">This is a sample profile. The person, numbers, checks and reviews are made up.</p>}

                <Card>
                    <div className="flex items-center gap-4">
                        <AgentPhoto agent={agent} className="w-24 h-24 text-2xl" />
                        <div>
                            <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">{agent.name}{agent.verified && <FiCheckCircle className="w-5 h-5 text-blue-500" />}<SampleTag agent={agent} /></h1>
                            <p className="flex items-center gap-1 text-sm text-gray-600 my-1"><FiStar className="text-amber-500 fill-amber-400" />{agent.rating ? <><b className="text-amber-700">{agent.rating}</b> ({agent.reviews} reviews)</> : 'New on Bookooda'}</p>
                            <TypeBadge agent={agent} long />
                        </div>
                    </div>
                </Card>

                <Card>
                    <dl className="grid grid-cols-3 text-center divide-x divide-gray-100">
                        {[['Experience', experienceText(agent) || '-'], ['Usual reply', agent.replyTime || 'New'], ['On time', agent.onTime ? `${agent.onTime}%` : 'New']].map(([k, v]) => (
                            <div key={k} className="flex flex-col-reverse"><dt className="text-xs text-gray-500">{k}</dt><dd className="font-bold text-gray-900">{v}</dd></div>
                        ))}
                    </dl>
                </Card>

                <div className="grid md:grid-cols-2 gap-4 items-start">
                    <Card title={`${agent.completed.toLocaleString('en-US')} jobs completed`}>
                        {files.map(([name, count]) => {
                            const mine = name === country;
                            return (
                                <div key={name} className={`grid grid-cols-[84px_1fr_40px] gap-2 items-center text-sm py-1 ${mine ? 'font-bold text-gray-900' : 'text-gray-700'}`}>
                                    <span>{shortCountry(name)}</span>
                                    <span className={`h-2.5 rounded-full ${mine ? 'bg-emerald-600' : 'bg-blue-300'}`} style={{ width: `${Math.max(6, (count / files[0][1]) * 100)}%` }} />
                                    <span className="text-right">{count}</span>
                                </div>
                            );
                        })}
                        {country && !filesFor(agent, country) && <p className="text-sm text-gray-600 mt-2">No {shortCountry(country)} files on Bookooda yet.</p>}
                        <p className="flex flex-wrap gap-1.5 mt-3">{agent.services.map((s) => <span key={s} className="px-2 py-1 rounded-lg bg-gray-100 text-xs text-gray-700">{s}</span>)}</p>
                    </Card>
                    <Card title="Location">
                        <p className="font-semibold text-gray-900">{agent.area ? `${agent.area}, ${agent.city}` : agent.city}</p>
                        {place
                            ? <p className="font-semibold text-blue-700 my-1">{kmText(roadKm(agent.coordinates, place))}</p>
                            : <p className="text-sm my-1"><Link to={back} className="font-semibold text-blue-700">Choose your area</Link> to see the distance.</p>}
                        <p className="text-sm text-gray-600">{place && `Measured from ${place.label === "My location" ? "your location" : place.label}. `}Distances are approximate. The exact address opens after payment.</p>
                    </Card>
                    <Card title={agent.startingPrice ? `Price from ${price}` : price}>
                        <ul>{agent.included.map((x) => <Tick key={x}>{x}</Tick>)}</ul>
                        {agent.notIncluded && <p className="text-sm text-orange-800 mt-1.5">{agent.notIncluded}</p>}
                        {agent.readyDays && <p className="text-sm text-gray-600 mt-1.5">Usually ready in {agent.readyDays} working {agent.readyDays === 1 ? 'day' : 'days'}</p>}
                    </Card>
                    <Card title="Checked by Bookooda">
                        <ul>{(!agent.sample ? ['Application reviewed'] : agency ? ['CNIC', 'Phone number', 'Travel licence', 'Office visited'] : ['CNIC', 'Phone number', 'Home address']).map((x) => <Tick key={x}>{x}</Tick>)}</ul>
                        {!agency && <p className="text-sm text-orange-800 mt-1.5">Individual agent, no travel licence</p>}
                        <p className="text-sm text-gray-600 mt-1.5">Languages: {agent.languages}</p>
                    </Card>
                </div>

                {agent.sample && (
                    <Card title="Customer reviews (sample)">
                        {[[5, 'Ali', 'Checked every paper and told me what was missing.'], [4, 'Zara', 'Good work. The reply was a little late once.']].map(([stars, name, text]) => (
                            <div key={name} className="py-2 text-sm"><span className="text-amber-600" aria-label={`${stars} of 5 stars`}>{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}</span> <b className="text-gray-900">{name}</b><p className="text-gray-600">{text}</p></div>
                        ))}
                    </Card>
                )}

                <section className="rounded-2xl border border-dashed border-gray-300 bg-white p-4 flex gap-3 text-sm text-gray-600">
                    <FiLock className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <p>Full name{agency && ', agency name'}, exact address, phone, WhatsApp and chat open after payment.</p>
                </section>
            </div>
            <div className="sticky bottom-0 -mx-4 bg-white border-t border-gray-200 px-4 py-3 z-20">
                <div className="max-w-3xl mx-auto flex items-center gap-4">
                    <div className="whitespace-nowrap"><span className="block text-xs text-gray-500">From</span><b className="text-gray-900">{price}</b></div>
                    <div className="flex-1"><BookNow agentId={agent.id} note={false} /></div>
                </div>
            </div>
        </div>
    );
};

export default AgentPublicProfile;
