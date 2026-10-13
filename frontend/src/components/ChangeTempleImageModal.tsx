import React, { useState, useRef, useEffect } from 'react';
import { Temple, Pooja, Yatra } from '../types';
import { Icon } from './Icon';
import { useToast } from '../contexts/ToastContext';
import * as api from '../services/apiService';

interface ChangeTempleImageModalProps {
    temple?: Temple;
    pooja?: Pooja;
    yatra?: Yatra;
    itemType?: 'temple' | 'pooja' | 'yatra';
    onClose: () => void;
    onSuccess?: (updated: any) => void;
}

const PRESET_TEMPLE_IMAGES = [
    {
        title: 'Golden Gopuram Sanctum',
        tag: 'Dravidian Splendor',
        url: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Holy Deepam & Aarti',
        tag: 'Divine Radiance',
        url: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Himalayan Mountain Shrine',
        tag: 'Uttarakhand Peaks',
        url: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Ancient Stone Carvings',
        tag: 'Vedic Architecture',
        url: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Sacred Ganga Ghat Twilight',
        tag: 'Varanasi Sanctum',
        url: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Ornate Rajagopuram Towers',
        tag: 'South Indian Heritage',
        url: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Golden Lotus Pond',
        tag: 'Purity & Calm',
        url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Sacred Temple Bell & Diya',
        tag: 'Temple Sanctuary',
        url: 'https://images.unsplash.com/photo-1599818816938-c64998399557?q=80&w=1200&auto=format&fit=crop'
    }
];

const PRESET_POOJA_IMAGES = [
    {
        title: 'Sacred Homa Fire',
        tag: 'Agni Kunda',
        url: 'https://images.unsplash.com/photo-1608889825205-eebdb9fc5806?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Maha Aarti & Deepam',
        tag: 'Evening Offering',
        url: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Rudrabhishekam Sanctum',
        tag: 'Holy Libations',
        url: 'https://images.unsplash.com/photo-1599818816938-c64998399557?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Pushpa Archana Flowers',
        tag: 'Devotional Garlands',
        url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Vedic Kalash & Coconut',
        tag: 'Mangala Sthapana',
        url: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Temple Bell Resonance',
        tag: 'Sacred Sound',
        url: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop'
    }
];

const PRESET_YATRA_IMAGES = [
    {
        title: 'Kedarnath Himalayas',
        tag: 'Devbhoomi Trail',
        url: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Ganga Ghat Varanasi',
        tag: 'Holy Ghats',
        url: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Rameswaram Corridor',
        tag: 'Pillar Sanctuary',
        url: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Sacred Holy Teertham',
        tag: 'Pilgrimage Waters',
        url: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Kailash Peak Radiance',
        tag: 'Divine Mountain',
        url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=1200&auto=format&fit=crop'
    }
];

