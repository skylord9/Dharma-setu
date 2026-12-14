import express from 'express';
import joi from 'joi';
import { websocketService } from '../services/websocketService.js';
import { chatService } from '../services/chatService.js';
import { authenticate } from './middleware/auth.js';
import { standardResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';

const router = express.Router();

// --- Validation Schemas ---

const roomIdParamsSchema = joi.object({
    roomId: joi.number().integer().positive().required(),
});

const messagesSinceParamsSchema = joi.object({
    roomId: joi.number().integer().positive().required(),
    lastId: joi.string().max(64).required(),
});

const sendMessageSchema = joi.object({
    text: joi.string().trim().min(1).max(2000).required(),
    replyTo: joi.object({
        id: joi.alternatives().try(joi.string(), joi.number()).required(),
        userName: joi.string().allow('', null).optional(),
        text: joi.string().max(300).required()
    }).optional().allow(null)
});

const createRoomSchema = joi.object({
    name: joi.string().trim().min(3).max(60).required(),
    description: joi.string().trim().min(10).max(250).required(),
    category: joi.string().trim().max(30).optional(),
    icon: joi.string().trim().max(50).optional(),
    tags: joi.array().items(joi.string().trim().max(20)).optional(),
    type: joi.string().valid('public').optional()
});

const messageReactionParamsSchema = joi.object({
    roomId: joi.number().integer().positive().required(),
    messageId: joi.string().required()
});

const messageReactionBodySchema = joi.object({
    emoji: joi.string().valid('🙏', '🕉️', '🪷', '❤️', '🌺', '🪔', '🚩', '🔱').required()
});

const userIdParamsSchema = joi.object({
    userId: joi.number().integer().positive().required(),
});

const bookmarkIdParamsSchema = joi.object({
    id: joi.number().integer().positive().required(),
});

const saveHistorySchema = joi.object({
    messages: joi.array().required(),
});

const createBookmarkSchema = joi.object({
    text: joi.string().trim().min(1).max(5000).required(),
    context: joi.string().allow('', null),
});

// ==========================================
// SATSANG COMMUNITY CHAT
// ==========================================

// GET satsang rooms with live stats
router.get('/satsang/rooms', async (req, res, next) => {
    try {
        const rooms = await chatService.getRooms();
        return standardResponse(res, 200, rooms);
    } catch (error) {
        next(error);
    }
});

// POST create a new sacred circle
router.post('/satsang/rooms', authenticate, validateRequest(createRoomSchema), async (req, res, next) => {
    try {
        const room = await chatService.createRoom(req.body, req.user);
        return standardResponse(res, 201, room, 'Sacred Circle created');
    } catch (error) {
        next(error);
    }
});

// GET messages for a room (paginated)
router.get('/satsang/rooms/:roomId/messages', validateRequest(roomIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const roomId = parseInt(req.params.roomId);
        const messages = await chatService.getMessages(roomId, req.query);
        return standardResponse(res, 200, messages);
    } catch (error) {
        next(error);
    }
});

// POST a message in a room
router.post('/satsang/rooms/:roomId/messages', authenticate, validateRequest(roomIdParamsSchema, 'params'), validateRequest(sendMessageSchema), async (req, res, next) => {
    try {
        const roomId = parseInt(req.params.roomId);
        const message = await chatService.sendMessage(roomId, req.body.text, req.user, req.body.replyTo);
        websocketService.publishRoomEvent(roomId, { type: 'new_message', message });
        return standardResponse(res, 201, message, 'Message sent');
    } catch (error) {
        next(error);
    }
});

// POST toggle message reaction
router.post('/satsang/rooms/:roomId/messages/:messageId/react', authenticate, validateRequest(messageReactionParamsSchema, 'params'), validateRequest(messageReactionBodySchema), async (req, res, next) => {
    try {
        const roomId = parseInt(req.params.roomId);
        const reactions = await chatService.toggleReaction(roomId, req.params.messageId, req.body.emoji, req.user);
        websocketService.publishRoomEvent(roomId, { type: 'reaction_updated', messageId: req.params.messageId, reactions });
        return standardResponse(res, 200, reactions, 'Reaction updated');
    } catch (error) {
        next(error);
    }
});

// POST heartbeat / join room (presence tracking)
router.post('/satsang/rooms/:roomId/presence', authenticate, validateRequest(roomIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const roomId = parseInt(req.params.roomId);
        await chatService.requirePublicRoom(roomId);
        const onlineUsers = chatService.heartbeat(roomId, req.user);
        return standardResponse(res, 200, onlineUsers);
    } catch (error) {
        next(error);
    }
});

// DELETE presence (leave room)
router.delete('/satsang/rooms/:roomId/presence', authenticate, validateRequest(roomIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const roomId = parseInt(req.params.roomId);
        chatService.leaveRoom(roomId, req.user.id);
        return standardResponse(res, 200, null, 'Left room');
    } catch (error) {
        next(error);
    }
});

// GET new messages since a given message ID (polling)
router.get('/satsang/rooms/:roomId/messages/since/:lastId', validateRequest(messagesSinceParamsSchema, 'params'), async (req, res, next) => {
    try {
        const roomId = parseInt(req.params.roomId);
        const lastId = req.params.lastId;
        const messages = await chatService.getNewMessages(roomId, lastId);
        return standardResponse(res, 200, messages);
    } catch (error) {
        next(error);
    }
});

// ==========================================
// AI GURU CHAT - Personal Chat History
// ==========================================

// GET user chat history
router.get('/history/:userId', authenticate, validateRequest(userIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const userId = parseInt(req.params.userId);
        const messages = await chatService.getChatHistory(userId, req.user);
        return standardResponse(res, 200, messages);
    } catch (error) {
        next(error);
    }
});

// SAVE user chat history
router.post('/history', authenticate, validateRequest(saveHistorySchema), async (req, res, next) => {
    try {
        await chatService.saveChatHistory(req.user.id, req.body.messages);
        return standardResponse(res, 200, null, 'History saved successfully');
    } catch (error) {
        next(error);
    }
});

// ==========================================
// BOOKMARKS
// ==========================================

// GET saved insights (bookmarks)
router.get('/bookmarks/:userId', authenticate, validateRequest(userIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const userId = parseInt(req.params.userId);
        const bookmarks = await chatService.getBookmarks(userId, req.user);
        return standardResponse(res, 200, bookmarks);
    } catch (error) {
        next(error);
    }
});

// SAVE bookmark
router.post('/bookmarks', authenticate, validateRequest(createBookmarkSchema), async (req, res, next) => {
    try {
        const bookmark = await chatService.createBookmark(req.user.id, req.body.text, req.body.context);
        return standardResponse(res, 201, { bookmark }, 'Insight bookmarked successfully');
    } catch (error) {
        next(error);
    }
});

// DELETE bookmark
router.delete('/bookmarks/:id', authenticate, validateRequest(bookmarkIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const bookmarkId = parseInt(req.params.id);
        const isAdmin = req.user.role === 'admin';
        await chatService.deleteBookmark(bookmarkId, req.user.id, isAdmin);
        return standardResponse(res, 200, null, 'Bookmark removed');
    } catch (error) {
        next(error);
    }
});

export default router;
