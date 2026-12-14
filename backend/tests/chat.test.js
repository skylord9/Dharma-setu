import test from 'node:test';
import assert from 'node:assert/strict';
import { chatService } from '../services/chatService.js';
const createRoom = () => chatService.createRoom({ name: 'Test circle', description: 'A circle created by the test suite.' }, { id: 9001 });

test('Chat Service - Rooms & Messages Retrieval', async () => {
    const created = await createRoom();
    const rooms = (await chatService.getRooms()).filter(room => room.id === created.id);
    assert.ok(Array.isArray(rooms));
    assert.ok(rooms.length > 0, 'Should return non-empty rooms list');
    assert.ok(rooms[0].id, 'Room should have ID');
    assert.ok(typeof rooms[0].onlineCount === 'number');

    const firstRoomId = rooms[0].id;
    const messages = await chatService.getMessages(firstRoomId, { limit: 10 });
    assert.ok(Array.isArray(messages));
});

test('Chat Service - Message Sending & Validation', async () => {
    const { id: roomId } = await createRoom();
    const mockUser = { id: 9001, name: 'Chat Seeker', avatarUrl: null };

    // Valid message
    const msgText = 'Om Namah Shivaya - Test message ' + Date.now();
    const sentMsg = await chatService.sendMessage(roomId, msgText, mockUser);
    assert.ok(sentMsg);
    assert.equal(sentMsg.text, msgText);
    assert.equal(sentMsg.userId, mockUser.id);
    assert.equal(sentMsg.roomId, roomId);
    const next = await chatService.sendMessage(roomId, 'A second saved message', mockUser);
    assert.ok((await chatService.getNewMessages(roomId, String(sentMsg.id))).some(message => message.id === next.id));

    // Empty message validation
    await assert.rejects(
        async () => {
            await chatService.sendMessage(roomId, '   ', mockUser);
        },
        (err) => err.name === 'ValidationError' || err.statusCode === 400
    );

    // Oversized message validation (> 2000 chars)
    await assert.rejects(
        async () => {
            await chatService.sendMessage(roomId, 'A'.repeat(2001), mockUser);
        },
        (err) => err.name === 'ValidationError' || err.statusCode === 400
    );

    // Non-existent room sending validation
    await assert.rejects(
        async () => {
            await chatService.sendMessage(999999, 'Valid text', mockUser);
        },
        (err) => err.name === 'NotFoundError' || err.statusCode === 404
    );
});

test('Chat Service - Bookmarks Lifecycle & Authorization', async () => {
    const userId = 9002;
    const otherUser = { id: 9003, role: 'user' };
    const currentUser = { id: userId, role: 'user' };
    const adminUser = { id: 9999, role: 'admin' };

    // 1. Create Bookmark
    const bookmark = await chatService.createBookmark(userId, 'Vedic insight text', 'Avadhuta Gita Ch. 1');
    assert.ok(bookmark);
    assert.equal(bookmark.userId, userId);
    assert.equal(bookmark.text, 'Vedic insight text');

    // 2. Fetch Bookmarks
    const userBookmarks = await chatService.getBookmarks(userId, currentUser);
    assert.ok(Array.isArray(userBookmarks));
    assert.ok(userBookmarks.some(b => b.id === bookmark.id));

    // 3. Unauthorized access to bookmarks
    await assert.rejects(
        async () => {
            await chatService.getBookmarks(userId, otherUser);
        },
        (err) => err.name === 'AuthorizationError' || err.statusCode === 403
    );

    // 4. Admin access to bookmarks
    const adminFetch = await chatService.getBookmarks(userId, adminUser);
    assert.ok(Array.isArray(adminFetch));

    // 5. Delete Bookmark by owner
    const deleted = await chatService.deleteBookmark(bookmark.id, userId, false);
    assert.equal(deleted, true);

    // 6. Delete non-existent bookmark
    await assert.rejects(
        async () => {
            await chatService.deleteBookmark(bookmark.id, userId, false);
        },
        (err) => err.name === 'NotFoundError' || err.statusCode === 404
    );
});

test('Chat Service - History Authorization', async () => {
    const userId = 9004;
    const currentUser = { id: userId, role: 'user' };
    const otherUser = { id: 9005, role: 'user' };

    await chatService.saveChatHistory(userId, [{ role: 'user', content: 'Hari Om' }]);

    // User can access own history
    const history = await chatService.getChatHistory(userId, currentUser);
    assert.ok(Array.isArray(history));

    // Other user rejected
    await assert.rejects(
        async () => {
            await chatService.getChatHistory(userId, otherUser);
        },
        (err) => err.name === 'AuthorizationError' || err.statusCode === 403
    );
});
