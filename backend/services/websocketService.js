/**
 * Real-time WebSocket Service — Production-Grade Event Mesh
 * 
 * Provides 0ms bidirectional messaging for Satsang Circles, mimicking
 * WhatsApp and Telegram infrastructure:
 * - Room-level pub/sub channels
 * - Real-time message broadcast
 * - Sacred reaction live syncing (🙏, 🕉️, 🪷, ❤️, 🌺)
 * - Live typing indicators ("Acharya is typing...")
 * - Real-time devotee presence counter
 */

import { WebSocketServer, WebSocket } from 'ws';
import jwt from 'jsonwebtoken';
import logger from '../logger.js';
import { chatService } from './chatService.js';
import { isTokenRevoked } from './authService.js';

let wss = null;
// Map: roomId -> Set<WebSocket client>
const roomSubscriptions = new Map();
// Map: ws client -> { userId, userName, avatarUrl, activeRoomId, isAlive }
const clientMeta = new Map();

function getClientsInRoom(roomId) {
    if (!roomSubscriptions.has(roomId)) {
        roomSubscriptions.set(roomId, new Set());
    }
    return roomSubscriptions.get(roomId);
}

function broadcastToRoom(roomId, event, senderWs = null) {
    const clients = getClientsInRoom(roomId);
    const payload = JSON.stringify(event);

    for (const client of clients) {
        if (client !== senderWs && client.readyState === WebSocket.OPEN) {
            try {
                client.send(payload);
            } catch (err) {
                logger.warn({ err: err.message }, 'Failed to send WS message to client');
            }
        }
    }
}

function verifyToken(token) {
    if (!token) return null;
    try {
        const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
        const user = jwt.verify(cleanToken, process.env.JWT_SECRET || 'your_jwt_secret_here', { algorithms: ['HS256'] });
        return user.jti && isTokenRevoked(user.jti) ? null : user;
    } catch {
        return null;
    }
}

