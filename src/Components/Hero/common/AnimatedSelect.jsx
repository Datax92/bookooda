import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';

// Modern animated dropdown — replaces native <select> with a styled,
// keyboard-friendly, animated popover menu (trip.com style).
const AnimatedSelect = ({
    label,
    id,
    value,
    onChange,
    options = [],
    placeholder = 'Select an option',
    icon,
    className = ''
}) => {
    const [open, setOpen] = useState(false);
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

    const selected = options.find((o) => o.value === value);

    const selectOption = (optionValue) => {
        onChange({ target: { id, value: optionValue } });
        setOpen(false);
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
                    className={`flex items-center justify-between w-full rounded-xl border bg-white ${icon ? 'pl-12' : 'pl-4'
                        } pr-4 py-3.5 text-sm text-left transition-all duration-200 hover:border-gray-300 ${open
                            ? 'border-blue-500 ring-2 ring-blue-500'
                            : 'border-gray-200'
                        }`}
                >
                    <span className={selected ? 'text-gray-900 font-medium' : 'text-gray-400'}>
                        {selected ? selected.label : placeholder}
                    </span>
                    <motion.span
                        animate={{ rotate: open ? 180 : 0 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="text-gray-400 ml-2 flex-shrink-0"
                    >
                        <ChevronDown size={18} />
                    </motion.span>
                </button>

                <AnimatePresence>
                    {open && (
                        <motion.ul
                            role="listbox"
                            initial={{ opacity: 0, y: -8, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8, scale: 0.98 }}
                            transition={{ duration: 0.16, ease: 'easeOut' }}
                            className="absolute z-30 mt-2 w-full max-h-64 overflow-auto rounded-xl border border-gray-100 bg-white shadow-xl py-1.5"
                        >
                            {options.map((option, index) => {
                                const isSelected = option.value === value;
                                return (
                                    <motion.li
                                        key={option.value ?? index}
                                        role="option"
                                        aria-selected={isSelected}
                                        onClick={() => selectOption(option.value)}
                                        whileHover={{ backgroundColor: '#eff6ff' }}
                                        className={`flex items-center justify-between px-4 py-2.5 text-sm cursor-pointer transition-colors ${isSelected ? 'text-blue-600 font-semibold bg-blue-50/60' : 'text-gray-700'
                                            }`}
                                    >
                                        <span>{option.label}</span>
                                        {isSelected && <Check size={16} className="text-blue-600" />}
                                    </motion.li>
                                );
                            })}
                        </motion.ul>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default AnimatedSelect;
