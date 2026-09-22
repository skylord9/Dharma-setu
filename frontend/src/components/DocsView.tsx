import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Icon } from './Icon';
import type { I18nContent } from '../types';

interface DocItem {
    id: string;
    title: string;
    subtitle: string;
    phase: string;
    phaseNum: number;
    filename: string;
    path: string;
    category: string;
    tags: string[];
    content?: string;
}

interface DocsViewProps {
    t: I18nContent;
    initialDocId?: string | null;
}

const PHASES = [
    { num: 0, label: 'All Documents' },
    { num: 1, label: 'Phase 1: Strategy' },
    { num: 2, label: 'Phase 2: Architecture & Patents' },
    { num: 3, label: 'Phase 3: APIs & UI/UX' },
    { num: 4, label: 'Phase 4: Security & QA' },
    { num: 5, label: 'Phase 5: Operations & SRE' },
    { num: 6, label: 'Phase 6: Maintenance & Guides' },
];

export const DocsView: React.FC<DocsViewProps> = ({ t, initialDocId }) => {
    const [docs, setDocs] = useState<DocItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPhase, setSelectedPhase] = useState<number>(0);
    const [activeDoc, setActiveDoc] = useState<DocItem | null>(null);
    const [docLoading, setDocLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const fetchDocs = async () => {
            try {
                const res = await fetch('/api/docs');
                const data = await res.json();
                if (data.success && Array.isArray(data.data)) {
                    setDocs(data.data);
                    if (initialDocId) {
                        const target = data.data.find((d: DocItem) => d.id === initialDocId);
                        if (target) loadDocContent(target);
                    }
                }
            } catch (err) {
                console.error('Failed to load documentation catalog', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDocs();
    }, [initialDocId]);

    const loadDocContent = async (doc: DocItem) => {
        setDocLoading(true);
        try {
            const res = await fetch(`/api/docs/${doc.id}`);
            const data = await res.json();
            if (data.success) {
                setActiveDoc(data.data);
            } else {
                setActiveDoc(doc);
            }
        } catch (err) {
            console.error('Failed to fetch doc content', err);
            setActiveDoc(doc);
        } finally {
            setDocLoading(false);
        }
    };

    const handleCopy = () => {
        if (!activeDoc?.content) return;
        navigator.clipboard.writeText(activeDoc.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const filteredDocs = docs.filter(doc => {
        const matchesPhase = selectedPhase === 0 || doc.phaseNum === selectedPhase;
        const matchesSearch = searchQuery === '' ||
            doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            doc.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
            doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesPhase && matchesSearch;
    });

    return (
        <div className="min-h-screen bg-[#08090f] text-stone-100 p-4 sm:p-6 md:p-10">
            {/* Header */}
            <header className="max-w-7xl mx-auto mb-8 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-4">
                    <Icon name="om" className="w-3.5 h-3.5" />
                    <span>Digital Public Infrastructure & Architecture Hub</span>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 mb-3">
                    Dharma Setu Specifications & Engineering Hub
                </h1>
                <p className="text-stone-400 max-w-3xl mx-auto text-sm sm:text-base">
                    Comprehensive technical specifications, IEEE 830 system standards, patent-pending algorithmic architectures, threat models, and operational runbooks governing the platform.
                </p>

                {/* Search and Filters */}
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-2xl mx-auto">
                    <div className="relative w-full">
                        <Icon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by keyword, phase, algorithm, or standard (e.g., PoS, SRS, STRIDE)..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-900/80 border border-stone-800 text-stone-200 placeholder-stone-500 text-sm focus:outline-none focus:border-amber-500/50 transition-colors"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300"
                            >
                                <Icon name="x" className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Phase Filter Tabs */}
                <div className="flex items-center justify-center gap-1.5 flex-wrap mt-6">
                    {PHASES.map((p) => (
                        <button
                            key={p.num}
                            onClick={() => setSelectedPhase(p.num)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                selectedPhase === p.num
                                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20 font-semibold'
                                    : 'bg-stone-900/60 hover:bg-stone-800 text-stone-400 border border-stone-800/80'
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
            </header>

            {/* Patent Highlights Banner */}
            <div className="max-w-7xl mx-auto mb-10 p-5 rounded-2xl bg-gradient-to-r from-purple-950/30 via-stone-900/50 to-amber-950/30 border border-amber-500/20">
                <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        <Icon name="shield-check" className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="font-serif text-lg font-bold text-amber-200">
                            4 Patent-Pending Algorithmic Compute Engines
                        </h2>
                        <p className="text-xs text-stone-400">
                            Proprietary spiritual verification and progression mechanisms detailed in formal patent disclosures.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
                    <div className="p-3.5 rounded-xl bg-stone-900/70 border border-stone-800/80 hover:border-amber-500/30 transition-all">
                        <div className="text-xs font-semibold text-amber-400 mb-1">Engine 01</div>
                        <h4 className="font-bold text-sm text-stone-200">Proof-of-Sankalpa™ (PoS)</h4>
                        <p className="text-xs text-stone-400 mt-1">
                            Acoustic & spatial cryptographic commitment verification and decentralized Amrit reward minting.
                        </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-stone-900/70 border border-stone-800/80 hover:border-amber-500/30 transition-all">
                        <div className="text-xs font-semibold text-amber-400 mb-1">Engine 02</div>
                        <h4 className="font-bold text-sm text-stone-200">KarmicPath™</h4>
                        <p className="text-xs text-stone-400 mt-1">
                            Dynamic spiritual progression graph using topological sorting and personalized daily habit milestones.
                        </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-stone-900/70 border border-stone-800/80 hover:border-amber-500/30 transition-all">
                        <div className="text-xs font-semibold text-amber-400 mb-1">Engine 03</div>
                        <h4 className="font-bold text-sm text-stone-200">Dharma-AI Engine</h4>
                        <p className="text-xs text-stone-400 mt-1">
                            Context-grounded spiritual reasoning with verifiable attribution and multi-provider failover (Gemini/Groq/Rule).
                        </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-stone-900/70 border border-stone-800/80 hover:border-amber-500/30 transition-all">
                        <div className="text-xs font-semibold text-amber-400 mb-1">Engine 04</div>
                        <h4 className="font-bold text-sm text-stone-200">Japa Sadhana Engine</h4>
                        <p className="text-xs text-stone-400 mt-1">
                            Real-time phonetic cadence and mantra repetition verification with biometric resonance tracking.
                        </p>
                    </div>
                </div>
            </div>

            {/* Document Cards Grid */}
            <main className="max-w-7xl mx-auto">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Icon name="lotus" className="w-10 h-10 text-amber-500 animate-spin mb-3" />
                        <span className="text-sm text-stone-400">Loading documentation index...</span>
                    </div>
                ) : filteredDocs.length === 0 ? (
                    <div className="text-center py-20">
                        <Icon name="info-circle" className="w-10 h-10 text-stone-600 mx-auto mb-3" />
                        <p className="text-stone-400">No specification documents found matching your filter.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredDocs.map((doc) => (
                            <motion.article
                                key={doc.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="group relative p-5 rounded-2xl bg-stone-900/40 border border-stone-800/80 hover:border-amber-500/40 hover:bg-stone-900/80 transition-all duration-300 flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-2.5">
                                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                            {doc.phase}
                                        </span>
                                        <span className="text-[11px] text-stone-500 font-mono">
                                            {doc.filename}
                                        </span>
                                    </div>

                                    <h3 className="font-serif font-bold text-base text-stone-100 group-hover:text-amber-300 transition-colors mb-1.5">
                                        {doc.title}
                                    </h3>

                                    <p className="text-xs text-stone-400 line-clamp-2 mb-4 leading-relaxed">
                                        {doc.subtitle}
                                    </p>

                                    <div className="flex flex-wrap gap-1.5 mb-4">
                                        {doc.tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="px-2 py-0.5 rounded-full text-[10px] bg-stone-800/80 text-stone-400"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={() => loadDocContent(doc)}
                                    className="w-full mt-2 py-2 px-3 rounded-xl bg-stone-800/60 hover:bg-amber-500 hover:text-black text-stone-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                                >
                                    <Icon name="book-open" className="w-3.5 h-3.5" />
                                    <span>Read Specification</span>
                                </button>
                            </motion.article>
                        ))}
                    </div>
                )}
            </main>

            {/* Document Reader Modal */}
            <AnimatePresence>
                {activeDoc && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-5xl max-h-[90vh] rounded-2xl bg-[#0e0f17] border border-stone-800 flex flex-col overflow-hidden shadow-2xl"
                        >
                            {/* Modal Header */}
                            <div className="p-4 sm:p-5 border-b border-stone-800 flex items-center justify-between gap-4 bg-stone-900/60">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                            {activeDoc.phase}
                                        </span>
                                        <span className="text-xs text-stone-400 font-mono">
                                            {activeDoc.filename}
                                        </span>
                                    </div>
                                    <h3 className="font-serif font-bold text-lg text-stone-100">
                                        {activeDoc.title}
                                    </h3>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handleCopy}
                                        className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-medium text-stone-300 flex items-center gap-1.5 transition-colors"
                                        title="Copy document content"
                                    >
                                        <Icon name={copied ? 'check' : 'copy'} className="w-3.5 h-3.5" />
                                        <span>{copied ? 'Copied' : 'Copy'}</span>
                                    </button>

                                    <button
                                        onClick={() => setActiveDoc(null)}
                                        className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-stone-100 transition-colors"
                                    >
                                        <Icon name="x" className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Modal Body */}
                            <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-4">
                                {docLoading ? (
                                    <div className="flex items-center justify-center py-20">
                                        <Icon name="lotus" className="w-8 h-8 text-amber-500 animate-spin" />
                                    </div>
                                ) : (
                                    <pre className="font-mono text-xs sm:text-sm text-stone-300 whitespace-pre-wrap leading-relaxed select-text font-normal">
                                        {activeDoc.content || 'Content not loaded'}
                                    </pre>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default DocsView;
