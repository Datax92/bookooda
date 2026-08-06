import React, { useRef } from 'react';
import { FiImage, FiUploadCloud, FiX, FiPlus } from 'react-icons/fi';

const Step5Images = ({ data, errors, onChange }) => {
    const inputRef = useRef();

    const handleFiles = (e) => {
        const files = Array.from(e.target.files);
        const remaining = 5 - data.carImages.length;
        const toAdd = files.slice(0, remaining).map(f => ({
            name: f.name,
            url: URL.createObjectURL(f),
            file: f,
            size: f.size,
        }));
        onChange('carImages', [...data.carImages, ...toAdd]);
        e.target.value = '';
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
        const remaining = 5 - data.carImages.length;
        const toAdd = files.slice(0, remaining).map(f => ({
            name: f.name,
            url: URL.createObjectURL(f),
            file: f,
            size: f.size,
        }));
        onChange('carImages', [...data.carImages, ...toAdd]);
    };

    const remove = (idx) => {
        onChange('carImages', data.carImages.filter((_, i) => i !== idx));
    };

    const formatBytes = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / 1048576).toFixed(1)} MB`;
    };

    return (
        <div className="animate-fadeIn">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-violet-50 flex items-center justify-center border border-violet-100 shadow-sm">
                    <FiImage className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                    <h2 className="text-xl font-black tracking-tight text-slate-900">Car Images</h2>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">Upload up to 5 high-quality photos to attract more bookings</p>
                </div>
                {data.carImages.length > 0 && (
                    <div className="ml-auto px-3 py-1 bg-violet-50 border border-violet-100 rounded-full shrink-0">
                        <span className="text-xs font-bold text-violet-600">{data.carImages.length} / 5</span>
                    </div>
                )}
            </div>

            {/* Drop zone */}
            {data.carImages.length < 5 && (
                <div
                    onDragOver={e => e.preventDefault()}
                    onDrop={handleDrop}
                    onClick={() => inputRef.current.click()}
                    className="group relative flex flex-col items-center justify-center gap-4 py-12 px-6 rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-blue-600 hover:bg-blue-50/30 cursor-pointer transition-all duration-300 mb-6"
                >
                    <div className="w-16 h-16 rounded-2xl bg-white border-2 border-slate-200 group-hover:border-blue-300 flex items-center justify-center shadow-sm transition-all duration-200 group-hover:scale-105">
                        <FiUploadCloud className="w-8 h-8 text-slate-400 group-hover:text-blue-600 transition-colors" />
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-bold text-slate-700 group-hover:text-blue-900">
                            Drop images here or <span className="text-blue-600 underline">browse</span>
                        </p>
                        <p className="text-xs text-slate-400 mt-1 font-medium">
                            PNG, JPG, WEBP · Max 5 photos · {5 - data.carImages.length} remaining
                        </p>
                    </div>
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleFiles}
                    />
                </div>
            )}

            {/* Preview header */}
            {data.carImages.length > 0 && (
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                            {data.carImages.length} / 5 Photos Uploaded
                        </p>
                        {data.carImages.length > 0 && (
                            <button
                                type="button"
                                onClick={() => onChange('carImages', [])}
                                className="text-xs font-bold text-red-500 hover:text-red-700 hover:underline transition-colors"
                            >
                                Remove all
                            </button>
                        )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {data.carImages.map((img, i) => (
                            <div key={i} className="group relative rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 aspect-[4/3]">
                                <img
                                    src={img.url}
                                    alt={img.name}
                                    className="w-full h-full object-cover"
                                />
                                {/* Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-3">
                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            onClick={() => remove(i)}
                                            className="w-8 h-8 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow transition-colors"
                                        >
                                            <FiX className="w-4 h-4 text-white" />
                                        </button>
                                    </div>
                                    <div>
                                        <p className="text-white text-xs font-semibold truncate">{img.name}</p>
                                        <p className="text-white/70 text-[10px]">{formatBytes(img.size)}</p>
                                    </div>
                                </div>
                                {/* Primary badge */}
                                {i === 0 && (
                                    <div className="absolute top-2 left-2 px-2 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full shadow">
                                        Cover
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Add more tile */}
                        {data.carImages.length < 5 && (
                            <button
                                type="button"
                                onClick={() => inputRef.current.click()}
                                className="aspect-[4/3] rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-blue-600 hover:bg-blue-50 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-blue-600 transition-all duration-200"
                            >
                                <FiPlus className="w-7 h-7" />
                                <span className="text-xs font-bold">Add Photo</span>
                            </button>
                        )}
                    </div>
                </div>
            )}

            {errors.carImages && (
                <p className="mt-4 text-sm text-red-500 font-bold text-center animate-pulse">
                    {errors.carImages}
                </p>
            )}
        </div>
    );
};

export default Step5Images;
