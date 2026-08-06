import React, { useRef } from 'react';

// ─── Constants ────────────────────────────────────────────────────────────────
const ROOM_TYPES   = ['Single', 'Double', 'Suite', 'Deluxe'];
const BED_TYPES    = ['Single', 'Double', 'Queen', 'King'];
const FACILITIES   = ['WiFi', 'AC', 'TV', 'Mini Bar', 'Balcony', 'Room Service'];

const FACILITY_ICONS = {
    'WiFi':         '📶',
    'AC':           '❄️',
    'TV':           '📺',
    'Mini Bar':     '🍸',
    'Balcony':      '🌅',
    'Room Service': '🛎️',
};

const BLANK_ROOM = () => ({
    id:               Date.now() + Math.random(),
    roomType:         '',
    numberOfRooms:    '',
    maxGuests:        '',
    bedType:          '',
    roomSize:         '',
    pricePerNight:    '',
    discount:         '',
    breakfastIncluded: false,
    breakfastPrice:   '',
    freeCancellation: false,
    facilities:       [],
    images:           [],          // array of { name, url, file }
});

// ─── Helpers ─────────────────────────────────────────────────────────────────
const calcFinalPrice = (price, discount) => {
    const p = parseFloat(price);
    const d = parseFloat(discount);
    if (isNaN(p) || p < 0) return '—';
    const disc = isNaN(d) ? 0 : Math.min(100, Math.max(0, d));
    return (p - p * disc / 100).toFixed(2);
};

