import db from '../db.js';

const NUMERIC = (v) => (v === null || v === undefined ? v : Number(v));

const sanitizePost = (post) => {
    if (!post) return null;
    return {
        id: NUMERIC(post.id),
        userId: NUMERIC(post.userId),
        userName: post.userName,
        userAvatar: post.userAvatar || null,
        imageUrl: post.imageUrl ?? '',
        videoUrl: post.videoUrl ?? '',
        mediaType: post.mediaType || (post.videoUrl ? 'video' : (post.imageUrl ? 'image' : 'text')),
        caption: post.caption,
        category: post.category || 'darshan',
        tags: Array.isArray(post.tags) ? post.tags : [],
        likes: Array.isArray(post.likes) ? post.likes.map(NUMERIC) : [],
        comments: Array.isArray(post.comments) ? post.comments : [],
        timestamp: post.timestamp,
    };
};

export const postsRepo = {
    async getAll() {
        const posts = await db.read('posts');
        const safe = posts.map(sanitizePost);
        return [...safe].sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
    },

    async insert(post) {
        const inserted = await db.insert('posts', { ...post });
        return sanitizePost(inserted);
    },

    async findById(postId) {
        const id = Number(postId);
        if (!Number.isFinite(id)) return null;
        const post = await db.findOne('posts', (p) => Number(p.id) === id);
        return sanitizePost(post);
    },

    async toggleLike(postId, userId) {
        const post = await this.findById(postId);
        if (!post) return null;
        const userIdNum = Number(userId);
        const likes = new Set((post.likes || []).map(NUMERIC));
        const liked = likes.has(userIdNum);
        if (liked) likes.delete(userIdNum); else likes.add(userIdNum);
        await db.update('posts', post.id, { likes: [...likes] });
        return { liked: !liked };
    },

    async addComment(postId, comment) {
        const post = await this.findById(postId);
        if (!post) return null;
        const comments = Array.isArray(post.comments) ? [...post.comments] : [];
        const newComment = {
            id: Date.now(),
            userId: Number(comment.userId),
            userName: comment.userName || 'Seeker',
            userAvatar: comment.userAvatar || null,
            text: comment.text,
            timestamp: new Date().toISOString()
        };
        comments.push(newComment);
        await db.update('posts', post.id, { comments });
        return newComment;
    },

    async delete(postId, userId, isAdmin = false) {
        const post = await this.findById(postId);
        if (!post) return false;
        if (!isAdmin && post.userId !== Number(userId)) {
            return false;
        }
        await db.delete('posts', post.id);
        return true;
    }
};
