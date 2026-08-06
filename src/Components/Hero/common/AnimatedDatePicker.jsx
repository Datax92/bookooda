import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTH_LABELS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const toISO = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const formatDisplay = (iso) => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
};

// Modern animated calendar popover — replaces native <input type="date">.
const AnimatedDatePicker = ({
    label,
    id,
    value,
    onChange,
    icon,
    placeholder = 'Select date',
    minDate,
    className = ''
}) => {
    const [open, setOpen] = useState(false);
    const [viewDate, setViewDate] = useState(() => {
        if (value) {
            const [y, m] = value.split('-').map(Number);
            return new Date(y, m - 1, 1);
        }
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
    });
    const wrapperRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const min = minDate ? new Date(minDate) : null;
    if (min) min.setHours(0, 0, 0, 0);

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [
        ...Array.from({ length: firstDayIndex }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
    ];

    const selectedISO = value || '';

    const pickDay = (day) => {
        if (!day) return;
        const date = new Date(year, month, day);
        onChange({ target: { id, value: toISO(date) } });
        setOpen(false);
    };

    const isDisabled = (day) => {
        if (!day || !min) return false;
        return new Date(year, month, day) < min;
    };

    const changeMonth = (delta) => {
        setViewDate(new Date(year, month + delta, 1));
    };

    return (
        <div className={`w-full ${className}`} ref={wrapperRef}>
            {label && (
                <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-2">
                    {label}
                </label>
            )}
            <div className="relative">
                {icon && (
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 z-10">
                        {icon}
                    </div>
                )}
                <button
                    type="button"
                    id={id}
                    onClick={() => setOpen((prev) => !prev)}
                    className={`flex items-center w-full rounded-xl border bg-white ${icon ? 'pl-12' : 'pl-4'
                        } pr-4 py-3.5 text-sm text-left transition-all duration-200 hover:border-gray-300 ${open ? 'border-blue-500 ring-2 ring-blue-500' : 'border-gray-200'
                        }`}
                >
                    <span className={selectedISO ? 'text-gray-900 font-medium' : 'text-gray-400'}>
                        {selectedISO ? formatDisplay(selectedISO) : placeholder}
                    </span>
                </button>

                <AnimatePresence>
                    {open && (
                        <motion.div
                            initial={{ opacity: 0, y: -8, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8, scale: 0.97 }}
                            transition={{ duration: 0.18, ease: 'easeOut' }}
                            className="absolute z-30 mt-2 w-72 rounded-2xl border border-gray-100 bg-white shadow-xl p-4"
                        >
                            {/* Month nav */}
                            <div className="flex items-center justify-between mb-3">
                                <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => changeMonth(-1)}
                                    className="p-1.5 rounded-full hover:bg-blue-50 text-gray-500 hover:text-blue-600 transition-colors"
                                >
                                    <ChevronLeft size={18} />
                                </motion.button>
                                <AnimatePresence mode="wait">
                                    <motion.span
                                        key={`${year}-${month}`}
                                        initial={{ opacity: 0, y: -4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 4 }}
                                        transition={{ duration: 0.15 }}
                                        className="text-sm font-semibold text-gray-900"
                                    >
                                        {MONTH_LABELS[month]} {year}
                                    </motion.span>
                                </AnimatePresence>
                                <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => changeMonth(1)}
                                    className="p-1.5 rounded-full hover:bg-blue-50 text-gray-500 hover:text-blue-600 transition-colors"
                                >
                                    <ChevronRight size={18} />
                                </motion.button>
                            </div>

                            {/* Day labels */}
                            <div className="grid grid-cols-7 gap-1 mb-1">
                                {DAY_LABELS.map((d, i) => (
                                    <div key={i} className="text-center text-xs font-medium text-gray-400 py-1">
                                        {d}
                                    </div>
                                ))}
                            </div>

                            {/* Day cells */}
                            <motion.div
                                key={`${year}-${month}-grid`}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.15 }}
                                className="grid grid-cols-7 gap-1"
                            >
                                {cells.map((day, index) => {
                                    if (!day) return <div key={index} />;
                                    const iso = toISO(new Date(year, month, day));
                                    const selected = iso === selectedISO;
                                    const disabled = isDisabled(day);
                                    return (
                                        <motion.button
                                            key={index}
                                            type="button"
                                            disabled={disabled}
                                            whileHover={!disabled ? { scale: 1.12 } : {}}
                                            whileTap={!disabled ? { scale: 0.92 } : {}}
                                            onClick={() => pickDay(day)}
                                            className={`aspect-square w-9 rounded-full text-sm flex items-center justify-center transition-colors duration-150 ${selected
                                                    ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-200'
                                                    : disabled
                                                        ? 'text-gray-300 cursor-not-allowed'
                                                        : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600'
                                                }`}
                                        >
                                            {day}
                                        </motion.button>
                                    );
                                })}
                            </motion.div>

                            {/* Today shortcut */}
                            <div className="mt-3 pt-3 border-t border-gray-100 flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const now = new Date();
                                        if (now.getFullYear() !== year || now.getMonth() !== month) {
                                            setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
                                        } else {
                                            onChange({ target: { id, value: toISO(now) } });
                                            setOpen(false);
                                        }
                                    }}
                                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                                >
                                    <CalendarIcon size={12} /> Jump to today
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default AnimatedDatePicker;
