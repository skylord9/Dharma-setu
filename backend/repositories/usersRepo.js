import db from '../db.js';

const NUMERIC = (v) => (v === null || v === undefined ? v : Number(v));

const sanitizeUser = (user) => {
    if (!user) return null;
    const { password: _, mfaSecret: __, ...rest } = user;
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
        mfaEnabled: Boolean(rest.mfaEnabled),
        passwordChangedAt: rest.passwordChangedAt || null,
        createdAt: rest.createdAt,
    };
};

/**
 * Returns the raw user record WITH the password hash and MFA secret.
 * Only authService should ever use this — everywhere else should call
 * the sanitizing findByEmail / findById.
 */
const toRawUser = (user) => {
    if (!user) return null;
    return {
        id: NUMERIC(user.id),
        name: user.name,
        email: user.email,
        password: user.password,
        phone: user.phone ?? '',
        role: user.role || 'user',
        avatarUrl: user.avatarUrl ?? '',
        bio: user.bio ?? '',
        authProvider: user.authProvider || 'local',
        following: Array.isArray(user.following) ? user.following.map(NUMERIC) : [],
        followers: Array.isArray(user.followers) ? user.followers.map(NUMERIC) : [],
        mfaEnabled: Boolean(user.mfaEnabled),
        mfaSecret: user.mfaSecret || null,
        passwordChangedAt: user.passwordChangedAt || null,
        createdAt: user.createdAt,
    };
};

export const usersRepo = {
    // --- Safe (password-stripped) lookups ---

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

    // --- Unsafe (password-included) lookups for auth only ---

    async findByEmailWithPassword(email) {
        if (!email) return null;
        const target = String(email).trim().toLowerCase();
        const user = await db.findOne('users', (u) => (u.email || '').toLowerCase() === target);
        return toRawUser(user);
    },

    async findByIdWithPassword(id) {
        const numericId = Number(id);
        if (!Number.isFinite(numericId)) return null;
        const user = await db.findOne('users', (u) => Number(u.id) === numericId);
        return toRawUser(user);
    },

    // --- Mutations ---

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

    async setPassword(id, hashedPassword) {
        const updated = await db.update('users', id, { password: hashedPassword });
        return sanitizeUser(updated);
    },

    async update(id, updates) {
        const updated = await db.update('users', id, updates);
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
