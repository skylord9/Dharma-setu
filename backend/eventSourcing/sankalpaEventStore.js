import crypto from 'crypto';
import logger from '../logger.js';

/**
 * Event Sourcing Pattern
 * Stores all Sankalpa ritual status transitions as an append-only sequence of immutable events.
 */
class SankalpaEventStore {
    constructor() {
        this.eventStream = [];
    }

    /**
     * Record a new state transition event into the append-only log.
     */
    appendEvent(sankalpaId, eventType, payload = {}, actor = 'system') {
        const event = {
            eventId: crypto.randomUUID(),
            sankalpaId,
            eventType, // e.g. 'SANKALPA_CREATED', 'SANKALPA_ACCEPTED', 'PROOF_UPLOADED'
            payload,
            actor,
            timestamp: new Date().toISOString()
        };

        this.eventStream.push(event);
        logger.info({ sankalpaId, eventType, actor }, '[EventSourcing] Event recorded');
        return event;
    }

    /**
     * Reconstruct current Sankalpa state by replaying all historical events.
     */
    reconstructState(sankalpaId) {
        const events = this.eventStream.filter(e => e.sankalpaId === sankalpaId);
        
        let state = {
            id: sankalpaId,
            status: 'Pending',
            history: []
        };

        for (const event of events) {
            state.history.push({ eventType: event.eventType, timestamp: event.timestamp, actor: event.actor });
            
            switch (event.eventType) {
                case 'SANKALPA_CREATED':
                    Object.assign(state, event.payload, { status: 'Pending' });
                    break;
                case 'SANKALPA_ACCEPTED':
                    state.status = 'Accepted';
                    state.panditId = event.payload.panditId;
                    break;
                case 'SANKALPA_COMPLETED':
                    state.status = 'Completed';
                    break;
                case 'PROOF_UPLOADED':
                    state.status = 'ProofUploaded';
                    state.proofVideoUrl = event.payload.proofVideoUrl;
                    break;
                case 'PRASAD_SHIPPED':
                    state.status = 'PrasadShipped';
                    state.trackingId = event.payload.trackingId;
                    break;
                case 'DELIVERED':
                    state.status = 'Delivered';
                    break;
            }
        }

        return state;
    }

    getEventsForSankalpa(sankalpaId) {
        return this.eventStream.filter(e => e.sankalpaId === sankalpaId);
    }
}

export const sankalpaEventStore = new SankalpaEventStore();
