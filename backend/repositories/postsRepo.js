import db from '../db.js';

const NUMERIC = (v) => (v === null || v === undefined ? v : Number(v));

const sanitizePost = (post) => {
    if (!post) return null;
    return {
        id: NUMERIC(post.id),
        userId: NUMERIC(post.userId),
        userName: post.userName,
        imageUrl: post.imageUrl ?? '',
        caption: post.caption,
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
};