export const ChangeTempleImageModal: React.FC<ChangeTempleImageModalProps> = ({
    temple,
    pooja,
    yatra,
    itemType,
    onClose,
    onSuccess
}) => {
    const activeType = itemType || (pooja ? 'pooja' : yatra ? 'yatra' : 'temple');
    const targetItem = (temple || pooja || yatra) as (Temple | Pooja | Yatra | undefined);
    const initialUrl = targetItem?.imageUrl || '';

    const itemName = targetItem?.name || (activeType === 'pooja' ? 'Sacred Pooja' : activeType === 'yatra' ? 'Sacred Pilgrimage' : 'Sacred Temple');
    const headerTitle = activeType === 'pooja' ? 'Change Pooja Photo' : activeType === 'yatra' ? 'Change Pilgrimage Photo' : 'Change Temple Photo';
    const subtitle = temple ? `${temple.location || 'Bharat'}`
        : pooja ? `Duration: ${pooja.duration || 'Daily'} • ₹${(pooja.cost || 0).toLocaleString()}`
        : yatra ? `Duration: ${yatra.durationDays ? `${yatra.durationDays} Days` : 'Sacred Pilgrimage'}`
        : 'Sanatana Dharma Sanctuary';
    const presetsList = activeType === 'pooja' ? PRESET_POOJA_IMAGES : activeType === 'yatra' ? PRESET_YATRA_IMAGES : PRESET_TEMPLE_IMAGES;

    const [activeTab, setActiveTab] = useState<'upload' | 'url' | 'presets'>('upload');
    const [imageUrlInput, setImageUrlInput] = useState(initialUrl);
    const [selectedImage, setSelectedImage] = useState(initialUrl);
    const [isSaving, setIsSaving] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { addToast } = useToast();

    // Close on Escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    // Handle File Compression & Reading
    const processFile = async (file: File) => {
        if (!file.type.startsWith('image/')) {
            addToast('Please select a valid image file (JPG, PNG, WebP).', 'error');
            return;
        }

        try {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                if (!result) return;

                // Create image element to compress if needed
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const maxDim = 1200;
                    let width = img.width;
                    let height = img.height;

                    if (width > maxDim || height > maxDim) {
                        if (width > height) {
                            height = Math.round((height * maxDim) / width);
                            width = maxDim;
                        } else {
                            width = Math.round((width * maxDim) / height);
                            height = maxDim;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                        ctx.drawImage(img, 0, 0, width, height);
                        const compressed = canvas.toDataURL('image/jpeg', 0.85);
                        setSelectedImage(compressed);
                        addToast('Image uploaded and optimized successfully!', 'success');
                    } else {
                        setSelectedImage(result);
                    }
                };
                img.src = result;
            };
            reader.readAsDataURL(file);
        } catch {
            addToast('Failed to process image file.', 'error');
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            processFile(file);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            processFile(file);
        }
    };

    const handleUrlApply = () => {
        const trimmed = imageUrlInput.trim();
        if (!trimmed) {
            addToast('Please enter an image URL.', 'error');
            return;
        }
        if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('data:image')) {
            addToast('Please enter a valid HTTP or HTTPS image URL.', 'error');
            return;
        }
        setSelectedImage(trimmed);
        addToast('Preview updated with your image URL!', 'info');
    };

    const handleSave = async () => {
        if (!selectedImage) {
            addToast('Please choose or upload an image first.', 'error');
            return;
        }

        setIsSaving(true);
        try {
            if (pooja) {
                const updated = await api.updatePoojaImage(pooja.id, selectedImage);
                addToast(`Photo updated successfully for ${pooja.name}!`, 'success');
                onSuccess?.(updated);
            } else if (yatra) {
                const updated = await api.updateYatraImage(yatra.id, selectedImage);
                addToast(`Photo updated successfully for ${yatra.name}!`, 'success');
                onSuccess?.(updated);
            } else if (temple) {
                const updated = await api.updateTempleImage(temple.id, selectedImage);
                addToast(`Photo updated successfully for ${temple.name}!`, 'success');
                onSuccess?.(updated);
            }
            onClose();
        } catch (err: any) {
            addToast(err.message || 'Failed to update photo.', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-image-title"
        >
            <div
                className="bg-[#FFFDF9] rounded-3xl border border-[#D4AF37]/40 shadow-2xl w-full max-w-2xl my-8 overflow-hidden relative"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-[#2D0B0E] via-[#6B1717] to-[#8B2500] px-6 py-5 text-white flex items-center justify-between border-b border-[#D4AF37]/30">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#FFE8A3]">
                            <Icon name="camera" className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 id="change-image-title" className="text-xl font-serif font-bold text-white tracking-wide">
                                {headerTitle}
                            </h2>
                            <p className="text-xs text-[#FFE8A3]/90 font-medium">
                                Customize image for <span className="font-semibold text-white">{itemName}</span> ({subtitle})
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-colors text-lg"
                        aria-label="Close"
                    >
                        &times;
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Mode Navigation Tabs */}
                    <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#F5EFE3] border border-[#EAE0CD]">
                        <button
                            type="button"
                            onClick={() => setActiveTab('upload')}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                                activeTab === 'upload'
                                    ? 'bg-[#6B1717] text-white shadow-sm'
                                    : 'text-[#4E2B1E] hover:text-[#6B1717] hover:bg-[#EAE0CD]/60'
                            }`}
                        >
                            <Icon name="upload" className="w-4 h-4" />
                            <span>Upload from Computer</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('url')}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                                activeTab === 'url'
                                    ? 'bg-[#6B1717] text-white shadow-sm'
                                    : 'text-[#4E2B1E] hover:text-[#6B1717] hover:bg-[#EAE0CD]/60'
                            }`}
                        >
                            <Icon name="globe" className="w-4 h-4" />
                            <span>Image Web Link (URL)</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('presets')}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                                activeTab === 'presets'
                                    ? 'bg-[#6B1717] text-white shadow-sm'
                                    : 'text-[#4E2B1E] hover:text-[#6B1717] hover:bg-[#EAE0CD]/60'
                            }`}
                        >
                            <Icon name="sparkles" className="w-4 h-4 text-amber-300" />
                            <span>Sacred Presets Gallery</span>
                        </button>
                    </div>

                    {/* Tab 1: Upload from Computer */}
                    {activeTab === 'upload' && (
                        <div className="space-y-3">
                            <div
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    setIsDragging(true);
                                }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                                    isDragging
                                        ? 'border-[#6B1717] bg-[#6B1717]/5 scale-[0.99]'
                                        : 'border-[#D4AF37]/60 hover:border-[#6B1717] bg-[#FAF5EC]/70 hover:bg-[#FAF5EC]'
                                }`}
                            >
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                />
                                <div className="w-12 h-12 rounded-full bg-amber-100 border border-[#D4AF37]/50 flex items-center justify-center text-[#8B2500] mx-auto mb-3">
                                    <Icon name="upload" className="w-6 h-6" />
                                </div>
                                <p className="font-serif font-bold text-sm text-[#2D0B0E]">
                                    Click to browse or drag & drop photo here
                                </p>
                                <p className="text-xs text-stone-500 mt-1">
                                    Supports high-resolution JPG, PNG, or WebP. Automatically optimized.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Tab 2: Paste URL */}
                    {activeTab === 'url' && (
                        <div className="space-y-3">
                            <label className="block text-xs font-bold text-[#2D0B0E] uppercase tracking-wider">
                                Paste Photo Web Link
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="url"
                                    value={imageUrlInput}
                                    onChange={(e) => setImageUrlInput(e.target.value)}
                                    placeholder="https://images.unsplash.com/photo-... or any image link"
                                    className="flex-1 px-4 py-2.5 rounded-xl border border-[#D4AF37]/50 bg-white text-xs text-[#2D0B0E] focus:outline-none focus:ring-2 focus:ring-[#8B2500]"
                                />
                                <button
                                    type="button"
                                    onClick={handleUrlApply}
                                    className="px-4 py-2.5 bg-[#6B1717] text-white rounded-xl text-xs font-bold hover:bg-[#8B2500] transition-colors shrink-0"
                                >
                                    Apply Preview
                                </button>
                            </div>
                            <p className="text-[11px] text-stone-500">
                                Tip: You can paste direct links from Unsplash, Wikimedia Commons, or any HTTPS image source.
                            </p>
                        </div>
                    )}

                    {/* Tab 3: Curated Sacred Presets */}
                    {activeTab === 'presets' && (
                        <div className="space-y-2">
                            <label className="block text-xs font-bold text-[#2D0B0E] uppercase tracking-wider mb-2">
                                Pick from Sacred Curated Presets
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto pr-1">
                                {presetsList.map((preset, idx) => {
                                    const isSelected = selectedImage === preset.url;
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => {
                                                setSelectedImage(preset.url);
                                                setImageUrlInput(preset.url);
                                            }}
                                            className={`group relative rounded-xl overflow-hidden border-2 text-left transition-all aspect-video ${
                                                isSelected
                                                    ? 'border-[#D4AF37] ring-2 ring-[#6B1717] scale-102 shadow-md'
                                                    : 'border-transparent hover:border-[#D4AF37]/70'
                                            }`}
                                        >
                                            <img
                                                src={preset.url}
                                                alt={preset.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-1.5">
                                                <span className="text-[10px] font-bold text-white truncate drop-shadow-sm">
                                                    {preset.title}
                                                </span>
                                                <span className="text-[8px] text-[#FFE8A3] truncate">
                                                    {preset.tag}
                                                </span>
                                            </div>
                                            {isSelected && (
                                                <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#D4AF37] text-[#120406] flex items-center justify-center text-[10px] font-bold">
                                                    ✓
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Live Preview Display */}
                    <div className="p-4 rounded-2xl bg-[#FAF5EC] border border-[#EAE0CD] flex flex-col sm:flex-row items-center gap-4">
                        <div className="w-full sm:w-44 h-28 rounded-xl overflow-hidden border border-[#D4AF37]/50 relative shrink-0 shadow-sm bg-stone-900">
                            {selectedImage ? (
                                <img
                                    src={selectedImage}
                                    alt="Selected preview"
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.onerror = null;
                                        target.src = initialUrl || 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?q=80&w=1200&auto=format&fit=crop';
                                    }}
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
                                    No Image Selected
                                </div>
                            )}
                            <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-black/70 text-[9px] uppercase font-bold text-amber-300">
                                Live Preview
                            </div>
                        </div>

                        <div className="space-y-1 text-center sm:text-left flex-1 min-w-0">
                            <span className="text-[10px] uppercase font-bold text-[#8B2500] tracking-wider">
                                Selected Image for {itemName}
                            </span>
                            <p className="text-xs font-semibold text-[#2D0B0E] truncate">
                                {subtitle}
                            </p>
                            <p className="text-[11px] text-stone-500 line-clamp-2">
                                Changes will be saved to the database and will update throughout the website immediately.
                            </p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#EAE0CD]">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-full border border-stone-300 text-stone-700 text-xs font-bold hover:bg-stone-100 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={isSaving || !selectedImage}
                            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#6B1717] via-[#8B2500] to-[#6B1717] hover:brightness-110 text-white text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
                        >
                            {isSaving ? (
                                <>
                                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    <span>Saving to Website...</span>
                                </>
                            ) : (
                                <>
                                    <Icon name="check" className="w-3.5 h-3.5" />
                                    <span>Save & Apply Image</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
