import React, { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';
import BookNow from './BookNow';
import ProfileLink from './ProfileLink';
import { AgentPhoto } from './AgentFacts';
import { filesFor, shortCountry } from '../../utils/agentFiles';
import { roadKm } from '../../utils/distance';
import { priceText, ratingText, experienceText } from '../../utils/agentText';

// "45 min" or "2 hours" in minutes, to find the quickest
const minutes = (text) => parseFloat(text) * (/hour/.test(text) ? 60 : 1);

const CompareAgents = ({ agents, country, place, onClear }) => {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    if (!agents.length) return null;
    const ready = agents.length > 1;

    // [label, what is shown, number used to find the best, is a higher number better]
    const rows = [
        ['Type', (a) => (a.type === 'agency' ? 'Travel agency' : 'Individual')],
        ['Area', (a) => a.area || a.city],
        place && ['Distance', (a) => `${roadKm(a.coordinates, place)} km`, (a) => roadKm(a.coordinates, place), false],
        ['Rating', (a) => `★ ${ratingText(a)}`, (a) => a.rating || 0, true],
        country && [`${shortCountry(country)} files`, (a) => filesFor(a, country), (a) => filesFor(a, country), true],
        ['All work', (a) => a.completed.toLocaleString('en-US'), (a) => a.completed, true],
        ['Experience', (a) => experienceText(a) || '-', (a) => parseInt(a.experience, 10) || 0, true],
        ['Usual reply', (a) => a.replyTime || 'New', (a) => (a.replyTime ? minutes(a.replyTime) : Infinity), false],
        ['On time', (a) => (a.onTime ? `${a.onTime}%` : 'New'), (a) => a.onTime || 0, true],
        ['Price from', (a) => priceText(a), (a) => a.startingPrice || Infinity, false],
    ].filter(Boolean);

    return (
        <>
            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[1100] flex items-center gap-2 rounded-2xl bg-gray-900 p-2 pl-4 shadow-xl whitespace-nowrap">
                <span className="text-sm text-white">{ready ? `${agents.length} of 3 chosen` : 'Choose one more'}</span>
                {ready && <button type="button" onClick={() => setOpen(true)} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold cursor-pointer">Compare</button>}
                <button type="button" onClick={onClear} aria-label="Clear compare" className="p-2 text-white cursor-pointer"><FiX /></button>
            </div>
            {open && ready && (
                <div className="fixed inset-0 z-[1200] bg-black/50 flex items-center justify-center p-3" onClick={() => setOpen(false)}>
                    <div role="dialog" aria-modal="true" aria-label="Compare agents" onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl max-h-[88vh] overflow-auto bg-white rounded-2xl p-3 md:p-5">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-lg font-bold text-gray-900">Compare agents</h2>
                            <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close" className="p-2 cursor-pointer"><FiX /></button>
                        </div>
                        <table className="w-full table-fixed text-xs md:text-sm text-center">
                            <thead>
                                <tr><td className="w-[22%]" />{agents.map((a) => (
                                    <th key={a.id} className="p-1.5 text-gray-900"><AgentPhoto agent={a} className="w-12 h-12 mx-auto mb-1 text-sm" />{a.name}{a.sample && <span className="block text-[10px] font-semibold text-amber-800">Sample</span>}</th>
                                ))}</tr>
                            </thead>
                            <tbody>
                                {rows.map(([label, show, score, high]) => {
                                    const scores = score ? agents.map(score) : [];
                                    const best = high ? Math.max(...scores) : Math.min(...scores);
                                    const differ = new Set(scores).size > 1;
                                    return (
                                        <tr key={label} className="border-t border-gray-100">
                                            <th scope="row" className="py-2.5 text-left font-normal text-gray-600">{label}</th>
                                            {agents.map((a, i) => (
                                                <td key={a.id} className={`px-1 py-2.5 ${differ && scores[i] === best ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-gray-800'}`}>{show(a)}</td>
                                            ))}
                                        </tr>
                                    );
                                })}
                                <tr><td />{agents.map((a) => (
                                    <td key={a.id} className="p-1 space-y-1.5"><BookNow agentId={a.id} note={false} /><ProfileLink agentId={a.id} className="block !text-xs" /></td>
                                ))}</tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </>
    );
};

export default CompareAgents;
