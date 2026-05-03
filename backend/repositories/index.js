import db from '../db.js';

/**
 * Repository layer. All repos use the dual-driver `db` collection API
 * (read / find / findOne / insert / update / delete / write) so they work
 * identically in JSON-file mode (development) and PostgreSQL mode (production).
 *
 * Repos return camelCase records that match the shape consumed by the frontend.
 */

const NUMERIC = (v) => (v === null || v === undefined ? v : Number(v));

const sanitizeUser = (user) => {
    if (!user) return null;
    const { password: _, ...rest } = user;
    return {
        id: NUMERIC(rest.id),
        name: rest.name,
        email: rest.email,
        phone: rest.phone ?? '',
        role: rest.role || 'user',
        avatarUrl: rest.avatarUrl ?? '',
        bio: rest.bio ?? '',
        authProvider: rest.authProvider || 'local',
        following: Array.isArray(rest.following) ? rest.following.map(NUMERIC) : [],
        followers: Array.isArray(rest.followers) ? rest.followers.map(NUMERIC) : [],
        createdAt: rest.createdAt,
    };
};

export const usersRepo = {
    async findByEmail(email) {
        if (!email) return null;
        const target = String(email).trim().toLowerCase();
        const user = await db.findOne('users', (u) => (u.email || '').toLowerCase() === target);
        return sanitizeUser(user);
    },

    async findById(id) {
        const numericId = Number(id);
        if (!Number.isFinite(numericId)) return null;
        const user = await db.findOne('users', (u) => Number(u.id) === numericId);
        return sanitizeUser(user);
    },

    async insert(user) {
        const inserted = await db.insert('users', {
            ...user,
            email: user.email ? String(user.email).trim().toLowerCase() : user.email,
            following: user.following || [],
            followers: user.followers || [],
        });
        return sanitizeUser(inserted);
    },

    async updateById(id, updates) {
        const safeUpdates = { ...updates };
        // Never let callers mutate role/password through generic updateById
        delete safeUpdates.role;
        delete safeUpdates.password;
        delete safeUpdates.id;
        const updated = await db.update('users', id, safeUpdates);
        return sanitizeUser(updated);
    },

    async setRole(id, role) {
        const updated = await db.update('users', id, { role });
        return sanitizeUser(updated);
    },

    async deleteById(id) {
        return db.delete('users', id);
    },

    async toggleFollow(userId, targetId) {
        const userIdNum = Number(userId);
        const targetIdNum = Number(targetId);
        const [user, target] = await Promise.all([
            this.findById(userIdNum),
            this.findById(targetIdNum),
        ]);
        if (!user || !target) return null;

        const following = new Set((user.following || []).map(NUMERIC));
        const followers = new Set((target.followers || []).map(NUMERIC));
        const isFollowing = following.has(targetIdNum);
        if (isFollowing) {
            following.delete(targetIdNum);
            followers.delete(userIdNum);
        } else {
            following.add(targetIdNum);
            followers.add(userIdNum);
        }
        await db.update('users', userIdNum, { following: [...following] });
        await db.update('users', targetIdNum, { followers: [...followers] });
        return { isFollowing: !isFollowing };
    },

    async listAll() {
        const users = await db.read('users');
        return users.map(sanitizeUser);
    },
};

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

const sanitizeBooking = (booking) => {
    if (!booking) return null;
    return {
        id: NUMERIC(booking.id),
        userId: NUMERIC(booking.userId),
        userName: booking.userName,
        userEmail: booking.userEmail,
        type: booking.type,
        itemId: NUMERIC(booking.itemId),
        itemName: booking.itemName,
        cost: NUMERIC(booking.cost),
        bookingDate: booking.bookingDate,
        timeSlot: booking.timeSlot,
        details: booking.details,
        tierName: booking.tierName,
        duration: NUMERIC(booking.duration),
        status: booking.status,
        cancelledAt: booking.cancelledAt,
        cancelReason: booking.cancelReason,
        rescheduledAt: booking.rescheduledAt,
        timestamp: booking.timestamp,
    };
};

export const bookingsRepo = {
    async insert(booking) {
        const inserted = await db.insert('bookings', { ...booking });
        return sanitizeBooking(inserted);
    },

    async listByUserId(userId) {
        const id = Number(userId);
        const all = await db.read('bookings');
        return all
            .filter((b) => Number(b.userId) === id)
            .map(sanitizeBooking)
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    },

    async listAll() {
        const all = await db.read('bookings');
        return all.map(sanitizeBooking);
    },

    async findById(id) {
        const numericId = Number(id);
        if (!Number.isFinite(numericId)) return null;
        const booking = await db.findOne('bookings', (b) => Number(b.id) === numericId);
        return sanitizeBooking(booking);
    },

    async updateStatus(id, updates) {
        const updated = await db.update('bookings', id, updates);
        return sanitizeBooking(updated);
    },
};

export const activityRepo = {
    async insert(activity) {
        const item = {
            id: activity.id || Date.now(),
            type: activity.type || 'general',
            message: activity.message,
            userId: activity.userId ?? null,
            userName: activity.userName ?? null,
            timestamp: activity.timestamp || new Date().toISOString(),
            ...(activity.meta ? { meta: activity.meta } : {}),
        };
        return db.insert('activity_log', item);
    },

    async listAll() {
        const all = await db.read('activity_log');
        return [...all].sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
    },
};

export const prefsRepo = {
    async getByUserId(userId) {
        const id = Number(userId);
        const all = await db.read('user_preferences');
        const found = all.find((p) => Number(p.userId) === id);
        return found ? { id: found.id, userId: id, preferences: found.preferences || {} } : null;
    },

    async upsert(userId, preferences) {
        const id = Number(userId);
        const all = await db.read('user_preferences');
        const existing = all.find((p) => Number(p.userId) === id);
        if (existing) {
            const updated = await db.update('user_preferences', existing.id, { preferences });
            return { id: updated.id, userId: id, preferences: updated.preferences || {} };
        }
        const inserted = await db.insert('user_preferences', {
            userId: id,
            preferences: preferences || {},
        });
        return { id: inserted.id, userId: id, preferences: inserted.preferences || {} };
    },
};
