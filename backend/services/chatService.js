import crypto from 'crypto';
import { chatsRepo } from '../repositories/index.js';
import {
    ValidationError,
    NotFoundError,
    AuthorizationError,
} from '../middleware/responseHandler.js';

// --- In-memory presence tracking ---
const roomPresence = new Map(); // roomId -> Map<userId, { user, lastSeen }>
const PRESENCE_TIMEOUT = 30000; // 30 seconds

function cleanStalePresence() {
    const now = Date.now();
    for (const [roomId, users] of roomPresence) {
        for (const [userId, entry] of users) {
            if (now - entry.lastSeen > PRESENCE_TIMEOUT) {
                users.delete(userId);
            }
        }
        if (users.size === 0) roomPresence.delete(roomId);
    }
}

function sanitizeText(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
}

import { moderationService } from './moderationService.js';

export const chatService = {
    // ==========================================
    // SATSANG COMMUNITY CHAT
    // ==========================================

    async requirePublicRoom(roomId) {
        const rooms = await chatsRepo.getRooms();
        const room = rooms.find(item => Number(item.id) === Number(roomId) && item.type !== 'private');
        if (!room) throw new NotFoundError('Chat room');
        return room;
    },

    async getRooms() {
        const rooms = (await chatsRepo.getRooms()).filter(room => room.type !== 'private');
        cleanStalePresence();

        // We need all messages for stats, so fetch from raw source
        const messageStats = await chatsRepo.getRoomMessageStats();

        return rooms.map((room) => {
            const stats = messageStats.get(Number(room.id));
            const lastMsg = stats?.latest;
            const presence = roomPresence.get(room.id);
            const onlineCount = presence ? presence.size : 0;

            let lastActive = room.lastActive || 'No messages yet';
            if (lastMsg) {
                const diff = Date.now() - new Date(lastMsg.timestamp).getTime();
                const mins = Math.floor(diff / 60000);
                if (mins < 1) lastActive = 'Just now';
                else if (mins < 60) lastActive = `${mins} min${mins > 1 ? 's' : ''} ago`;
                else if (mins < 1440) lastActive = `${Math.floor(mins / 60)} hr${Math.floor(mins / 60) > 1 ? 's' : ''} ago`;
                else lastActive = `${Math.floor(mins / 1440)} day${Math.floor(mins / 1440) > 1 ? 's' : ''} ago`;
            }

            return {
                ...room,
                lastActive,
                onlineCount,
                messageCount: stats?.count ?? 0,
            };
        });
    },

    async createRoom({ name, description, category, icon, tags, type }, user) {
        if (!name || typeof name !== 'string' || name.trim().length < 3) {
            throw new ValidationError('Circle name must be at least 3 characters long');
        }
        if (!description || typeof description !== 'string' || description.trim().length < 10) {
            throw new ValidationError('Circle description must be at least 10 characters long');
        }

        if (type === 'private') throw new ValidationError('Private circles are not available.');

        moderationService.assertClean(name, 'room');
        moderationService.assertClean(description, 'room');

        return chatsRepo.createRoom({
            name: sanitizeText(name.trim()),
            description: sanitizeText(description.trim()),
            category: category || 'General',
            icon: icon || 'users-group',
            tags: Array.isArray(tags) ? tags.map(t => String(t).trim().replace(/^#/, '')) : ['Dharma'],
            type: type || 'public',
            createdBy: user.id
        });
    },

    async getMessages(roomId, { before, limit }) {
        await this.requirePublicRoom(roomId);
        const parsedLimit = Math.max(1, Math.min(parseInt(limit, 10) || 50, 100));
        const parsedBefore = typeof before === 'string' ? before : null;
        return chatsRepo.getMessagesByRoom(roomId, { before: parsedBefore, limit: parsedLimit });
    },

    async sendMessage(roomId, text, user, replyTo = null) {
        if (!text || typeof text !== 'string' || text.trim().length === 0) {
            throw new ValidationError('Message text is required');
        }
        if (text.trim().length > 2000) {
            throw new ValidationError('Message too long (max 2000 characters)');
        }

        await this.requirePublicRoom(roomId);

        // Check content moderation
        moderationService.assertClean(text, 'chat');

        const newMessage = {
            id: crypto.randomInt(2 ** 46) + 2 ** 46,
            roomId,
            userId: user.id,
            userName: user.name || 'Seeker',
            userAvatar: user.avatarUrl || null,
            timestamp: new Date().toISOString(),
            text: sanitizeText(text.trim()),
            replyTo: replyTo && replyTo.text ? {
                id: replyTo.id,
                userName: replyTo.userName || 'Seeker',
                text: sanitizeText(String(replyTo.text).slice(0, 100))
            } : null,
            reactions: {}
        };

        await chatsRepo.insertMessage(newMessage);

        // Update presence
        if (!roomPresence.has(roomId)) roomPresence.set(roomId, new Map());
        roomPresence.get(roomId).set(user.id, {
            user: { id: user.id, name: user.name, avatarUrl: user.avatarUrl },
            lastSeen: Date.now(),
        });

        return newMessage;
    },

    async toggleReaction(roomId, messageId, emoji, user) {
        const allowedEmojis = ['🙏', '🕉️', '🪷', '❤️', '🌺', '🪔', '🚩', '🔱'];
        if (!allowedEmojis.includes(emoji)) {
            throw new ValidationError('Invalid reaction emoji');
        }
        await this.requirePublicRoom(roomId);
        const reactions = await chatsRepo.toggleReaction(roomId, messageId, emoji, user.id);
        if (!reactions) {
            throw new NotFoundError('Message');
        }
        return reactions;
    },

    heartbeat(roomId, user) {
        if (!roomPresence.has(roomId)) roomPresence.set(roomId, new Map());
        roomPresence.get(roomId).set(user.id, {
            user: { id: user.id, name: user.name, avatarUrl: user.avatarUrl },
            lastSeen: Date.now(),
        });

        cleanStalePresence();

        const presence = roomPresence.get(roomId);
        return presence ? Array.from(presence.values()).map((e) => e.user) : [];
    },

    leaveRoom(roomId, userId) {
        const presence = roomPresence.get(roomId);
        if (presence) presence.delete(userId);
    },

    async getNewMessages(roomId, lastId) {
        await this.requirePublicRoom(roomId);
        return chatsRepo.getMessagesSince(roomId, lastId);
    },

    // ==========================================
    // AI GURU CHAT HISTORY
    // ==========================================

    async getChatHistory(userId, currentUser) {
        if (currentUser.id !== userId && currentUser.role !== 'admin') {
            throw new AuthorizationError('Access denied');
        }
        return chatsRepo.getChatHistory(userId);
    },

    async saveChatHistory(userId, messages) {
        await chatsRepo.saveChatHistory(userId, messages);
    },

    // ==========================================
    // BOOKMARKS
    // ==========================================

    async getBookmarks(userId, currentUser) {
        if (currentUser.id !== userId && currentUser.role !== 'admin') {
            throw new AuthorizationError('Access denied');
        }
        return chatsRepo.getBookmarksByUserId(userId);
    },

    async createBookmark(userId, text, context) {
        const newBookmark = {
            id: crypto.randomUUID(),
            userId,
            text,
            context,
            timestamp: new Date().toISOString(),
        };
        await chatsRepo.insertBookmark(newBookmark);
        return newBookmark;
    },

    async deleteBookmark(bookmarkId, userId, isAdmin) {
        let result;
        if (isAdmin) {
            result = await chatsRepo.deleteBookmarkAdmin(bookmarkId);
        } else {
            result = await chatsRepo.deleteBookmark(bookmarkId, userId);
        }

        if (!result) {
            throw new NotFoundError('Bookmark');
        }
        return true;
    },
};
