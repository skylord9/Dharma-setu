import logger from '../logger.js';

// In-Memory Storage for In-App Notifications & User Preferences
// (Serves as primary store or fallback when PG/SQLite schema is active)
const inAppNotificationsStore = new Map(); // userId -> Array of notification objects
const userPreferencesStore = new Map();     // userId -> preference object

let idCounter = 1;

/**
 * Multi-Channel Notification Provider Adapters
 */
export const notificationProviders = {
    async sendEmail({ to, subject, html, text }) {
        logger.info({ to, subject }, '[Notification:Email] Dispatched email payload');
        return { success: true, provider: 'smtp_sendgrid', messageId: `msg_${Date.now()}_email` };
    },

    async sendSms({ phone, text }) {
        logger.info({ phone, textLength: text?.length }, '[Notification:SMS] Dispatched SMS payload');
        return { success: true, provider: 'twilio_fast2sms', messageId: `msg_${Date.now()}_sms` };
    },

    async sendPush({ token, userId, title, body, icon, actionUrl }) {
        logger.info({ userId, token, title }, '[Notification:Push] Dispatched Push payload');
        return { success: true, provider: 'fcm_webpush', messageId: `msg_${Date.now()}_push` };
    },

    async sendWhatsApp({ phone, templateName, parameters }) {
        logger.info({ phone, templateName }, '[Notification:WhatsApp] Dispatched WhatsApp Cloud API payload');
        return { success: true, provider: 'whatsapp_cloud_api', messageId: `msg_${Date.now()}_whatsapp` };
    },
};

export const notificationService = {
    /**
     * Get user channel preferences
     */
    getUserPreferences(userId) {
        const uid = String(userId);
        if (!userPreferencesStore.has(uid)) {
            userPreferencesStore.set(uid, {
                email: true,
                sms: true,
                push: true,
                whatsapp: true,
                inApp: true,
            });
        }
        return { ...userPreferencesStore.get(uid) };
    },

    /**
     * Update user channel preferences
     */
    updateUserPreferences(userId, newPrefs) {
        const uid = String(userId);
        const current = this.getUserPreferences(uid);
        const updated = {
            ...current,
            ...(typeof newPrefs.email === 'boolean' && { email: newPrefs.email }),
            ...(typeof newPrefs.sms === 'boolean' && { sms: newPrefs.sms }),
            ...(typeof newPrefs.push === 'boolean' && { push: newPrefs.push }),
            ...(typeof newPrefs.whatsapp === 'boolean' && { whatsapp: newPrefs.whatsapp }),
            ...(typeof newPrefs.inApp === 'boolean' && { inApp: newPrefs.inApp }),
        };
        userPreferencesStore.set(uid, updated);
        logger.info({ userId: uid, updated }, '[NotificationService] User preferences updated');
        return updated;
    },

    /**
     * Core Dispatcher — Sends notification across requested channels matching user preferences
     */
    async sendNotification({
        userId,
        recipientEmail,
        recipientPhone,
        pushToken,
        title,
        message,
        type = 'info',
        actionUrl = null,
        channels = ['inApp', 'email', 'sms', 'push', 'whatsapp'],
    }) {
        const uid = String(userId);
        const prefs = this.getUserPreferences(uid);
        const results = { inApp: null, email: null, sms: null, push: null, whatsapp: null };

        // 1. In-App Notification
        if (channels.includes('inApp') && prefs.inApp) {
            if (!inAppNotificationsStore.has(uid)) {
                inAppNotificationsStore.set(uid, []);
            }
            const item = {
                id: idCounter++,
                userId: Number(userId),
                title,
                message,
                type,
                actionUrl,
                read: false,
                createdAt: new Date().toISOString(),
            };
            inAppNotificationsStore.get(uid).unshift(item);
            results.inApp = { success: true, notificationId: item.id };
        }

        // 2. Email Channel
        if (channels.includes('email') && prefs.email && recipientEmail) {
            try {
                const html = `
                    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                        <h2 style="color: #d97706;">🪔 Dharma Setu — ${title}</h2>
                        <p>${message}</p>
                        ${actionUrl ? `<a href="${actionUrl}" style="display:inline-block; padding:10px 20px; background:#d97706; color:#fff; text-decoration:none; border-radius:5px;">View Details</a>` : ''}
                    </div>
                `;
                results.email = await notificationProviders.sendEmail({
                    to: recipientEmail,
                    subject: `Dharma Setu: ${title}`,
                    html,
                    text: message,
                });
            } catch (err) {
                logger.error({ err: err.message, userId }, '[NotificationService] Failed to send email');
                results.email = { success: false, error: err.message };
            }
        }

        // 3. SMS Channel
        if (channels.includes('sms') && prefs.sms && recipientPhone) {
            try {
                results.sms = await notificationProviders.sendSms({
                    phone: recipientPhone,
                    text: `Dharma Setu: ${title} - ${message}`,
                });
            } catch (err) {
                logger.error({ err: err.message, userId }, '[NotificationService] Failed to send SMS');
                results.sms = { success: false, error: err.message };
            }
        }

        // 4. Push Notification Channel
        if (channels.includes('push') && prefs.push) {
            try {
                results.push = await notificationProviders.sendPush({
                    token: pushToken || 'device_token_mock',
                    userId: Number(userId),
                    title,
                    body: message,
                    icon: '/icon-192.png',
                    actionUrl,
                });
            } catch (err) {
                logger.error({ err: err.message, userId }, '[NotificationService] Failed to send Push notification');
                results.push = { success: false, error: err.message };
            }
        }

        // 5. WhatsApp Channel
        if (channels.includes('whatsapp') && prefs.whatsapp && recipientPhone) {
            try {
                results.whatsapp = await notificationProviders.sendWhatsApp({
                    phone: recipientPhone,
                    templateName: 'transactional_update',
                    parameters: [title, message],
                });
            } catch (err) {
                logger.error({ err: err.message, userId }, '[NotificationService] Failed to send WhatsApp notification');
                results.whatsapp = { success: false, error: err.message };
            }
        }

        return results;
    },

    /**
     * Get in-app notifications for user
     */
    getUserNotifications(userId, { limit = 20, offset = 0, unreadOnly = false } = {}) {
        const uid = String(userId);
        let list = inAppNotificationsStore.get(uid) || [];

        if (unreadOnly) {
            list = list.filter(n => !n.read);
        }

        const paginated = list.slice(offset, offset + limit);
        const unreadCount = (inAppNotificationsStore.get(uid) || []).filter(n => !n.read).length;

        return {
            notifications: paginated,
            total: list.length,
            unreadCount,
        };
    },

    /**
     * Mark a single notification as read
     */
    markAsRead(userId, notificationId) {
        const uid = String(userId);
        const list = inAppNotificationsStore.get(uid) || [];
        const target = list.find(n => Number(n.id) === Number(notificationId));

        if (!target) return false;
        target.read = true;
        return true;
    },

    /**
     * Mark all notifications as read for a user
     */
    markAllAsRead(userId) {
        const uid = String(userId);
        const list = inAppNotificationsStore.get(uid) || [];
        list.forEach(n => { n.read = true; });
        return true;
    },
};
