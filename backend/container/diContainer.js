import { GeminiAdapter, GroqAdapter, ResilientAIProvider } from '../adapters/aiAdapter.js';
import { BookingPricingContext } from '../strategies/pricingStrategy.js';
import { YatraPlanBuilder } from '../builders/yatraPlanBuilder.js';
import { eventBus } from '../events/eventBus.js';
import { sankalpaEventStore } from '../eventSourcing/sankalpaEventStore.js';
import { bookingService } from '../services/bookingService.js';
import { templeService } from '../services/templeService.js';

/**
 * Dependency Injection (DI) Container & Factory
 * Central registry for managing singletons, factories, and dependency resolution.
 */
class DIContainer {
    constructor() {
        this.services = new Map();
        this.factories = new Map();
        this.registerCoreServices();
    }

    registerCoreServices() {
        // AI Provider Strategy / Adapter Injection
        const geminiApiKey = process.env.GEMINI_API_KEY || '';
        const groqApiKey = process.env.GROQ_API_KEY || '';

        const geminiAdapter = new GeminiAdapter(geminiApiKey);
        const groqAdapter = new GroqAdapter(groqApiKey);
        const resilientAI = new ResilientAIProvider(geminiAdapter, groqAdapter);

        this.services.set('aiProvider', resilientAI);
        this.services.set('eventBus', eventBus);
        this.services.set('sankalpaEventStore', sankalpaEventStore);
        this.services.set('bookingService', bookingService);
        this.services.set('templeService', templeService);

        // Factory Registrations
        this.factories.set('yatraPlanBuilder', () => new YatraPlanBuilder());
        this.factories.set('pricingContext', (tier) => new BookingPricingContext(tier));
    }

    get(serviceName) {
        if (this.services.has(serviceName)) {
            return this.services.get(serviceName);
        }
        if (this.factories.has(serviceName)) {
            return this.factories.get(serviceName)();
        }
        throw new Error(`Service '${serviceName}' not found in DI Container`);
    }

    createFactoryInstance(factoryName, ...args) {
        if (!this.factories.has(factoryName)) {
            throw new Error(`Factory '${factoryName}' not found in DI Container`);
        }
        return this.factories.get(factoryName)(...args);
    }
}

// Export Singleton DI Container Instance
export const container = new DIContainer();
