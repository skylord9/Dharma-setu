import { randomInt } from 'node:crypto';
import db from '../db.js';

const byTime = (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
    || String(a.id).localeCompare(String(b.id));

export const chatsRepo = {
    // --- Satsang Rooms ---

    async getRooms() {
        return db.read('chat_rooms');
    },

    async createRoom(roomData) {
        const nextId = randomInt(2 ** 30) + 2 ** 30;
        const newRoom = {
            id: nextId,
            name: roomData.name,
            description: roomData.description,
            icon: roomData.icon || 'users-group',
            category: roomData.category || 'General',
            tags: Array.isArray(roomData.tags) ? roomData.tags : [],
            type: roomData.type || 'public',
            membersCount: 1,
            lastActive: 'Just now',
            createdBy: roomData.createdBy,
            createdAt: new Date().toISOString()
        };
        await db.insert('chat_rooms', newRoom);
        return newRoom;
    },

    // --- Satsang Messages ---

    async getMessagesByRoom(roomId, { before = null, limit = 50 } = {}) {
        const messages = (await db.read('satsang_messages'))
            .filter(message => Number(message.roomId) === Number(roomId)).sort(byTime);
        const cursor = before ? messages.findIndex(message => String(message.id) === String(before)) : messages.length;
        return cursor < 0 ? [] : messages.slice(Math.max(0, cursor - limit), cursor);
    },

    async getMessagesSince(roomId, lastId) {
        const messages = await db.read('satsang_messages');
        const ordered = messages.filter(message => Number(message.roomId) === Number(roomId)).sort(byTime);
        const cursor = ordered.findIndex(message => String(message.id) === String(lastId));
        return ordered.slice(cursor + 1, cursor + 101);
    },

    async getRoomMessageStats() {
        const stats = new Map();
        for (const message of await db.read('satsang_messages')) {
            const roomId = Number(message.roomId);
            const entry = stats.get(roomId);
            if (!entry) stats.set(roomId, { count: 1, latest: message });
            else {
                entry.count++;
                if (byTime(entry.latest, message) < 0) entry.latest = message;
            }
        }
        return stats;
    },

    async insertMessage(message) {
        return db.insert('satsang_messages', message);
    },

    async toggleReaction(roomId, messageId, emoji, userId) {
        const messages = await db.read('satsang_messages');
        const msg = messages.find(m => String(m.id) === String(messageId) && m.roomId === Number(roomId));
        if (!msg) return null;
        if (!msg.reactions) msg.reactions = {};
        if (!Array.isArray(msg.reactions[emoji])) msg.reactions[emoji] = [];

        const idx = msg.reactions[emoji].indexOf(userId);
        if (idx > -1) {
            msg.reactions[emoji].splice(idx, 1);
            if (msg.reactions[emoji].length === 0) delete msg.reactions[emoji];
        } else {
            msg.reactions[emoji].push(userId);
        }
        await db.update('satsang_messages', msg.id, { reactions: msg.reactions });
        return msg.reactions;
    },

    // --- AI Guru Chat History ---

    async getChatHistory(userId) {
        const id = Number(userId);
        const histories = await db.read('chat_history');
        const userHistory = histories.find((h) => Number(h.userId) === id);
        return userHistory ? userHistory.messages : [];
    },

    async saveChatHistory(userId, messages) {
        const id = Number(userId);
        let histories = await db.read('chat_history');
        const index = histories.findIndex((h) => Number(h.userId) === id);

        if (index > -1) {
            histories[index].messages = messages;
            histories[index].lastUpdated = new Date().toISOString();
        } else {
            histories.push({
                userId: id,
                messages,
                lastUpdated: new Date().toISOString(),
            });
        }

        await db.write('chat_history', histories);
    },

    // --- Bookmarks ---

    async getBookmarksByUserId(userId) {
        const id = Number(userId);
        const all = await db.read('bookmarks');
        return all.filter((b) => Number(b.userId) === id);
    },

    async insertBookmark(bookmark) {
        return db.insert('bookmarks', bookmark);
    },

    async deleteBookmark(bookmarkId, userId) {
        let bookmarks = await db.read('bookmarks');
        const index = bookmarks.findIndex(
            (b) => String(b.id) === String(bookmarkId) && String(b.userId) === String(userId)
        );
        if (index === -1) return null;
        bookmarks.splice(index, 1);
        await db.write('bookmarks', bookmarks);
        return true;
    },

    /**
     * Admin-aware bookmark deletion — allows admin to delete any bookmark.
     */
    async deleteBookmarkAdmin(bookmarkId) {
        let bookmarks = await db.read('bookmarks');
        const index = bookmarks.findIndex((b) => String(b.id) === String(bookmarkId));
        if (index === -1) return null;
        bookmarks.splice(index, 1);
        await db.write('bookmarks', bookmarks);
        return true;
    },
};
