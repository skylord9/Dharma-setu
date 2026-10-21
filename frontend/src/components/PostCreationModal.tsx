import React, { useState, useRef } from 'react';
import { I18nContent } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import * as api from '../services/apiService';
import { Icon } from './Icon';
import { ImageUpload } from './ImageUpload';

interface PostCreationModalProps {
    onClose: () => void;
    t: I18nContent;
    initialCategory?: 'darshan' | 'reels' | 'question' | 'discussion' | 'bhakti';
    onSuccess?: () => void;
}

export const PostCreationModal = ({ onClose, t, initialCategory = 'darshan', onSuccess }: PostCreationModalProps) => {
    const [category, setCategory] = useState<'darshan' | 'reels' | 'question' | 'discussion' | 'bhakti'>(initialCategory);
    const [mediaType, setMediaType] = useState<'image' | 'video' | 'text'>(
        initialCategory === 'reels' ? 'video' : (initialCategory === 'question' || initialCategory === 'discussion' ? 'text' : 'image')
    );
    const [caption, setCaption] = useState('');
    const [imageData, setImageData] = useState('');
    const [videoUrl, setVideoUrl] = useState('');
    const [tagInput, setTagInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [hasAgreedEtiquette, setHasAgreedEtiquette] = useState(true);

    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef);

    const handleCategoryChange = (cat: 'darshan' | 'reels' | 'question' | 'discussion' | 'bhakti') => {
        setCategory(cat);
        if (cat === 'reels') {
            setMediaType('video');
        } else if (cat === 'question' || cat === 'discussion') {
            setMediaType('text');
        } else {
            setMediaType('image');
        }
    };

    const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 25 * 1024 * 1024) {
            addToast('Video file size exceeds 25MB limit.', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setVideoUrl(reader.result);
                addToast('Video selected successfully!', 'success');
            }
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!caption.trim()) {
            addToast(category === 'question' ? 'Please describe your spiritual question.' : 'Please add a caption or devotional context.', 'error');
            return;
        }

        if (mediaType === 'image' && !imageData) {
            addToast('Please upload or select an image for your Darshan post.', 'error');
            return;
        }

        if (mediaType === 'video' && !videoUrl.trim()) {
            addToast('Please provide a video file or direct video URL for your Reel.', 'error');
            return;
        }

        if (!currentUser) {
            addToast('You must be logged in to share sacred posts.', 'error');
            return;
        }

        if (!hasAgreedEtiquette) {
            addToast('Please agree to the Sanatana Dharma community guidelines.', 'error');
            return;
        }

        const rawTags = tagInput
            .split(/[,#\s]+/)
            .map(t => t.trim().replace(/^#/, ''))
            .filter(t => t.length > 0);

        setIsLoading(true);
        try {
            await api.createPost({
                caption: caption.trim(),
                imageUrl: mediaType === 'image' ? imageData : undefined,
                videoUrl: mediaType === 'video' ? videoUrl.trim() : undefined,
                mediaType,
                category,
                tags: rawTags.length > 0 ? rawTags : [category === 'reels' ? 'Reel' : (category === 'question' ? 'Question' : 'Darshan')]
            }, currentUser);

            addToast(category === 'reels' ? 'Sacred Reel shared with the community!' : (category === 'question' ? 'Spiritual question posted!' : 'Darshan post shared successfully!'), 'success');
            if (onSuccess) onSuccess();
            onClose();
        } catch (error) {
            addToast(error instanceof Error ? error.message : 'Failed to publish post. Please verify content.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
            <div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="post-creation-title"
                className="bg-[#FFFDF9] rounded-3xl border border-[#E8DFC9] shadow-2xl w-full max-w-xl p-6 sm:p-7 relative max-h-[92vh] overflow-y-auto text-[#3B0F0F]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <header className="flex items-center justify-between pb-4 border-b border-[#E8DFC9] mb-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#6B1717]/10 flex items-center justify-center border border-[#6B1717]/20">
                            <Icon name="om" className="w-5 h-5 text-[#6B1717]" />
                        </div>
                        <div>
                            <h2 id="post-creation-title" className="text-xl font-serif font-bold text-[#3B0F0F] leading-tight">
                                {category === 'reels' ? 'Share Sacred Reel' : (category === 'question' ? 'Ask Spiritual Question' : 'Share Divine Darshan')}
                            </h2>
                            <p className="text-xs text-[#7A5B43]">Express, enlighten, and connect with fellow seekers</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="w-8 h-8 rounded-full bg-[#FAF5ED] hover:bg-[#F0E6D2] border border-[#E8DFC9] flex items-center justify-center text-[#7A5B43] hover:text-[#3B0F0F] transition-colors"
                    >
                        <Icon name="x" className="w-4 h-4" />
                    </button>
                </header>

                <form id="post-form" onSubmit={handleSubmit} className="space-y-5">
                    {/* Category Selection Tabs */}
                    <div>
                        <label className="block text-xs font-serif font-semibold text-[#7A5B43] mb-2 uppercase tracking-wider">
                            Choose Category & Format
                        </label>
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                            {[
                                { id: 'darshan', label: '🪷 Darshan', mode: 'image' },
                                { id: 'reels', label: '🎬 Reel / Video', mode: 'video' },
                                { id: 'question', label: '❓ Question', mode: 'text' },
                                { id: 'bhakti', label: '🌺 Bhakti', mode: 'image' },
                                { id: 'discussion', label: '📖 Discussion', mode: 'text' },
                            ].map(item => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => handleCategoryChange(item.id as any)}
                                    className={`py-2 px-2.5 rounded-xl text-xs font-serif font-semibold transition-all duration-300 text-center border cursor-pointer ${
                                        category === item.id
                                            ? 'bg-[#6B1717] text-white border-[#6B1717] shadow-sm'
                                            : 'bg-[#FAF5ED] text-[#5C3A21] border-[#E8DFC9] hover:border-[#D4AF37]'
                                    }`}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Media Input Area */}
                    {mediaType === 'image' && (
                        <div>
                            <label className="block text-xs font-serif font-semibold text-[#7A5B43] mb-2 uppercase tracking-wider">
                                Devotional Photo / Darshan Image
                            </label>
                            <div className="bg-[#FAF5ED] p-3 rounded-2xl border border-dashed border-[#D4AF37]/60">
                                <ImageUpload onImageUpload={setImageData} />
                            </div>
                        </div>
                    )}

                    {mediaType === 'video' && (
                        <div className="space-y-3">
                            <label className="block text-xs font-serif font-semibold text-[#7A5B43] mb-1 uppercase tracking-wider">
                                Sacred Reel / Video Source
                            </label>
                            <div className="bg-[#FAF5ED] p-4 rounded-2xl border border-[#E8DFC9] space-y-3">
                                <div>
                                    <span className="text-xs text-[#7A5B43] block mb-1 font-medium">Option 1: Upload Video (MP4 / WebM, max 25MB)</span>
                                    <input
                                        type="file"
                                        accept="video/*"
                                        onChange={handleVideoFileChange}
                                        className="w-full text-xs text-[#5C3A21] file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#6B1717] file:text-white hover:file:bg-[#851D1D] cursor-pointer"
                                    />
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex-1 h-[1px] bg-[#E8DFC9]" />
                                    <span className="text-[11px] text-[#8C6D53] uppercase font-semibold">OR</span>
                                    <div className="flex-1 h-[1px] bg-[#E8DFC9]" />
                                </div>
                                <div>
                                    <span className="text-xs text-[#7A5B43] block mb-1 font-medium">Option 2: Direct Video URL</span>
                                    <input
                                        type="url"
                                        value={videoUrl}
                                        onChange={(e) => setVideoUrl(e.target.value)}
                                        placeholder="https://example.com/aarti.mp4"
                                        className="w-full px-3.5 py-2 bg-white border border-[#E8DFC9] rounded-xl text-xs text-[#3B0F0F] placeholder:text-[#A89885] focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] outline-none"
                                    />
                                </div>
                                {videoUrl && (
                                    <div className="mt-2 rounded-xl overflow-hidden max-h-48 bg-black">
                                        <video src={videoUrl} controls className="w-full h-full max-h-48 object-contain" />
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Caption / Inquiry Text */}
                    <div>
                        <label className="block text-xs font-serif font-semibold text-[#7A5B43] mb-2 uppercase tracking-wider">
                            {category === 'question' ? 'Spiritual Question & Context' : 'Caption & Devotional Context'}
                        </label>
                        <textarea
                            value={caption}
                            onChange={(e) => setCaption(e.target.value)}
                            placeholder={
                                category === 'question'
                                    ? 'Ask with reverence: What scriptural or philosophical question would you like guidance on?'
                                    : 'Write an inspiring caption, chant, or describe the sacred atmosphere...'
                            }
                            className="w-full p-3.5 h-28 rounded-2xl border border-[#E8DFC9] bg-white focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] outline-none text-[#3B0F0F] text-sm leading-relaxed placeholder:text-[#A89885]"
                            rows={4}
                        />
                    </div>

                    {/* Tags */}
                    <div>
                        <label className="block text-xs font-serif font-semibold text-[#7A5B43] mb-1.5 uppercase tracking-wider">
                            Tags (e.g. Kashi, Kedarnath, Gita, Aarti)
                        </label>
                        <input
                            type="text"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            placeholder="Kashi, Mahadev, GangaAarti, JnanaYoga"
                            className="w-full px-3.5 py-2.5 bg-white border border-[#E8DFC9] rounded-xl text-sm text-[#3B0F0F] placeholder:text-[#A89885] focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] outline-none"
                        />
                    </div>

                    {/* Dharma Etiquette Checklist */}
                    <div className="p-3.5 bg-[#FAF5ED] rounded-2xl border border-[#E8DFC9] text-xs space-y-2">
                        <label className="flex items-start gap-2.5 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={hasAgreedEtiquette}
                                onChange={(e) => setHasAgreedEtiquette(e.target.checked)}
                                className="mt-0.5 rounded text-[#6B1717] focus:ring-[#6B1717]"
                            />
                            <span className="text-[#5C3A21] leading-relaxed">
                                <strong>Sanatana Dharma Guidelines:</strong> I affirm that this content embodies Satya (Truth) and Ahimsa (Respect). It contains no abusive words, disrespect, hate speech, or commercial spam.
                            </span>
                        </label>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8DFC9]">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-full text-xs font-serif font-semibold text-[#7A5B43] hover:bg-[#FAF5ED] border border-[#E8DFC9] transition-all cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading || !caption.trim()}
                            className="px-7 py-2.5 rounded-full text-xs font-serif font-bold text-white bg-[#6B1717] hover:bg-[#851D1D] shadow-md hover:shadow-lg disabled:opacity-40 transition-all cursor-pointer flex items-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <span className="animate-spin w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full" />
                                    <span>Publishing...</span>
                                </>
                            ) : (
                                <span>{category === 'question' ? 'Post Question' : 'Share to Community'}</span>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
