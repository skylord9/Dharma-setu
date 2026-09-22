/**
 * Yatra Plan Builder — Builder Pattern
 * Fluent interface for constructing multi-day pilgrimage itineraries, calculating costs, and estimating carbon footprint.
 */
export class YatraPlanBuilder {
    constructor() {
        this.reset();
    }

    reset() {
        this.plan = {
            id: null,
            name: '',
            startDate: new Date().toISOString().split('T')[0],
            travelersCount: 1,
            familyMembers: [],
            itineraryTemples: [],
            accommodationTier: 'Standard', // Standard | Comfort | Luxury
            transportMode: 'Shared Coach', // Own Car | Shared Coach | EV | Private SUV
            foodPreference: 'Satvik',       // Satvik | Jain | Regular
            totalCost: 0,
            carbonFootprintKg: 0,
        };
        return this;
    }

    setName(name) {
        this.plan.name = name;
        return this;
    }

    setStartDate(dateStr) {
        this.plan.startDate = dateStr;
        return this;
    }

    setTravelersCount(count) {
        this.plan.travelersCount = Math.max(1, count);
        return this;
    }

    addFamilyMember(member) {
        this.plan.familyMembers.push(member);
        return this;
    }

    addTemple(temple) {
        this.plan.itineraryTemples.push(temple);
        return this;
    }

    setAccommodationTier(tier) {
        this.plan.accommodationTier = tier;
        return this;
    }

    setTransportMode(mode) {
        this.plan.transportMode = mode;
        return this;
    }

    setFoodPreference(preference) {
        this.plan.foodPreference = preference;
        return this;
    }

    build() {
        // Calculate Costs
        const days = Math.max(1, this.plan.itineraryTemples.length);
        const accomRates = { Standard: 1000, Comfort: 3000, Luxury: 7500 };
        const transportRates = { 'Own Car': 500, 'Shared Coach': 800, 'EV': 1200, 'Private SUV': 2500 };

        const accomCost = (accomRates[this.plan.accommodationTier] || 1000) * days * this.plan.travelersCount;
        const transportCost = (transportRates[this.plan.transportMode] || 800) * days;
        const templeFees = this.plan.itineraryTemples.reduce((sum, t) => sum + (t.estimatedCost || 200), 0) * this.plan.travelersCount;

        this.plan.totalCost = accomCost + transportCost + templeFees;

        // Calculate Carbon Footprint (kg CO2 per person per day)
        const carbonRates = { 'Own Car': 15, 'Shared Coach': 6, 'EV': 1.5, 'Private SUV': 22 };
        const dailyRate = carbonRates[this.plan.transportMode] || 6;
        this.plan.carbonFootprintKg = Math.round(dailyRate * days * this.plan.travelersCount);

        const result = { ...this.plan };
        this.reset();
        return result;
    }
}
