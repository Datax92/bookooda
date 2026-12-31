import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { searchCountries, findCountry } from '../../../data/countries';

// Country field: a click opens the full list, typing narrows it down.
// Pass `search` and `find` to use the same field for another list, such as cities.
// Calls onChange like an input does, with the country name as the value.
const CountrySelect = ({
    label,
    id,
    value,
    onChange,
    placeholder = 'Select or type a country',
    icon,
    className = '',
    search = searchCountries,
    find = findCountry,
    noMatch = 'No country found. Check the spelling.'
}) => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState(null); // null = nothing typed since opening
    const [active, setActive] = useState(-1);
    const listRef = useRef(null);
    const fieldRef = useRef(null);
    const listId = `${id}-list`;

    const results = useMemo(() => search(query), [search, query]);

    // Keep the highlighted country in view without scrolling the page.
    useEffect(() => {
        const list = listRef.current;
        const item = open && active >= 0 ? list?.children[active] : null;
        if (!item) return;
        if (item.offsetTop < list.scrollTop) {
            list.scrollTop = item.offsetTop;
        } else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) {
            list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
        }
    }, [open, active, results]);

    const setValue = (name) => {
        if (name !== value) onChange({ target: { id, value: name } });
    };

    const openList = () => {
        if (open) return;
        setQuery(null);
        setActive(search('').findIndex((c) => c.name === value));
        setOpen(true);
        // On phones, lift the field under the header so the list is not
        // hidden below the screen or behind the keyboard.
        if (window.innerWidth < 768) {
            const top = fieldRef.current.getBoundingClientRect().top;
            window.scrollBy({ top: top - 110, behavior: 'smooth' });
        }
    };

    const close = () => {
        setOpen(false);
        setQuery(null);
        setActive(-1);
    };

    const choose = (country) => {
        setValue(country.name);
        close();
    };

    const handleType = (e) => {
        setQuery(e.target.value);
        setActive(e.target.value.trim() ? 0 : -1);
        setOpen(true);
    };

    // Leaving the field: keep a fully typed country, clear an emptied field,
    // otherwise go back to what was chosen before.
    const handleBlur = () => {
        if (query !== null) {
            const typed = find(query);
            if (typed) setValue(typed.name);
            else if (!query.trim()) setValue('');
        }
        close();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (!open) return openList();
            const step = e.key === 'ArrowDown' ? 1 : -1;
            setActive((prev) => Math.min(Math.max(prev + step, 0), results.length - 1));
        } else if (e.key === 'Enter' && open) {
            e.preventDefault();
            if (results[active]) choose(results[active]);
        } else if (e.key === 'Escape' && open) {
            close();
        }
    };

    return (
        <div className={`w-full ${className}`}>
            {label && (
                <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-2">
                    {label}
                </label>
            )}
            <div className="relative" ref={fieldRef}>
                {icon && (
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                        {icon}
                    </div>
                )}
                <input
                    id={id}
                    type="text"
                    role="combobox"
                    aria-expanded={open}
                    aria-controls={listId}
                    aria-autocomplete="list"
                    aria-activedescendant={open && results[active] ? `${id}-${results[active].code}` : undefined}
                    autoComplete="off"
                    spellCheck={false}
                    value={query ?? value}
                    placeholder={placeholder}
                    onFocus={(e) => {
                        e.target.select();
                        openList();
                    }}
                    onClick={openList}
                    onChange={handleType}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    className={`block w-full rounded-xl border border-gray-200 bg-white ${icon ? 'pl-12' : 'pl-4'
                        } pr-11 py-3.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm hover:border-gray-300`}
                />
                <motion.span
                    animate={{ rotate: open ? 180 : 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-400"
                >
                    <ChevronDown size={18} />
                </motion.span>

                <AnimatePresence>
                    {open && (
                        <motion.div
                            initial={{ opacity: 0, y: -8, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8, scale: 0.98 }}
                            transition={{ duration: 0.16, ease: 'easeOut' }}
                            // Keeps the cursor in the field while the list is used.
                            onMouseDown={(e) => e.preventDefault()}
                            className="absolute z-30 mt-2 w-full rounded-xl border border-gray-100 bg-white shadow-xl overflow-hidden"
                        >
                            <ul ref={listRef} id={listId} role="listbox" className="relative max-h-64 overflow-auto py-1.5">
                                {results.map((country, index) => {
                                    const isSelected = country.name === value;
                                    return (
                                        <li
                                            key={country.code}
                                            id={`${id}-${country.code}`}
                                            role="option"
                                            aria-selected={isSelected}
                                            onClick={() => choose(country)}
                                            className={`flex items-center justify-between px-4 py-2.5 text-sm cursor-pointer transition-colors hover:bg-blue-50 ${index === active ? 'bg-blue-50' : ''
                                                } ${isSelected ? 'text-blue-600 font-semibold' : 'text-gray-700'}`}
                                        >
                                            <span>{country.name}</span>
                                            {isSelected && <Check size={16} className="text-blue-600 flex-shrink-0" />}
                                        </li>
                                    );
                                })}
                            </ul>
                            {results.length === 0 && (
                                <p className="px-4 pb-3 text-sm text-gray-500">{noMatch}</p>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default CountrySelect;
