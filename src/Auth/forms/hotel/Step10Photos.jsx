import React, { useRef } from 'react';
import { Upload, X, ImagePlus, Info } from 'lucide-react';

const Step10Photos = ({ data, errors, onChange }) => {
    const files = data.images || [];
    const inputRef = useRef(null);
    const [isDragging, setIsDragging] = React.useState(false);

    const addFiles = (newFiles) => {
        const combined = [...files, ...Array.from(newFiles)].slice(0, 20);
        onChange({ target: { name: 'images', value: combined } });
    };

    const removeFile = (index) => {
        const updated = files.filter((_, i) => i !== index);
        onChange({ target: { name: 'images', value: updated } });
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
    };

    const progress = Math.min(Math.round((files.length / 5) * 100), 100);

    return (
        <div className="w-full animate-fadeIn">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">What does your place look like?</h2>
                <p className="mt-1 text-sm text-gray-500">
                    Upload at least <strong>5 photos</strong> of your property. More photos = more bookings.
                </p>
            </div>

            {/* Upload zone */}
            <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className={`relative flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed cursor-pointer transition-all p-8 mb-5
                    ${isDragging
                        ? 'border-blue-500 bg-blue-50/80 scale-[1.01]'
                        : 'border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/40'
                    }`}
            >
                <input
                    ref={inputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => addFiles(e.target.files)}
                />
                <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center">
                    <Upload size={24} className="text-blue-500" />
                </div>
                <div className="text-center">
                    <p className="font-semibold text-slate-800">Drag & drop photos here</p>
                    <p className="text-sm text-slate-400 mt-1">or click to browse — JPG/PNG, max 47 MB each</p>
                </div>
                <div className="flex items-center gap-2 mt-1">
                    <ImagePlus size={14} className="text-blue-500" />
                    <span className="text-xs font-medium text-blue-600">{files.length}/5 minimum uploaded</span>
                </div>
            </div>

            {/* Progress bar */}
            {files.length > 0 && (
                <div className="mb-5">
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>Photo progress</span>
                        <span>{files.length} {files.length === 1 ? 'photo' : 'photos'}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Previews */}
            {files.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
                    {files.map((file, index) => (
                        <div key={index} className="relative group rounded-xl overflow-hidden aspect-video bg-slate-100">
                            <img
                                src={URL.createObjectURL(file)}
                                alt={`Upload ${index + 1}`}
                                className="w-full h-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); removeFile(index); }}
                                className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600"
                            >
                                <X size={12} />
                            </button>
                            {index === 0 && (
                                <div className="absolute bottom-1.5 left-1.5 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded-full">
                                    Main photo
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Tip */}
            <div className="flex items-start gap-3 bg-blue-50 rounded-2xl border border-blue-100 p-4">
                <Info size={16} className="text-blue-500 mt-0.5 shrink-0" />
                <div>
                    <p className="text-sm font-semibold text-slate-800 mb-1">No professional photos? No problem!</p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                        Smartphone photos work great. Make sure there's good lighting, the space is tidy, and shoot from corners to capture the full room.
                        Only use photos you own or have permission to use.
                    </p>
                </div>
            </div>

            {errors.images && (
                <p className="mt-3 text-xs text-red-500">{errors.images}</p>
            )}
        </div>
    );
};

export default Step10Photos;
