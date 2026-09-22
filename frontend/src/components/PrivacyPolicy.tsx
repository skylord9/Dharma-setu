import React from 'react';
import { Link } from 'react-router-dom';
import { I18nContent, Language } from '../types';
import { Icon } from './Icon';

interface PrivacyPolicyProps {
    t: I18nContent;
    language?: Language;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ t }) => {
    return (
        <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-stone-50/50">
            <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-amber-600 via-amber-700 to-orange-700 rounded-3xl p-8 md:p-12 text-white shadow-xl relative overflow-hidden">
                    <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-12 -translate-y-6">
                        <Icon name="om" className="w-80 h-80 text-white" />
                    </div>
                    <div className="relative z-10 space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider text-amber-100">
                            <Icon name="shield-check" className="w-4 h-4" />
                            Digital Trust Framework
                        </div>
                        <h1 className="text-3xl md:text-5xl font-extrabold font-heading tracking-tight">
                            Privacy Policy & Data Ethics
                        </h1>
                        <p className="text-amber-100 text-sm md:text-base max-w-2xl leading-relaxed">
                            At Dharma Setu, we treat your spiritual data as a sacred trust. Our privacy principles honor your personal journey while utilizing state-of-the-art cryptographic verification.
                        </p>
                        <p className="text-xs text-amber-200/80 font-mono">
                            Last Updated: August 2026 • Version 1.0.0 • DPDP Act 2023 Compliant
                        </p>
                    </div>
                </div>

                {/* Quick Navigation Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm flex items-start gap-3">
                        <div className="p-2.5 bg-amber-50 rounded-xl text-primary shrink-0">
                            <Icon name="lock" className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-bold text-sm text-stone-800">Cryptographic Security</h4>
                            <p className="text-xs text-stone-500 mt-1">Proof-of-Sankalpa™ uses zero-knowledge hashes and geofenced validation.</p>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm flex items-start gap-3">
                        <div className="p-2.5 bg-amber-50 rounded-xl text-primary shrink-0">
                            <Icon name="check-circle" className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-bold text-sm text-stone-800">Devotee Ownership</h4>
                            <p className="text-xs text-stone-500 mt-1">Full control to export or delete your profile, gotra, and ritual history anytime.</p>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm flex items-start gap-3">
                        <div className="p-2.5 bg-amber-50 rounded-xl text-primary shrink-0">
                            <Icon name="eye-off" className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-bold text-sm text-stone-800">Zero Commercial Sale</h4>
                            <p className="text-xs text-stone-500 mt-1">Your spiritual activity is never sold, monetized for ads, or brokered.</p>
                        </div>
                    </div>
                </div>

                {/* Main Content Sections */}
                <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-stone-200/80 space-y-8 text-stone-700 text-sm leading-relaxed">

                    {/* Section 1 */}
                    <section className="space-y-3">
                        <h2 className="text-xl font-bold font-heading text-stone-900 flex items-center gap-2">
                            <span className="w-2 h-6 bg-primary rounded-full inline-block"></span>
                            1. Guiding Principle: Trust is Sacred (Satyam & Privacy)
                        </h2>
                        <p>
                            Dharma Setu operates under the foundational principle that a devotee's spiritual practice—including gotra, nakshatra, rashi, prayer intentions, and ritual bookings—is deeply intimate and sacred. We adhere strictly to India's <strong>Digital Personal Data Protection (DPDP) Act 2023</strong> and global privacy standards.
                        </p>
                    </section>

                    {/* Section 2 */}
                    <section className="space-y-3">
                        <h2 className="text-xl font-bold font-heading text-stone-900 flex items-center gap-2">
                            <span className="w-2 h-6 bg-primary rounded-full inline-block"></span>
                            2. Information We Collect
                        </h2>
                        <ul className="list-disc pl-5 space-y-2 text-stone-600">
                            <li><strong>Account Credentials:</strong> Full name, email address, phone number, hashed password, and Google OAuth profile identifier.</li>
                            <li><strong>Spiritual & Natal Parameters:</strong> Gotra, birth Nakshatra, Rashi, and Ishta Devata preferences (used solely for personalized KarmicPath™ astronavigational routing).</li>
                            <li><strong>Ritual & Booking Details:</strong> Temple darshan slots, online pooja selections, Prasad shipping addresses, and Sankalpa notes.</li>
                            <li><strong>Verification & Geolocation Data:</strong> High-accuracy GPS coordinates collected during Proof-of-Sankalpa™ execution to verify Garbhagriha proximity (&le; 50m radius).</li>
                            <li><strong>AI Guidance Queries:</strong> Encrypted query logs processed via server-side Gemini/Groq LLM integration with output safety filters.</li>
                        </ul>
                    </section>

                    {/* Section 3 */}
                    <section className="space-y-3">
                        <h2 className="text-xl font-bold font-heading text-stone-900 flex items-center gap-2">
                            <span className="w-2 h-6 bg-primary rounded-full inline-block"></span>
                            3. How We Use Your Data
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                            <div className="p-4 bg-stone-50 rounded-xl border border-stone-100">
                                <h5 className="font-bold text-stone-900 mb-1">Ritual Execution & Proof</h5>
                                <p className="text-xs text-stone-500">Transmitting Gotra and Devotee names to assigned verified Pandits for chanting during Sankalpa.</p>
                            </div>
                            <div className="p-4 bg-stone-50 rounded-xl border border-stone-100">
                                <h5 className="font-bold text-stone-900 mb-1">KarmicPath™ Optimization</h5>
                                <p className="text-xs text-stone-500">Matching your birth Nakshatra against planetary deity energies and real-time crowd levels.</p>
                            </div>
                            <div className="p-4 bg-stone-50 rounded-xl border border-stone-100">
                                <h5 className="font-bold text-stone-900 mb-1">Prasad & Order Delivery</h5>
                                <p className="text-xs text-stone-500">Shipping holy Prasad and Dharma Mart products to your physical postal address.</p>
                            </div>
                            <div className="p-4 bg-stone-50 rounded-xl border border-stone-100">
                                <h5 className="font-bold text-stone-900 mb-1">Platform Security</h5>
                                <p className="text-xs text-stone-500">Detecting fraudulent booking attempts, rate limiting, and securing user sessions via JWT.</p>
                            </div>
                        </div>
                    </section>

                    {/* Section 4 */}
                    <section className="space-y-3">
                        <h2 className="text-xl font-bold font-heading text-stone-900 flex items-center gap-2">
                            <span className="w-2 h-6 bg-primary rounded-full inline-block"></span>
                            4. Proof-of-Sankalpa™ Cryptographic Verification
                        </h2>
                        <p>
                            To ensure 100% remote seva authenticity without compromising privacy, our patent-pending Proof-of-Sankalpa™ algorithm generates a tamper-evident SHA-256 hash incorporating execution GPS, timestamp, and acoustic phonetic signals. The resulting cryptographic certificate (`DS-CERT-*`) verifies ritual completion without publicly exposing your private residential address or full phone number.
                        </p>
                    </section>

                    {/* Section 5 */}
                    <section className="space-y-3">
                        <h2 className="text-xl font-bold font-heading text-stone-900 flex items-center gap-2">
                            <span className="w-2 h-6 bg-primary rounded-full inline-block"></span>
                            5. Data Rights, Portability & Account Deletion
                        </h2>
                        <p>
                            Under our Devotee Data Sovereignty pledge, you maintain full control over your information:
                        </p>
                        <div className="flex flex-wrap gap-3 pt-2">
                            <Link to="/settings" className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl font-semibold text-xs transition-colors flex items-center gap-1.5">
                                <Icon name="download" className="w-4 h-4 text-primary" />
                                Export My Data (JSON)
                            </Link>
                            <Link to="/settings" className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl font-semibold text-xs transition-colors flex items-center gap-1.5">
                                <Icon name="trash" className="w-4 h-4 text-red-600" />
                                Delete Account & History
                            </Link>
                        </div>
                    </section>

                    {/* Section 6 */}
                    <section className="space-y-3">
                        <h2 className="text-xl font-bold font-heading text-stone-900 flex items-center gap-2">
                            <span className="w-2 h-6 bg-primary rounded-full inline-block"></span>
                            6. Cookies & Local Storage
                        </h2>
                        <p>
                            Dharma Setu uses essential HTTP cookies for JWT session management, CSRF double-submit tokens, and browser local storage for offline PWA functionality (caching scripture chapters and theme preferences). We do not employ invasive third-party tracking pixels.
                        </p>
                    </section>

                    {/* Section 7 */}
                    <section className="space-y-3 border-t border-stone-200 pt-6">
                        <h2 className="text-xl font-bold font-heading text-stone-900 flex items-center gap-2">
                            <span className="w-2 h-6 bg-primary rounded-full inline-block"></span>
                            7. Grievance Officer & Contact
                        </h2>
                        <p>
                            If you have questions, concerns, or requests regarding your personal data, please contact our Data Protection Officer:
                        </p>
                        <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200/60 text-xs space-y-1">
                            <p className="font-bold text-amber-900">Dharma Setu Engineering — Data Protection Office</p>
                            <p className="text-amber-800">Email: <a href="mailto:privacy@dharmasetu.com" className="underline font-semibold">privacy@dharmasetu.com</a></p>
                            <p className="text-amber-800">Location: Bengaluru, Karnataka, India</p>
                        </div>
                    </section>
                </div>

                {/* Back to Home / Settings */}
                <div className="flex justify-between items-center px-4 text-xs text-stone-500">
                    <Link to="/" className="hover:text-primary font-semibold flex items-center gap-1">
                        ← Back to Home
                    </Link>
                    <Link to="/settings" className="hover:text-primary font-semibold flex items-center gap-1">
                        Go to Settings →
                    </Link>
                </div>
            </div>
        </div>
    );
};
