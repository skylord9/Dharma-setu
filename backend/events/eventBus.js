import { EventEmitter } from 'events';
import logger from '../logger.js';
import { notificationService } from '../services/notificationService.js';

/**
 * Domain Event Bus — Observer Pattern & Singleton Pattern
 * Publishes and subscribes to system-wide domain events.
 */
class DomainEventBus extends EventEmitter {
    constructor() {
        super();
        this.setMaxListeners(20);
        this.registerDefaultListeners();
    }

    registerDefaultListeners() {
        // Event: Booking Created
        this.on('BOOKING_CREATED', async (data) => {
            logger.info({ bookingId: data.id, type: data.type, userId: data.userId }, '[EventBus] Event: BOOKING_CREATED');
            if (data.userId) {
                await notificationService.sendNotification({
                    userId: data.userId,
                    recipientEmail: data.userEmail,
                    recipientPhone: data.userPhone,
                    title: 'Booking Confirmed',
                    message: `Your booking for ${data.itemName || 'Seva'} has been confirmed successfully.`,
                    type: 'booking',
                    actionUrl: '/bookings',
                });
            }
        });

        // Event: Sankalpa Status Updated
        this.on('SANKALPA_UPDATED', async (data) => {
            logger.info({ sankalpaId: data.id, status: data.status }, '[EventBus] Event: SANKALPA_UPDATED');
            if (data.userId) {
                await notificationService.sendNotification({
                    userId: data.userId,
                    recipientEmail: data.userEmail,
                    recipientPhone: data.userPhone,
                    title: 'Sankalpa Status Update',
                    message: `Your Sankalpa status has been updated to "${data.status}".`,
                    type: 'sankalpa',
                    actionUrl: `/sankalpa/${data.id}`,
                });
            }
        });

        // Event: Task Completed
        this.on('TASK_COMPLETED', async (data) => {
            logger.info({ userId: data.userId, taskType: data.taskType, xpGain: data.xpGain }, '[EventBus] Event: TASK_COMPLETED');
            if (data.userId) {
                await notificationService.sendNotification({
                    userId: data.userId,
                    title: 'Seva Reward Earned!',
                    message: `Congratulations! You completed ${data.taskType} and earned ${data.xpGain || 50} Punya points.`,
                    type: 'growth',
                    actionUrl: '/rewards',
                });
            }
        });
    }

    publish(eventName, payload) {
        logger.debug({ eventName, payload }, '[EventBus] Publishing event');
        this.emit(eventName, payload);
    }
}

// Singleton Instance Export
export const eventBus = new DomainEventBus();
