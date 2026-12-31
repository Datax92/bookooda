import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiCheckCircle, FiLock } from 'react-icons/fi';
import { bookingApi } from '../../api/bookingApi';

// "0300 1234567" -> "923001234567", the form wa.me needs
const waNumber = (phone) => phone.replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '92');

// Full agent profile. The server decides whether the booking is paid; without that we show nothing.
const BookedAgent = () => {
    const { bookingId } = useParams();
    const [state, setState] = useState({ status: 'loading' });

    useEffect(() => {
        let active = true;
        bookingApi.getAgentContact(bookingId)
            .then((contact) => active && setState(contact ? { status: 'open', contact } : { status: 'locked' }))
            .catch(() => active && setState({ status: 'error' }));
        return () => { active = false; };
    }, [bookingId]);

    if (state.status === 'loading') return <p className="text-sm text-gray-500">Loading...</p>;
    if (state.status !== 'open') {
        return (
            <div className="max-w-xl bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex gap-3 text-gray-700">
                <FiLock className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <p>{state.status === 'locked'
                    ? 'The full agent profile opens after payment.'
                    : 'We could not load this booking. Please try again.'}</p>
            </div>
        );
    }

    const c = state.contact;
    const rows = [['Agency', c.agency_name], ['Phone', c.phone], ['Email', c.email], ['Office', c.address], ['Licence', c.license_number]].filter(([, v]) => v);
    const whatsapp = c.whatsapp || c.phone;

    return (
        <div className="max-w-xl space-y-4">
            <p className="flex items-center gap-2 rounded-xl bg-emerald-50 text-emerald-800 font-semibold px-4 py-3">
                <FiCheckCircle /> Payment received. Full profile is open.
            </p>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h1 className="text-xl font-bold text-gray-900 mb-4">{c.name}</h1>
                <div className="grid grid-cols-2 gap-3 mb-4">
                    <Link to="/dashboard/user/chat" className="text-center py-3 rounded-xl bg-blue-600 text-white font-bold">Open chat</Link>
                    {whatsapp && <a href={`https://wa.me/${waNumber(whatsapp)}`} target="_blank" rel="noopener noreferrer" className="text-center py-3 rounded-xl bg-green-700 text-white font-bold">WhatsApp</a>}
                </div>
                <dl className="divide-y divide-gray-100">
                    {rows.map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-4 py-3 text-sm">
                            <dt className="text-gray-500">{k}</dt><dd className="font-semibold text-gray-900 text-right break-words min-w-0">{v}</dd>
                        </div>
                    ))}
                </dl>
                {c.address && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}`} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-sm font-semibold text-blue-600">Open office on map</a>}
            </div>
        </div>
    );
};

export default BookedAgent;
