import React, { useState, useRef } from 'react';
import { Post, User, Comment as PostComment } from '../types';
import { useImageWithFallback } from '../hooks/useImageWithFallback';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { Icon } from './Icon';
import { useToast } from '../contexts/ToastContext';
import * as api from '../services/apiService';
import { templeAudio } from '../utils/templeAudio';

interface PostCardProps {
    post: Post;
    author?: User;
    currentUser: User | null;
    onToggleLike: (postId: number) => void;
    onViewProfile?: (user: User) => void;
    onViewImage?: (imageUrl: string, altText: string) => void;
    onPostUpdated?: (updatedPost: Post) => void;
    onDeletePost?: (postId: number) => void;
    onOpenLoginModal?: () => void;
}

export const PostCard = React.memo(({
    post,
    author,
    currentUser,
    onToggleLike,
    onViewProfile,
    onViewImage,
    onPostUpdated,
    onDeletePost,
    onOpenLoginModal
}: PostCardProps) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [showHeartAnim, setShowHeartAnim] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [isSubmittingComment, setIsSubmittingComment] = useState(false);
    const [localComments, setLocalComments] = useState<PostComment[]>(post.comments || []);

    const videoRef = useRef<HTMLVideoElement>(null);
    const { addToast } = useToast();

    const isLiked = currentUser ? (post.likes || []).includes(currentUser.id) : false;
    const isVideo = post.mediaType === 'video' || Boolean(post.videoUrl);
    const isTextOnly = post.mediaType === 'text' || (!isVideo && !post.imageUrl);

    const { imgSrc } = useImageWithFallback(post.imageUrl || '', PLACEHOLDER_IMAGE_URL, post.caption, 'general');

    const handleVideoClick = () => {
        if (!videoRef.current) return;
        if (videoRef.current.paused) {
            videoRef.current.play();
            setIsPlaying(true);
        } else {
            videoRef.current.pause();
            setIsPlaying(false);
        }
    };

    const toggleMute = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (videoRef.current) {
            videoRef.current.muted = !videoRef.current.muted;
            setIsMuted(videoRef.current.muted);
        }
    };

    const handleDoubleTap = () => {
        setShowHeartAnim(true);
        setTimeout(() => setShowHeartAnim(false), 800);
        if (!isLiked) {
            handleLike();
        }
    };

    const handleLike = () => {
        if (!currentUser) {
            if (onOpenLoginModal) onOpenLoginModal();
            else addToast('Please sign in to like this sacred post.', 'info');
            return;
        }
        templeAudio.playDiyaLight();
        onToggleLike(post.id);
    };

    const handleShare = async () => {
        const shareData = {
            title: 'Dharma Setu — Sacred Community',
            text: post.caption,
            url: window.location.href
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
                addToast('Shared successfully!', 'success');
                return;
            } catch {
                // User cancelled or unsupported
            }
        }

        try {
            await navigator.clipboard.writeText(`${window.location.origin}/#/satsang?post=${post.id}`);
            addToast('Link copied to clipboard! Share the darshan.', 'success');
        } catch {
            addToast('Could not copy link.', 'error');
        }
    };

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!commentText.trim()) return;

        if (!currentUser) {
            if (onOpenLoginModal) onOpenLoginModal();
            else addToast('Please sign in to join the discussion.', 'info');
            return;
        }

        const trimmed = commentText.trim();
        setIsSubmittingComment(true);

        // Optimistic comment
        const tempComment: PostComment = {
            id: Date.now(),
            userId: currentUser.id,
            userName: currentUser.name || 'Devotee',
            text: trimmed,
            timestamp: new Date().toISOString()
        };

        setLocalComments(prev => [...prev, tempComment]);
        setCommentText('');

        try {
            const added = await api.addPostComment(post.id, trimmed, currentUser.token || '');
            if (onPostUpdated) {
                onPostUpdated({
                    ...post,
                    comments: [...localComments, added]
                });
            }
            addToast('Comment shared!', 'success');
        } catch (err) {
            addToast(err instanceof Error ? err.message : 'Failed to post comment. Ensure respectful language.', 'error');
            // Revert
            setLocalComments(prev => prev.filter(c => c.id !== tempComment.id));
        } finally {
            setIsSubmittingComment(false);
        }
    };

    const timeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
        if (seconds < 60) return "Just now";
        const mins = Math.floor(seconds / 60);
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        return `${days}d ago`;
    };

    const authorName = author?.name || (post as any).userName || 'Devotee';
    const authorAvatar = author?.avatarUrl || (post as any).userAvatar || PLACEHOLDER_IMAGE_URL;

    const categoryBadge = {
        darshan: { label: '🪷 Darshan', bg: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
        reels: { label: '🎬 Sacred Reel', bg: 'bg-amber-50 text-amber-800 border-amber-200' },
        question: { label: '❓ Spiritual Q&A', bg: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
        discussion: { label: '📖 Discussion', bg: 'bg-purple-50 text-purple-800 border-purple-200' },
        bhakti: { label: '🌺 Bhakti', bg: 'bg-rose-50 text-rose-800 border-rose-200' },
    }[post.category || 'darshan'] || { label: '🪷 Darshan', bg: 'bg-amber-50 text-amber-800 border-amber-200' };

    return (
        <article className="bg-[#FFFDF9] rounded-3xl border border-[#E8DFC9] shadow-md overflow-hidden max-w-xl mx-auto transition-all duration-300 hover:border-[#D4AF37]/60 hover:shadow-lg">
            {/* Header: Author + Category */}
            <header className="flex items-center justify-between p-4 border-b border-[#F0E6D2]">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => author && onViewProfile && onViewProfile(author)}
                        className="relative focus:outline-none ring-2 ring-[#D4AF37]/50 rounded-full cursor-pointer hover:scale-105 transition-transform"
                    >
                        <img
                            src={authorAvatar}
                            alt={authorName}
                            className="w-10 h-10 rounded-full object-cover"
                        />
                    </button>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={() => author && onViewProfile && onViewProfile(author)}
                                className="font-serif font-bold text-sm text-[#3B0F0F] hover:text-[#6B1717] transition-colors cursor-pointer"
                            >
                                {authorName}
                            </button>
                            <span className="text-[10px] text-[#D4AF37]" title="Verified Seeker">🕉️</span>
                        </div>
                        <p className="text-[11px] text-[#8C6D53] font-medium">{timeAgo(post.timestamp)}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-serif font-bold px-2.5 py-1 rounded-full border ${categoryBadge.bg}`}>
                        {categoryBadge.label}
                    </span>
                    {currentUser && (currentUser.id === post.userId || currentUser.role === 'admin') && onDeletePost && (
                        <button
                            onClick={() => onDeletePost(post.id)}
                            className="p-1.5 text-[#8C6D53] hover:text-[#B91C1C] rounded-full hover:bg-red-50 transition-colors"
                            title="Delete Post"
                        >
                            <Icon name="trash" className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </header>

            {/* Media Content */}
            {isVideo ? (
                <div className="relative aspect-[4/5] sm:aspect-square bg-black group flex items-center justify-center overflow-hidden cursor-pointer" onClick={handleVideoClick}>
                    <video
                        ref={videoRef}
                        src={post.videoUrl}
                        playsInline
                        loop
                        muted={isMuted}
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                        className="w-full h-full object-cover"
                    />

                    {/* Play/Pause Overlay */}
                    {!isPlaying && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-2xs transition-opacity">
                            <div className="w-16 h-16 rounded-full bg-white/90 shadow-xl flex items-center justify-center pl-1 text-[#6B1717] hover:scale-110 transition-transform">
                                <Icon name="play" className="w-8 h-8" />
                            </div>
                        </div>
                    )}

                    {/* Mute button */}
                    <button
                        onClick={toggleMute}
                        className="absolute bottom-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors shadow-md z-10"
                        title={isMuted ? 'Unmute' : 'Mute'}
                    >
                        <Icon name={isMuted ? 'volume-off' : 'volume-on'} className="w-4 h-4" />
                    </button>

                    {/* Reel Pill */}
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs text-white text-[10px] font-serif font-bold tracking-wider flex items-center gap-1.5">
                        <Icon name="video" className="w-3 h-3 text-[#D4AF37]" />
                        <span>REEL</span>
                    </div>
                </div>
            ) : isTextOnly ? (
                /* Text / Inquiry Card (Q&A Style) */
                <div className="relative p-6 sm:p-8 bg-gradient-to-br from-[#FAF5ED] via-[#FFFDF9] to-[#F5ECE0] border-y border-[#E8DFC9] flex flex-col justify-center min-h-[220px]">
                    <div className="absolute top-3 left-3 text-4xl text-[#D4AF37]/30 font-serif select-none">“</div>
                    <div className="relative z-10">
                        <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#6B1717]/10 text-[#6B1717] text-[10px] font-serif font-bold uppercase tracking-widest mb-3">
                            {post.category === 'question' ? 'Spiritual Inquiry' : 'Satsang Contemplation'}
                        </span>
                        <p className="font-serif text-base sm:text-lg text-[#3B0F0F] leading-relaxed italic">
                            {post.caption}
                        </p>
                    </div>
                    <div className="absolute bottom-3 right-3 text-4xl text-[#D4AF37]/30 font-serif select-none rotate-180">“</div>
                </div>
            ) : (
                /* Image Card with Double-Tap to Like */
                <div
                    className="relative aspect-square bg-[#FAF5ED] group overflow-hidden select-none cursor-pointer"
                    onDoubleClick={handleDoubleTap}
                >
                    <img
                        src={imgSrc}
                        alt={post.caption}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />

                    {/* Double-tap animated heart */}
                    {showHeartAnim && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-ping">
                            <Icon name="heart" className="w-24 h-24 text-rose-500 fill-rose-500 drop-shadow-2xl" />
                        </div>
                    )}

                    {onViewImage && post.imageUrl && (
                        <button
                            onClick={() => onViewImage(post.imageUrl!, post.caption)}
                            aria-label="Zoom image"
                            className="absolute top-3 right-3 p-2 rounded-full bg-black/50 hover:bg-black/75 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        >
                            <Icon name="zoom-in" className="w-4 h-4" />
                        </button>
                    )}
                </div>
            )}

            {/* Action Bar (Instagram & Telegram style) */}
            <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-4">
                        {/* Like Button */}
                        <button
                            onClick={handleLike}
                            className="flex items-center gap-1.5 group cursor-pointer"
                            title={isLiked ? 'Unlike' : 'Give Devotional Love'}
                        >
                            <Icon
                                name="heart"
                                className={`w-6 h-6 transition-all duration-300 group-hover:scale-125 ${
                                    isLiked ? 'text-rose-600 fill-rose-500 scale-110' : 'text-[#7A5B43] hover:text-rose-500'
                                }`}
                            />
                            <span className="font-serif font-bold text-xs text-[#3B0F0F]">
                                {(post.likes || []).length}
                            </span>
                        </button>

                        {/* Comments Toggle */}
                        <button
                            onClick={() => setShowComments(!showComments)}
                            className="flex items-center gap-1.5 text-[#7A5B43] hover:text-[#6B1717] transition-colors cursor-pointer group"
                            title="Discuss & Answer"
                        >
                            <Icon name="chat" className="w-6 h-6 group-hover:scale-110 transition-transform" />
                            <span className="font-serif font-bold text-xs text-[#3B0F0F]">
                                {localComments.length}
                            </span>
                        </button>

                        {/* Share */}
                        <button
                            onClick={handleShare}
                            className="text-[#7A5B43] hover:text-[#6B1717] transition-colors cursor-pointer"
                            title="Share Sacred Post"
                        >
                            <Icon name="share" className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="text-xs text-[#D4AF37] font-serif font-bold tracking-widest">
                        ॐ नमः शिवाय
                    </div>
                </div>

                {/* Quick Devotional Chants Row */}
                <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar py-1 mb-2">
                    {['हर हर महादेव 🔱', 'जय श्री राम 🏹', 'जय जगन्नाथ 🪷', 'जय माता दी 🚩'].map(chant => (
                        <button
                            key={chant}
                            type="button"
                            onClick={() => {
                                setCommentText(chant);
                                setShowComments(true);
                                templeAudio.playDiyaLight();
                            }}
                            className="text-[10px] font-serif px-2.5 py-0.5 rounded-full bg-[#FAF5ED] hover:bg-[#6B1717] text-[#7A5B43] hover:text-white border border-[#E8DFC9] transition-all whitespace-nowrap cursor-pointer shadow-2xs"
                        >
                            {chant}
                        </button>
                    ))}
                </div>

                {/* Caption (only displayed here if not text-only card) */}
                {!isTextOnly && (
                    <div className="text-sm text-[#3B0F0F] leading-relaxed mb-2 font-serif">
                        <span className="font-bold mr-2 text-[#6B1717]">{authorName}</span>
                        <span>{post.caption}</span>
                    </div>
                )}

                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                        {post.tags.map(t => (
                            <span
                                key={t}
                                className="text-[11px] font-serif font-semibold text-[#6B1717] hover:underline cursor-pointer"
                            >
                                #{t}
                            </span>
                        ))}
                    </div>
                )}

                {/* Quick Comments Preview & Expand */}
                {localComments.length > 0 && !showComments && (
                    <button
                        onClick={() => setShowComments(true)}
                        className="text-xs text-[#8C6D53] hover:text-[#3B0F0F] font-serif font-medium mb-2 cursor-pointer"
                    >
                        View all {localComments.length} devotional {localComments.length === 1 ? 'response' : 'responses'}...
                    </button>
                )}

                {/* Expanded Comments Thread */}
                {showComments && (
                    <div className="mt-3 pt-3 border-t border-[#F0E6D2] space-y-2.5 animate-fade-in max-h-60 overflow-y-auto pr-1">
                        {localComments.length === 0 ? (
                            <p className="text-xs text-[#8C6D53] italic py-2">
                                No discussions yet. Be the first to share your wisdom!
                            </p>
                        ) : (
                            localComments.map((c) => (
                                <div key={c.id} className="text-xs bg-[#FAF5ED] p-2.5 rounded-xl border border-[#E8DFC9]">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-serif font-bold text-[#6B1717]">{c.userName}</span>
                                        <span className="text-[10px] text-[#A89885]">{timeAgo(c.timestamp)}</span>
                                    </div>
                                    <p className="text-[#3B0F0F] leading-relaxed font-sans">{c.text}</p>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Comment Input */}
                <form onSubmit={handleAddComment} className="mt-3 pt-2 border-t border-[#F0E6D2] flex items-center gap-2">
                    <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder={currentUser ? "Share your thoughts or answer with respect..." : "Sign in to join the discussion..."}
                        disabled={isSubmittingComment}
                        className="flex-grow px-3.5 py-2 bg-[#FAF5ED] border border-[#E8DFC9] rounded-full text-xs text-[#3B0F0F] placeholder:text-[#A89885] focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] outline-none"
                    />
                    <button
                        type="submit"
                        disabled={isSubmittingComment || !commentText.trim()}
                        className="px-4 py-2 bg-[#6B1717] hover:bg-[#851D1D] text-white rounded-full text-xs font-serif font-bold disabled:opacity-40 transition-all cursor-pointer shadow-sm"
                    >
                        {isSubmittingComment ? '...' : 'Reply'}
                    </button>
                </form>
            </div>
        </article>
    );
});