// ─── Small reusable field components ────────────────────────────────────────
const FieldLabel = ({ children, required }) => (
    <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">
        {children}{required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
);

const SelectField = ({ label, value, options, onChange, placeholder, required, error }) => (
    <div>
        <FieldLabel required={required}>{label}</FieldLabel>
        <select
            value={value}
            onChange={e => onChange(e.target.value)}
            className={`w-full text-sm rounded-xl border px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition
                ${error ? 'border-red-400 bg-red-50' : 'border-slate-200 hover:border-slate-300'}
            `}
        >
            <option value="">{placeholder}</option>
            {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
);

const NumberField = ({ label, value, onChange, placeholder, required, error, min, max, prefix }) => (
    <div>
        <FieldLabel required={required}>{label}</FieldLabel>
        <div className="relative">
            {prefix && (
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold pointer-events-none">
                    {prefix}
                </span>
            )}
            <input
                type="number"
                value={value}
                min={min}
                max={max}
                placeholder={placeholder}
                onChange={e => onChange(e.target.value)}
                className={`w-full text-sm rounded-xl border py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400 transition
                    ${prefix ? 'pl-7 pr-3' : 'px-3'}
                    ${error ? 'border-red-400 bg-red-50' : 'border-slate-200 hover:border-slate-300'}
                `}
            />
        </div>
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
);

const Toggle = ({ label, checked, onChange, color = 'blue' }) => {
    const colors = {
        blue:   'bg-blue-600',
        green:  'bg-emerald-500',
        violet: 'bg-violet-500',
    };
    return (
        <label className="flex items-center gap-2.5 cursor-pointer select-none group">
            <div
                onClick={() => onChange(!checked)}
                className={`relative w-10 h-5.5 rounded-full transition-all duration-200 shrink-0 mt-0.5
                    ${checked ? colors[color] : 'bg-slate-200 group-hover:bg-slate-300'}`}
                style={{ height: '22px' }}
            >
                <div className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 bg-white rounded-full shadow transition-all duration-200
                    ${checked ? 'translate-x-[18px]' : 'translate-x-0'}`}
                    style={{ width: '18px', height: '18px' }}
                />
            </div>
            <span className={`text-sm font-medium ${checked ? 'text-slate-800' : 'text-slate-500'}`}>{label}</span>
        </label>
    );
};

// ─── Facilities multi-select ───────────────────────────────────────────────────
const FacilitiesSelect = ({ value = [], onChange }) => {
    const toggle = (f) => {
        onChange(value.includes(f) ? value.filter(x => x !== f) : [...value, f]);
    };
    return (
        <div>
            <FieldLabel>Room Facilities</FieldLabel>
            <div className="flex flex-wrap gap-2">
                {FACILITIES.map(f => {
                    const on = value.includes(f);
                    return (
                        <button
                            key={f} type="button"
                            onClick={() => toggle(f)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-150
                                ${on
                                    ? 'bg-blue-100 border-blue-400 text-blue-800 shadow-sm'
                                    : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50'
                                }`}
                        >
                            <span>{FACILITY_ICONS[f]}</span>
                            {f}
                            {on && (
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3 text-blue-600">
                                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                                </svg>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

// ─── Image uploader ────────────────────────────────────────────────────────────
const ImageUploader = ({ images = [], onChange }) => {
    const inputRef = useRef();

    const handleFiles = (e) => {
        const files = Array.from(e.target.files);
        const remaining = 5 - images.length;
        const toAdd = files.slice(0, remaining).map(f => ({
            name: f.name,
            url:  URL.createObjectURL(f),
            file: f,
        }));
        onChange([...images, ...toAdd]);
        e.target.value = '';
    };

    const remove = (idx) => {
        const next = images.filter((_, i) => i !== idx);
        onChange(next);
    };

    return (
        <div>
            <FieldLabel>Room Images <span className="text-slate-400 font-normal normal-case">(max 5)</span></FieldLabel>
            <div className="flex flex-wrap gap-3">
                {images.map((img, i) => (
                    <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 shadow-sm group">
                        <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                        <button
                            type="button"
                            onClick={() => remove(i)}
                            className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-white">
                                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                            </svg>
                        </button>
                    </div>
                ))}
                {images.length < 5 && (
                    <button
                        type="button"
                        onClick={() => inputRef.current.click()}
                        className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50 flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-blue-500 transition-all"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        <span className="text-[10px] font-semibold">Add</span>
                    </button>
                )}
            </div>
            <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
        </div>
    );
};

// ─── Single Room Card ─────────────────────────────────────────────────────────
const RoomCard = ({ room, index, errors = {}, onChange, onDuplicate, onDelete, canDelete }) => {
    const e = errors[room.id] || {};
    const finalPrice = calcFinalPrice(room.pricePerNight, room.discount);

    const set = (field) => (val) => onChange(room.id, field, val);

    return (
        <div className="bg-white rounded-2xl border-2 border-slate-200 hover:border-slate-300 shadow-sm transition-all duration-200 overflow-hidden">
            {/* ── Card header ── */}
            <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm shrink-0">
                        {index + 1}
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-800">
                            {room.roomType ? `${room.roomType} Room` : 'New Room'}
                        </p>
                        {room.pricePerNight && (
                            <p className="text-xs text-slate-400 font-medium">
                                PKR {parseFloat(room.pricePerNight).toLocaleString()} / night
                                {room.discount ? ` · ${room.discount}% off` : ''}
                            </p>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => onDuplicate(room)}
                        title="Duplicate"
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-100 hover:text-blue-700 text-slate-500 flex items-center justify-center transition-all"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" />
                        </svg>
                    </button>
                    {canDelete && (
                        <button
                            type="button"
                            onClick={() => onDelete(room.id)}
                            title="Delete"
                            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-red-100 hover:text-red-600 text-slate-500 flex items-center justify-center transition-all"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            {/* ── Card body ── */}
            <div className="p-5 space-y-5">

                {/* Row 1 – Type, Count, Guests, Bed */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <SelectField
                        label="Room Type" required
                        value={room.roomType} options={ROOM_TYPES}
                        placeholder="Select type"
                        onChange={set('roomType')} error={e.roomType}
                    />
                    <NumberField
                        label="No. of Rooms" required placeholder="e.g. 10" min={1}
                        value={room.numberOfRooms}
                        onChange={set('numberOfRooms')} error={e.numberOfRooms}
                    />
                    <NumberField
                        label="Max Guests" required placeholder="e.g. 2" min={1}
                        value={room.maxGuests}
                        onChange={set('maxGuests')} error={e.maxGuests}
                    />
                    <SelectField
                        label="Bed Type"
                        value={room.bedType} options={BED_TYPES}
                        placeholder="Select bed"
                        onChange={set('bedType')}
                    />
                </div>

                {/* Row 2 – Size, Price, Discount, Final Price */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <NumberField
                        label="Room Size (sq ft)" placeholder="e.g. 350" min={0}
                        value={room.roomSize}
                        onChange={set('roomSize')}
                    />
                    <NumberField
                        label="Price / Night" required placeholder="5000" min={0} prefix="₨"
                        value={room.pricePerNight}
                        onChange={set('pricePerNight')} error={e.pricePerNight}
                    />
                    <NumberField
                        label="Discount (%)" placeholder="0" min={0} max={100}
                        value={room.discount}
                        onChange={set('discount')}
                    />
                    <div>
                        <FieldLabel>Final Price</FieldLabel>
                        <div className={`flex items-center h-[42px] px-3 rounded-xl border text-sm font-bold
                            ${room.pricePerNight
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}>
                            {room.pricePerNight ? `₨ ${parseFloat(finalPrice).toLocaleString()}` : '—'}
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="border-t border-dashed border-slate-200" />

                {/* Row 3 – Toggles */}
                <div className="flex flex-wrap gap-6">
                    <Toggle label="Breakfast Included" checked={room.breakfastIncluded} onChange={set('breakfastIncluded')} color="green" />
                    <Toggle label="Free Cancellation"  checked={room.freeCancellation}  onChange={set('freeCancellation')}  color="violet" />
                </div>

                {/* Conditional – Breakfast Price */}
                {room.breakfastIncluded && (
                    <div className="max-w-[200px]">
                        <NumberField
                            label="Breakfast Price" placeholder="500" min={0} prefix="₨"
                            value={room.breakfastPrice}
                            onChange={set('breakfastPrice')}
                        />
                    </div>
                )}

                {/* Row 4 – Facilities */}
                <FacilitiesSelect value={room.facilities} onChange={set('facilities')} />

                {/* Row 5 – Images */}
                <ImageUploader images={room.images} onChange={set('images')} />
            </div>
        </div>
    );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const Step4RoomTypes = ({ data, errors, onChange }) => {
    const rooms = data.roomTypes && data.roomTypes.length > 0
        ? data.roomTypes
        : [BLANK_ROOM()];

    const update = (updated) => {
        onChange({ target: { name: 'roomTypes', value: updated } });
    };

    const handleChange = (id, field, value) => {
        update(rooms.map(r => r.id === id ? { ...r, [field]: value } : r));
    };

    const addRoom = () => {
        update([...rooms, BLANK_ROOM()]);
        setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }), 50);
    };

    const duplicateRoom = (room) => {
        const clone = { ...room, id: Date.now() + Math.random(), images: [] };
        update([...rooms, clone]);
    };

    const deleteRoom = (id) => {
        update(rooms.filter(r => r.id !== id));
    };

    return (
        <div className="animate-fadeIn w-full">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Room Types</h2>
                    <p className="mt-1.5 text-sm text-slate-500">
                        Define each room category available at your property.
                    </p>
                </div>
                <span className="shrink-0 mt-1 inline-flex items-center px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                    {rooms.length} room{rooms.length !== 1 ? 's' : ''}
                </span>
            </div>

            {/* Cards */}
            <div className="space-y-4">
                {rooms.map((room, idx) => (
                    <RoomCard
                        key={room.id}
                        room={room}
                        index={idx}
                        errors={errors}
                        onChange={handleChange}
                        onDuplicate={duplicateRoom}
                        onDelete={deleteRoom}
                        canDelete={rooms.length > 1}
                    />
                ))}
            </div>

            {/* Add Room button */}
            <button
                type="button"
                onClick={addRoom}
                className="mt-4 w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-sm font-semibold text-slate-600 hover:border-blue-400 hover:bg-blue-50/60 hover:text-blue-700 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Add Another Room Type
            </button>

            {/* Global error */}
            {errors.roomTypes && (
                <p className="mt-3 text-sm text-red-500 font-medium text-center">{errors.roomTypes}</p>
            )}
        </div>
    );
};

export default Step4RoomTypes;
