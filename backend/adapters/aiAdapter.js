import logger from '../logger.js';

/**
 * AI Adapter & Strategy Pattern
 * Unifies Gemini and Groq AI SDKs into a single interchangeable completion interface.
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

// Concrete Adapter 2: Groq Adapter (Fallback Strategy)
export class GroqAdapter extends AIProviderAdapter {
    constructor(apiKey) {
        super();
        this.apiKey = apiKey;
    }

    async generateCompletion(prompt, options = {}) {
        if (!this.apiKey) throw new Error('Groq API key missing');
        const { default: Groq } = await import('groq-sdk');
        const groq = new Groq({ apiKey: this.apiKey });

        const completion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: options.systemInstruction || 'You are Dharma-AI Guru.' },
                { role: 'user', content: prompt }
            ],
            model: options.model || 'llama-3.3-70b-versatile',
            temperature: options.temperature || 0.7,
        });

        return {
            text: completion.choices[0]?.message?.content || '',
            provider: 'Groq AI',
            model: options.model || 'llama-3.3-70b-versatile',
        };
    }
}

// Smart Resilient Provider (Strategy Switcher with automatic failover)
export class ResilientAIProvider {
    constructor(geminiAdapter, groqAdapter) {
        this.gemini = geminiAdapter;
        this.groq = groqAdapter;
    }

    async generateCompletion(prompt, options = {}) {
        try {
            return await this.gemini.generateCompletion(prompt, options);
        } catch (err) {
            logger.warn({ error: err.message }, '[AIAdapter] Primary Gemini provider failed. Failing over to Groq...');
            if (this.groq && this.groq.apiKey) {
                return await this.groq.generateCompletion(prompt, options);
            }
            throw err;
        }
    }
}
