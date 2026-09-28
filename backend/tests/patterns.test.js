import test from 'node:test';
import assert from 'node:assert/strict';

import { eventBus } from '../events/eventBus.js';
import { GeminiAdapter, LocalDharmaFallbackAdapter, ResilientAIProvider } from '../adapters/aiAdapter.js';
import { YatraPlanBuilder } from '../builders/yatraPlanBuilder.js';
import { BookingPricingContext, VIPTierPricingStrategy, PremiumTierPricingStrategy } from '../strategies/pricingStrategy.js';
import { CommandHandler, QueryHandler } from '../cqrs/commandQueryHandler.js';
import { sankalpaEventStore } from '../eventSourcing/sankalpaEventStore.js';
import { container } from '../container/diContainer.js';

test('Pattern 1 & 5: Observer & Singleton Pattern (EventBus)', () => {
    let eventFired = false;
    let receivedPayload = null;

    eventBus.on('TEST_EVENT', (payload) => {
        eventFired = true;
        receivedPayload = payload;
    });

    eventBus.publish('TEST_EVENT', { msg: 'Om Namah Shivaya' });

    assert.ok(eventFired, 'Observer pattern should trigger listener');
    assert.equal(receivedPayload.msg, 'Om Namah Shivaya');
});

test('Pattern 4, 8 & 9: Adapter & Strategy Pattern (AI Adapters & Resilience)', async () => {
    const gemini = new GeminiAdapter('dummy-gemini-key');
    const fallback = new LocalDharmaFallbackAdapter();
    const resilient = new ResilientAIProvider(gemini, fallback);

    assert.ok(gemini instanceof GeminiAdapter);
    assert.ok(fallback instanceof LocalDharmaFallbackAdapter);
    assert.ok(resilient);
});

test('Pattern 6: Builder Pattern (YatraPlanBuilder)', () => {
    const builder = new YatraPlanBuilder();
    const yatraPlan = builder
        .setName('Char Dham Pilgrimage')
        .setTravelersCount(2)
        .setAccommodationTier('Comfort')
        .setTransportMode('EV')
        .setFoodPreference('Satvik')
        .addTemple({ name: 'Kedarnath', estimatedCost: 500 })
        .addTemple({ name: 'Badrinath', estimatedCost: 500 })
        .build();

    assert.equal(yatraPlan.name, 'Char Dham Pilgrimage');
    assert.equal(yatraPlan.travelersCount, 2);
    assert.equal(yatraPlan.accommodationTier, 'Comfort');
    assert.equal(yatraPlan.transportMode, 'EV');
    assert.ok(yatraPlan.totalCost > 0, 'Total cost should be calculated');
    assert.ok(yatraPlan.carbonFootprintKg > 0, 'Carbon footprint should be calculated');
});

test('Pattern 8: Strategy Pattern (Pricing Strategies)', () => {
    const generalCtx = new BookingPricingContext('General');
    const vipCtx = new BookingPricingContext('VIP');
    const premiumCtx = new BookingPricingContext('Premium');

    const baseCost = 500;
    const options = { numberOfPersons: 2 };

    const generalTotal = generalCtx.calculateTotal(baseCost, options);
    const vipTotal = vipCtx.calculateTotal(baseCost, options);
    const premiumTotal = premiumCtx.calculateTotal(baseCost, options);

    assert.equal(generalTotal, 1000); // 500 * 2
    assert.ok(vipTotal > generalTotal, 'VIP pricing strategy should include VIP premium multiplier');
    assert.ok(premiumTotal > vipTotal, 'Premium pricing strategy should include personal ceremonial fee');
});

test('Pattern 11: CQRS Pattern (Command Query Separation)', async () => {
    const catalog = await QueryHandler.executeGetTempleCatalogQuery({ limit: 2 });
    assert.ok(Array.isArray(catalog));
});

test('Pattern 12: Event Sourcing Pattern (SankalpaEventStore)', () => {
    const sankalpaId = 1008;

    // Record immutable event stream
    sankalpaEventStore.appendEvent(sankalpaId, 'SANKALPA_CREATED', { devoteeName: 'Ramesh', gotra: 'Kashyapa' }, 'devotee');
    sankalpaEventStore.appendEvent(sankalpaId, 'SANKALPA_ACCEPTED', { panditId: 5 }, 'pandit');
    sankalpaEventStore.appendEvent(sankalpaId, 'PROOF_UPLOADED', { proofVideoUrl: 'https://proof.mp4' }, 'pandit');

    // Reconstruct state from events
    const reconstructed = sankalpaEventStore.reconstructState(sankalpaId);

    assert.equal(reconstructed.id, sankalpaId);
    assert.equal(reconstructed.status, 'ProofUploaded');
    assert.equal(reconstructed.devoteeName, 'Ramesh');
    assert.equal(reconstructed.proofVideoUrl, 'https://proof.mp4');
    assert.equal(reconstructed.history.length, 3);
});

test('Pattern 10: Dependency Injection Container & Factory (DIContainer)', () => {
    const injectedBus = container.get('eventBus');
    const injectedAIService = container.get('aiProvider');
    const newYatraBuilder = container.createFactoryInstance('yatraPlanBuilder');

    assert.ok(injectedBus);
    assert.ok(injectedAIService);
    assert.ok(newYatraBuilder instanceof YatraPlanBuilder);
});
