import { bookingService } from '../services/bookingService.js';
import { templeService } from '../services/templeService.js';
import { eventBus } from '../events/eventBus.js';

/**
 * Command Query Responsibility Segregation (CQRS) Pattern
 * Separates Command handlers (Mutations/State Changes) from Query handlers (Reads).
 */

// --- COMMAND HANDLERS (State Mutations) ---
export const CommandHandler = {
    async executeCreateBookingCommand(commandData, currentUser) {
        // Validate & execute mutation
        const booking = await bookingService.createBooking(commandData, currentUser);
        
        // Publish event for observers
        eventBus.publish('BOOKING_CREATED', booking);
        
        return booking;
    },

    async executeCancelBookingCommand(bookingId, currentUser, reason) {
        const cancelledBooking = await bookingService.cancelBooking(bookingId, currentUser, reason);
        
        eventBus.publish('BOOKING_CANCELLED', cancelledBooking);
        
        return cancelledBooking;
    }
};

// --- QUERY HANDLERS (Read-only projections) ---
export const QueryHandler = {
    async executeGetTempleCatalogQuery(params = {}) {
        return await templeService.getTemples(params);
    },

    async executeGetUserBookingsQuery(userId, currentUser) {
        return await bookingService.getUserBookings(userId, currentUser);
    }
};
