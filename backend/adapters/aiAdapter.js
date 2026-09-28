import logger from '../logger.js';

/**
 * AI Adapter & Strategy Pattern
 * Unifies AI provider adapters into a single interchangeable completion interface.
 */

// Target Interface (Adapter Contract)
export class AIProviderAdapter {
    async generateCompletion(prompt, options = {}) {
        throw new Error('generateCompletion() must be implemented by concrete adapters');
    }
}

// Concrete Adapter 1: Google Gemini Adapter
export class GeminiAdapter extends AIProviderAdapter {
    constructor(apiKey) {
        super();
        this.apiKey = apiKey;
    }

    async generateCompletion(prompt, options = {}) {
        if (!this.apiKey) throw new Error('Gemini API key missing');
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({ apiKey: this.apiKey });

        const response = await ai.models.generateContent({
            model: options.model || 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: options.systemInstruction || 'You are Dharma-AI Guru, an authoritative, reverent, and helpful guide on Sanatana Dharma.',
                temperature: options.temperature || 0.7,
            }
        });

        return {
            text: response.text,
            provider: 'Google Gemini',
            model: options.model || 'gemini-2.5-flash',
        };
    }
}

// Concrete Adapter 2: Local Scriptural Fallback Adapter
export class LocalDharmaFallbackAdapter extends AIProviderAdapter {
    async generateCompletion(prompt, options = {}) {
        return {
            text: 'Dharma-AI Offline Guidance: Reflect on the eternal principles of Dharma, Satya, and Ahimsa found within the sacred Bhagavad Gita and Vedic knowledge.',
            provider: 'Local Dharma Knowledge',
            model: 'local-scriptural-rules',
        };
    }
}

// Smart Resilient Provider (Strategy Switcher with automatic fallback)
export class ResilientAIProvider {
    constructor(primaryAdapter, fallbackAdapter = new LocalDharmaFallbackAdapter()) {
        this.primary = primaryAdapter;
        this.fallback = fallbackAdapter;
    }

    async generateCompletion(prompt, options = {}) {
        try {
            return await this.primary.generateCompletion(prompt, options);
        } catch (err) {
            logger.warn({ error: err.message }, '[AIAdapter] Primary provider encountered an error. Falling back to local scriptural guidance...');
            if (this.fallback) {
                return await this.fallback.generateCompletion(prompt, options);
            }
            throw err;
        }
    }
}
