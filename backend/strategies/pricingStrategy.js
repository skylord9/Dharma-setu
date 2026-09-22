/**
 * Pricing Strategy Pattern
 * Interchangeable pricing strategies for calculating booking totals based on service tier, group size, and festival surge.
 */

// Strategy Base Interface
export class PricingStrategy {
    calculatePrice(baseCost, options = {}) {
        throw new Error('calculatePrice() must be implemented by concrete strategies');
    }
}

// Strategy 1: General Tier Strategy
export class GeneralTierPricingStrategy extends PricingStrategy {
    calculatePrice(baseCost, options = {}) {
        const count = options.numberOfPersons || 1;
        return baseCost * count;
    }
}

// Strategy 2: VIP Fast-Track Strategy (1.8x multiplier + priority access fee)
export class VIPTierPricingStrategy extends PricingStrategy {
    calculatePrice(baseCost, options = {}) {
        const count = options.numberOfPersons || 1;
        const priorityFee = 250;
        return Math.round((baseCost * 1.8 + priorityFee) * count);
    }
}

// Strategy 3: Premium Personal Ceremonial Strategy (3.0x multiplier + pandit honorarium)
export class PremiumTierPricingStrategy extends PricingStrategy {
    calculatePrice(baseCost, options = {}) {
        const count = options.numberOfPersons || 1;
        const panditHonorarium = 1100;
        return Math.round(baseCost * 3.0 * count + panditHonorarium);
    }
}

// Strategy Context / Factory Switcher
export class BookingPricingContext {
    constructor(tierName = 'General') {
        this.setTier(tierName);
    }

    setTier(tierName) {
        switch (tierName.toLowerCase()) {
            case 'vip':
                this.strategy = new VIPTierPricingStrategy();
                break;
            case 'premium':
                this.strategy = new PremiumTierPricingStrategy();
                break;
            default:
                this.strategy = new GeneralTierPricingStrategy();
                break;
        }
    }

    calculateTotal(baseCost, options) {
        return this.strategy.calculatePrice(baseCost, options);
    }
}
