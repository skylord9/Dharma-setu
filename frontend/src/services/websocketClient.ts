/**
 * Real-time WebSocket Client — Zero-Latency Satsang Mesh
 * 
 * Implements WhatsApp & Telegram-grade real-time duplex communication:
 * - 0ms instant message delivery
 * - Instant sacred reactions (🙏, 🕉️, 🪷, ❤️, 🌺)
 * - Live typing indicators ("Venkat is typing...")
 * - Real-time devotee presence tracking
 * - Resilient auto-reconnect with exponential backoff
 */

import { ChatMessage } from '../types';

type MessageCallback = (msg: ChatMessage) => void;
type ReactionCallback = (messageId: number | string, reactions: Record<string, number[]>) => void;
type TypingCallback = (userId: number, userName: string, isTyping: boolean) => void;
type PresenceCallback = (onlineCount: number) => void;

class SatsangWebSocketClient {
    private ws: WebSocket | null = null;
    private token: string | null = null;
    private activeRoomId: number | null = null;
    private reconnectTimeout: any = null;
    private isManuallyClosed = false;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 10;

    // Listeners
    private messageListeners: Set<MessageCallback> = new Set();
    private reactionListeners: Set<ReactionCallback> = new Set();
    private typingListeners: Set<TypingCallback> = new Set();
    private presenceListeners: Set<PresenceCallback> = new Set();

    private getWsUrl(): string {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        // In local development with Vite dev server (e.g. port 3000 or 5173), connect directly to backend or use Vite proxy
        const isDev = window.location.port === '3000' || window.location.port === '5173';
        const host = isDev ? `${window.location.hostname}:5000` : window.location.host;
        return `${protocol}//${host}/ws`;
    }

    public connect(token?: string) {
        if (token) this.token = token;
        if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
            return;
        }

        this.isManuallyClosed = false;

        try {
            const url = this.getWsUrl();
            this.ws = new WebSocket(url);

            this.ws.onopen = () => {
                this.reconnectAttempts = 0;
                if (this.token) {
                    this.send({ type: 'auth', token: this.token });
                }
                if (this.activeRoomId) {
                    this.send({ type: 'join_room', roomId: this.activeRoomId });
                }
            };

            this.ws.onmessage = (event) => {
                try {
                    const packet = JSON.parse(event.data);
                    this.handlePacket(packet);
                } catch {
                    // Ignore malformed packets
                }
            };

            this.ws.onclose = () => {
                if (!this.isManuallyClosed) {
                    this.scheduleReconnect();
                }
            };

            this.ws.onerror = () => {
                // Sockets close gracefully, handled by onclose
            };
        } catch {
            this.scheduleReconnect();
        }
    }

    private scheduleReconnect() {
        if (this.reconnectTimeout || this.reconnectAttempts >= this.maxReconnectAttempts) return;
        const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), 10000);
        this.reconnectAttempts++;
        this.reconnectTimeout = setTimeout(() => {
            this.reconnectTimeout = null;
            this.connect();
        }, delay);
    }

    private handlePacket(packet: any) {
        switch (packet.type) {
            case 'new_message':
                if (packet.message) {
                    this.messageListeners.forEach(cb => cb(packet.message));
                }
                break;
            case 'reaction_updated':
                if (packet.messageId && packet.reactions) {
                    this.reactionListeners.forEach(cb => cb(packet.messageId, packet.reactions));
                }
                break;
            case 'user_typing':
                this.typingListeners.forEach(cb => cb(packet.userId, packet.userName, packet.isTyping));
                break;
            case 'presence_update':
            case 'joined_room':
                if (typeof packet.onlineCount === 'number') {
                    this.presenceListeners.forEach(cb => cb(packet.onlineCount));
                }
                break;
            default:
                break;
        }
    }

    public joinRoom(roomId: number) {
        this.activeRoomId = roomId;
        this.connect();
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.send({ type: 'join_room', roomId });
        }
    }

    public leaveRoom(roomId: number) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.send({ type: 'leave_room', roomId });
        }
        if (this.activeRoomId === roomId) {
            this.activeRoomId = null;
        }
    }

    public sendMessage(roomId: number, text: string, replyTo?: any) {
        this.send({
            type: 'chat_message',
            roomId,
            text,
            replyTo: replyTo || undefined
        });
    }

    public toggleReaction(roomId: number, messageId: number | string, emoji: string) {
        this.send({
            type: 'reaction',
            roomId,
            messageId,
            emoji
        });
    }

    public sendTyping(isTyping: boolean) {
        if (!this.activeRoomId) return;
        this.send({
            type: 'typing',
            isTyping
        });
    }

    private send(data: any) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(data));
        }
    }

    // Event Subscriptions
    public onMessage(cb: MessageCallback) {
        this.messageListeners.add(cb);
        return () => this.messageListeners.delete(cb);
    }

    public onReaction(cb: ReactionCallback) {
        this.reactionListeners.add(cb);
        return () => this.reactionListeners.delete(cb);
    }

    public onTyping(cb: TypingCallback) {
        this.typingListeners.add(cb);
        return () => this.typingListeners.delete(cb);
    }

    public onPresence(cb: PresenceCallback) {
        this.presenceListeners.add(cb);
        return () => this.presenceListeners.delete(cb);
    }

    public isConnected(): boolean {
        return Boolean(this.ws && this.ws.readyState === WebSocket.OPEN);
    }

    public disconnect() {
        this.isManuallyClosed = true;
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
            this.reconnectTimeout = null;
        }
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }
}

export const wsClient = new SatsangWebSocketClient();