export const websocketService = {
    init(httpServer) {
        if (wss) return wss;

        wss = new WebSocketServer({ server: httpServer, path: '/ws', maxPayload: 16 * 1024 });
        logger.info('🔱 Real-time Satsang WebSocket Server mounted on /ws');

        wss.on('connection', (ws, req) => {
            clientMeta.set(ws, { isAlive: true, activeRoomId: null, user: null });

            // Connection heartbeat
            ws.on('pong', () => {
                const meta = clientMeta.get(ws);
                if (meta) meta.isAlive = true;
            });

            ws.on('message', async (data) => {
                try {
                    const messageStr = data.toString();
                    const packet = JSON.parse(messageStr);
                    const meta = clientMeta.get(ws);
                    if (!meta) return;

                    switch (packet.type) {
                        case 'auth': {
                            const user = verifyToken(packet.token);
                            if (user) {
                                meta.user = user;
                                ws.send(JSON.stringify({ type: 'authenticated', user: { id: user.id, name: user.name } }));
                            } else {
                                ws.send(JSON.stringify({ type: 'auth_error', message: 'Invalid token' }));
                            }
                            break;
                        }

                        case 'join_room': {
                            const roomId = Number(packet.roomId);
                            if (!Number.isSafeInteger(roomId) || roomId < 1) return;
                            try {
                                await chatService.requirePublicRoom(roomId);
                            } catch {
                                if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'error', message: 'Circle is unavailable.' }));
                                return;
                            }
                            if (ws.readyState !== WebSocket.OPEN) return;

                            // Leave previous room if any
                            if (meta.activeRoomId && meta.activeRoomId !== roomId) {
                                getClientsInRoom(meta.activeRoomId).delete(ws);
                            }

                            meta.activeRoomId = roomId;
                            getClientsInRoom(roomId).add(ws);

                            // Broadcast presence count
                            const onlineCount = getClientsInRoom(roomId).size;
                            broadcastToRoom(roomId, {
                                type: 'presence_update',
                                roomId,
                                onlineCount
                            });

                            ws.send(JSON.stringify({
                                type: 'joined_room',
                                roomId,
                                onlineCount
                            }));
                            break;
                        }

                        case 'leave_room': {
                            const roomId = Number(packet.roomId);
                            if (Number.isFinite(roomId)) {
                                getClientsInRoom(roomId).delete(ws);
                                meta.activeRoomId = null;
                                broadcastToRoom(roomId, {
                                    type: 'presence_update',
                                    roomId,
                                    onlineCount: getClientsInRoom(roomId).size
                                });
                            }
                            break;
                        }

                        case 'chat_message': {
                            if (!meta.user) {
                                ws.send(JSON.stringify({ type: 'error', message: 'Authentication required to post messages.' }));
                                return;
                            }
                            const roomId = Number(packet.roomId);
                            const text = String(packet.text || '').trim();
                            if (!text || meta.activeRoomId !== roomId) return;

                            try {
                                const newMsg = await chatService.sendMessage(roomId, text, meta.user, packet.replyTo);
                                // Broadcast to EVERY client in room (including sender to confirm delivery)
                                const event = {
                                    type: 'new_message',
                                    roomId,
                                    message: newMsg
                                };
                                const clients = getClientsInRoom(roomId);
                                const payload = JSON.stringify(event);
                                for (const client of clients) {
                                    if (client.readyState === WebSocket.OPEN) {
                                        client.send(payload);
                                    }
                                }
                            } catch (error) {
                                ws.send(JSON.stringify({
                                    type: 'error',
                                    message: error.message || 'Failed to send message.'
                                }));
                            }
                            break;
                        }

                        case 'typing': {
                            if (!meta.user || !meta.activeRoomId) return;
                            broadcastToRoom(meta.activeRoomId, {
                                type: 'user_typing',
                                roomId: meta.activeRoomId,
                                userId: meta.user.id,
                                userName: meta.user.name,
                                isTyping: Boolean(packet.isTyping)
                            }, ws);
                            break;
                        }

                        case 'reaction': {
                            if (!meta.user) return;
                            const roomId = Number(packet.roomId);
                            const messageId = packet.messageId;
                            const emoji = packet.emoji;
                            if (meta.activeRoomId !== roomId) return;

                            try {
                                const updatedReactions = await chatService.toggleReaction(roomId, messageId, emoji, meta.user);
                                // Broadcast updated reactions to everyone in room
                                const event = {
                                    type: 'reaction_updated',
                                    roomId,
                                    messageId,
                                    reactions: updatedReactions
                                };
                                const clients = getClientsInRoom(roomId);
                                const payload = JSON.stringify(event);
                                for (const client of clients) {
                                    if (client.readyState === WebSocket.OPEN) {
                                        client.send(payload);
                                    }
                                }
                            } catch (err) {
                                ws.send(JSON.stringify({ type: 'error', message: err.message }));
                            }
                            break;
                        }

                        default:
                            break;
                    }
                } catch (err) {
                    logger.warn({ err: err.message }, 'Invalid WebSocket packet received');
                }
            });

            ws.on('close', () => {
                const meta = clientMeta.get(ws);
                if (meta && meta.activeRoomId) {
                    getClientsInRoom(meta.activeRoomId).delete(ws);
                    broadcastToRoom(meta.activeRoomId, {
                        type: 'presence_update',
                        roomId: meta.activeRoomId,
                        onlineCount: getClientsInRoom(meta.activeRoomId).size
                    });
                }
                clientMeta.delete(ws);
            });
        });

        // 30s heartbeat interval to terminate stale sockets
        const pingInterval = setInterval(() => {
            if (!wss) return;
            for (const ws of wss.clients) {
                const meta = clientMeta.get(ws);
                if (!meta || !meta.isAlive) {
                    ws.terminate();
                    continue;
                }
                meta.isAlive = false;
                ws.ping();
            }
        }, 30000);

        wss.on('close', () => {
            clearInterval(pingInterval);
            wss = null;
            roomSubscriptions.clear();
        });

        return wss;
    },

    publishRoomEvent(roomId, event) {
        broadcastToRoom(roomId, { ...event, roomId });
    },

    broadcastGlobal(event) {
        if (!wss) return;
        const payload = JSON.stringify(event);
        for (const client of wss.clients) {
            if (client.readyState === WebSocket.OPEN) {
                client.send(payload);
            }
        }
    }
};
