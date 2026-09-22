import test from 'node:test';
import assert from 'node:assert/strict';
import { notificationService, notificationProviders } from '../services/notificationService.js';
import { eventBus } from '../events/eventBus.js';

test('Notification Engine - Multi-Channel Dispatch Pipeline', async () => {
    const userId = 1001;
    const dispatchResult = await notificationService.sendNotification({
        userId,
        recipientEmail: 'devotee@example.com',
        recipientPhone: '9876543210',
        pushToken: 'push_token_xyz',
        title: 'Darshan Slot Confirmed',
        message: 'Your VIP Darshan at Tirupati Temple is confirmed for tomorrow 9:00 AM.',
        type: 'booking',
        actionUrl: '/bookings/1001',
        channels: ['inApp', 'email', 'sms', 'push', 'whatsapp'],
    });

    // Check all channels returned success payload
    assert.ok(dispatchResult.inApp.success, 'In-App notification should succeed');
    assert.ok(dispatchResult.email.success, 'Email dispatch should succeed');
    assert.ok(dispatchResult.sms.success, 'SMS dispatch should succeed');
    assert.ok(dispatchResult.push.success, 'Push notification dispatch should succeed');
    assert.ok(dispatchResult.whatsapp.success, 'WhatsApp dispatch should succeed');
});

test('Notification Engine - In-App Notification Inbox & Mark Read Lifecycle', () => {
    const userId = 2002;

    // Dispatch 2 notifications
    notificationService.sendNotification({
        userId,
        title: 'Morning Mantra Reminder',
        message: 'Time for your daily Gayatri Mantra chanting.',
        channels: ['inApp'],
    });

    notificationService.sendNotification({
        userId,
        title: 'Prasad Shipped',
        message: 'Your Mahaprasad from Puri Jagannath Temple has been dispatched.',
        channels: ['inApp'],
    });

    // Verify inbox fetch
    const initialInbox = notificationService.getUserNotifications(userId);
    assert.equal(initialInbox.total, 2, 'Inbox should contain 2 notifications');
    assert.equal(initialInbox.unreadCount, 2, 'Both notifications should be unread initially');

    // Mark single notification read
    const firstNotificationId = initialInbox.notifications[0].id;
    const markedSingle = notificationService.markAsRead(userId, firstNotificationId);
    assert.ok(markedSingle, 'markAsRead should return true for valid notification ID');

    const updatedInbox = notificationService.getUserNotifications(userId);
    assert.equal(updatedInbox.unreadCount, 1, 'Unread count should decrease to 1');

    // Mark all read
    notificationService.markAllAsRead(userId);
    const finalInbox = notificationService.getUserNotifications(userId);
    assert.equal(finalInbox.unreadCount, 0, 'Unread count should be 0 after markAllAsRead');
});

test('Notification Engine - User Channel Preferences Filtering', async () => {
    const userId = 3003;

    // Disable SMS and WhatsApp channels
    notificationService.updateUserPreferences(userId, {
        sms: false,
        whatsapp: false,
    });

    const prefs = notificationService.getUserPreferences(userId);
    assert.equal(prefs.sms, false, 'SMS preference should be disabled');
    assert.equal(prefs.whatsapp, false, 'WhatsApp preference should be disabled');
    assert.equal(prefs.email, true, 'Email preference should remain enabled');

    // Attempt multi-channel dispatch
    const dispatchResult = await notificationService.sendNotification({
        userId,
        recipientEmail: 'user3@example.com',
        recipientPhone: '9998887770',
        title: 'Special Event Alert',
        message: 'Maha Shivaratri Jagaran starts at 6:00 PM.',
        channels: ['email', 'sms', 'whatsapp', 'inApp'],
    });

    // SMS and WhatsApp should be skipped (null result) due to user preferences
    assert.ok(dispatchResult.inApp.success, 'In-App should proceed');
    assert.ok(dispatchResult.email.success, 'Email should proceed');
    assert.equal(dispatchResult.sms, null, 'SMS should be skipped when preference is disabled');
    assert.equal(dispatchResult.whatsapp, null, 'WhatsApp should be skipped when preference is disabled');
});

test('Notification Engine - Automated EventBus Integration Triggers', async () => {
    const userId = 4004;

    // Publish BOOKING_CREATED event
    eventBus.publish('BOOKING_CREATED', {
        id: 501,
        type: 'pooja',
        userId,
        userEmail: 'devotee4@example.com',
        userPhone: '9123456789',
        itemName: 'Rudra Abhishekam',
    });

    // Small delay for async event handlers
    await new Promise(r => setTimeout(r, 50));

    const inbox = notificationService.getUserNotifications(userId);
    assert.ok(inbox.total >= 1, 'EventBus trigger should automatically create an in-app notification');
    assert.equal(inbox.notifications[0].title, 'Booking Confirmed');
    assert.ok(inbox.notifications[0].message.includes('Rudra Abhishekam'));
});
