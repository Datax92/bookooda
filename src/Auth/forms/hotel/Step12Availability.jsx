import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const Step12Availability = ({ data, errors, onChange }) => {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const blockedDates = data.blockedDates || [];

    const getDays = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDow = new Date(year, month, 1).getDay();
        const lastDate = new Date(year, month + 1, 0).getDate();
        const cells = Array(firstDow).fill(null);
        for (let d = 1; d <= lastDate; d++) cells.push(d);
        return cells;
    };

    const toKey = (day) =>
        `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    const isBlocked = (day) => day && blockedDates.includes(toKey(day));

    const toggleDay = (day) => {
        if (!day) return;
        const key = toKey(day);
        const updated = isBlocked(day)
            ? blockedDates.filter(d => d !== key)
            : [...blockedDates, key];
        onChange({ target: { name: 'blockedDates', value: updated } });
    };

    const navigate = (dir) => {
        const d = new Date(currentMonth);
        d.setMonth(d.getMonth() + dir);
        setCurrentMonth(d);
    };

    const days = getDays(currentMonth);
    const today = new Date();

    return (
        <div className="w-full animate-fadeIn">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">When is your place available?</h2>
                <p className="mt-1 text-sm text-gray-500">
                    Your calendar shows guests when they can book. Click dates to block them.
                </p>
            </div>

            {/* Calendar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-5">
                {/* Month nav */}
                <div className="flex items-center justify-between mb-5">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors text-slate-600"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <h3 className="font-bold text-slate-900 text-base">
                        {MONTHS[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                    </h3>
                    <button
                        type="button"
                        onClick={() => navigate(1)}
                        className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors text-slate-600"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>

                {/* Weekday headers */}
                <div className="grid grid-cols-7 mb-2">
                    {WEEKDAYS.map(w => (
                        <div key={w} className="text-center text-xs font-semibold text-slate-400 py-2">{w}</div>
                    ))}
                </div>

                {/* Day grid */}
                <div className="grid grid-cols-7 gap-1">
                    {days.map((day, i) => {
                        if (!day) return <div key={`empty-${i}`} />;
                        const blocked = isBlocked(day);
                        const isPast = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day) < today;
                        return (
                            <button
                                key={day}
                                type="button"
                                disabled={isPast}
                                onClick={() => toggleDay(day)}
                                className={`h-10 flex items-center justify-center rounded-xl text-sm font-medium transition-all
                                    ${isPast
                                        ? 'text-slate-200 cursor-not-allowed'
                                        : blocked
                                            ? 'bg-red-500 text-white hover:bg-red-600'
                                            : 'text-slate-700 hover:bg-blue-50 hover:text-blue-600'
                                    }`}
                            >
                                {day}
                            </button>
                        );
                    })}
                </div>

                {/* Legend */}
                <div className="mt-4 flex items-center gap-4 pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-md bg-white border border-slate-200" />
                        <span className="text-xs text-slate-500">Available</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-md bg-red-500" />
                        <span className="text-xs text-slate-500">Blocked</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-md bg-slate-100" />
                        <span className="text-xs text-slate-500">Past</span>
                    </div>
                </div>
            </div>

            {blockedDates.length > 0 && (
                <p className="text-xs text-blue-600 font-medium mb-5">
                    {blockedDates.length} date(s) blocked
                </p>
            )}

            {/* Tip */}
            <div className="flex items-start gap-3 bg-blue-50 rounded-2xl border border-blue-100 p-4">
                <Info size={16} className="text-blue-500 mt-0.5 shrink-0" />
                <div>
                    <p className="text-sm font-semibold text-slate-800 mb-1">Keep your calendar updated</p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                        An accurate, well-maintained calendar prevents double-bookings and builds guest trust — helping you earn more bookings over time.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Step12Availability;
