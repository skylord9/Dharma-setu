import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { httpClient } from '../services/httpClient';
import { motion, AnimatePresence } from 'motion/react';
import { Icon } from './Icon';
import { DharmaLoader } from './DharmaLoader';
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
    const [copyMessage, setCopyMessage] = useState('');
    const [catalogError, setCatalogError] = useState(false);
    const [catalogAttempt, setCatalogAttempt] = useState(0);
    const [docError, setDocError] = useState(false);
    const [docAttempt, setDocAttempt] = useState(0);
    const activeId = activeDoc?.id;

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setCatalogError(false);
        httpClient.get<DocItem[]>('/api/docs', { auth: 'none', signal: controller.signal })
            .then(items => {
                if (controller.signal.aborted) return;
                setDocs(items);
                if (initialDocId) {
                    const doc = items.find(item => item.id === initialDocId);
                    if (doc) setActiveDoc(doc);
                }
            })
            .catch(() => { if (!controller.signal.aborted) setCatalogError(true); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [initialDocId, catalogAttempt]);

    useEffect(() => {
        if (!activeId) return;
        const controller = new AbortController();
        setDocLoading(true);
        setDocError(false);
        setCopyMessage('');
        httpClient.get<DocItem>(`/api/docs/${encodeURIComponent(activeId)}`, { auth: 'none', signal: controller.signal })
            .then(doc => { if (!controller.signal.aborted) setActiveDoc(doc); })
            .catch(() => { if (!controller.signal.aborted) setDocError(true); })
            .finally(() => { if (!controller.signal.aborted) setDocLoading(false); });
        return () => controller.abort();
    }, [activeId, docAttempt]);

    const handleCopy = async () => {
        if (!activeDoc?.content) return;
        try {
            await navigator.clipboard.writeText(activeDoc.content);
            setCopyMessage('Copied');
        } catch {
            setCopyMessage('Could not copy');
        }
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
        <div className="min-h-screen bg-[#FAF5ED] text-[#3B0F0F] p-4 sm:p-6 md:p-10">
            {/* Header */}
            <header className="max-w-7xl mx-auto mb-8 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] text-[#6B1717] text-xs font-serif font-semibold uppercase tracking-wider mb-4 shadow-sm">
                    <span className="text-sm">🪷</span>
                    <span>Digital Public Infrastructure & Architecture Hub</span>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[#3B0F0F] mb-3">
                    Dharma Setu Specifications & Engineering Hub
                </h1>
                <p className="text-[#5C3A21] max-w-3xl mx-auto text-sm sm:text-base font-serif">
                    Browse product plans, technical designs, API references, and operational guides. Design notes can describe features that are still planned.
                </p>

                {/* Search and Filters */}
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-2xl mx-auto">
                    <div className="relative w-full">
                        <Icon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C6D53]" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            aria-label="Search documentation"
                            placeholder="Search by keyword, phase, algorithm, or standard (e.g., PoS, SRS, STRIDE)..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] text-[#3B0F0F] placeholder-[#9E8E7A] text-sm focus:outline-none focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 transition-all shadow-sm"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                aria-label="Clear search"
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C6D53] hover:text-[#3B0F0F]"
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
                            aria-pressed={selectedPhase === p.num}
                            className={`px-4 py-1.5 rounded-full text-xs font-serif font-semibold transition-all cursor-pointer ${
                                selectedPhase === p.num
                                    ? 'bg-[#6B1717] text-white shadow-sm border border-[#6B1717]'
                                    : 'bg-[#FFFDF9] hover:bg-[#FAF5ED] text-[#5C3A21] border border-[#E8DFC9]'
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
            </header>

            {/* Patent Highlights Banner */}
            <div className="max-w-7xl mx-auto mb-10 p-6 rounded-2xl bg-[#FFFDF9] border border-[#E8DFC9] shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 rounded-xl bg-[#FAF5ED] text-[#6B1717] border border-[#E8DFC9]">
                        <Icon name="shield-check" className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="font-serif text-lg font-bold text-[#3B0F0F]">
                            Platform algorithm designs
                        </h2>
                        <p className="text-xs text-[#5C3A21] font-serif">
                            Proprietary spiritual verification and progression mechanisms detailed in formal patent disclosures.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
                    <div className="p-3.5 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] hover:border-[#D4AF37]/50 transition-all">
                        <div className="text-xs font-serif font-bold text-[#6B1717] mb-1">Engine 01</div>
                        <h4 className="font-serif font-bold text-sm text-[#3B0F0F]">Proof-of-Sankalpa™ (PoS)</h4>
                        <p className="text-xs text-[#5C3A21] mt-1 font-serif leading-relaxed">
                            Acoustic & spatial cryptographic commitment verification and decentralized Amrit reward minting.
                        </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] hover:border-[#D4AF37]/50 transition-all">
                        <div className="text-xs font-serif font-bold text-[#6B1717] mb-1">Engine 02</div>
                        <h4 className="font-serif font-bold text-sm text-[#3B0F0F]">KarmicPath™</h4>
                        <p className="text-xs text-[#5C3A21] mt-1 font-serif leading-relaxed">
                            Dynamic spiritual progression graph using topological sorting and personalized daily habit milestones.
                        </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] hover:border-[#D4AF37]/50 transition-all">
                        <div className="text-xs font-serif font-bold text-[#6B1717] mb-1">Engine 03</div>
                        <h4 className="font-serif font-bold text-sm text-[#3B0F0F]">Dharma-AI Engine</h4>
                        <p className="text-xs text-[#5C3A21] mt-1 font-serif leading-relaxed">
                            Context-grounded spiritual reasoning with verifiable attribution and multi-provider failover.
                        </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] hover:border-[#D4AF37]/50 transition-all">
                        <div className="text-xs font-serif font-bold text-[#6B1717] mb-1">Engine 04</div>
                        <h4 className="font-serif font-bold text-sm text-[#3B0F0F]">Japa Sadhana Engine</h4>
                        <p className="text-xs text-[#5C3A21] mt-1 font-serif leading-relaxed">
                            Real-time phonetic cadence and mantra repetition verification with biometric resonance tracking.
                        </p>
                    </div>
                </div>
            </div>

            {/* Document Cards Grid */}
            <main className="max-w-7xl mx-auto">
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <DharmaLoader text="Loading Documentation Index..." subtext="शास्त्र संग्रह..." />
                    </div>
                ) : catalogError ? (
                    <div role="alert" className="mx-auto max-w-md rounded-2xl border bg-white p-6 text-center">
                        <p>Could not load the documentation index.</p>
                        <button className="mt-3 underline" onClick={() => setCatalogAttempt(n => n + 1)}>Try again</button>
                    </div>
                ) : filteredDocs.length === 0 ? (
                    <div className="text-center py-20 bg-[#FFFDF9] rounded-2xl border border-[#E8DFC9] p-8 max-w-md mx-auto">
                        <Icon name="info-circle" className="w-10 h-10 text-[#8C6D53] mx-auto mb-3" />
                        <p className="text-[#5C3A21] font-serif text-sm">No specification documents found matching your filter.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredDocs.map((doc) => (
                            <motion.article
                                key={doc.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="group relative p-5 rounded-2xl bg-[#FFFDF9] border border-[#E8DFC9] hover:border-[#D4AF37]/60 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-2.5">
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-serif font-bold tracking-wide uppercase bg-[#FAF5ED] text-[#6B1717] border border-[#E8DFC9]">
                                            {doc.phase}
                                        </span>
                                        <span className="text-[11px] text-[#8C6D53] font-mono">
                                            {doc.filename}
                                        </span>
                                    </div>

                                    <h3 className="font-serif font-bold text-base text-[#3B0F0F] group-hover:text-[#6B1717] transition-colors mb-1.5 leading-snug">
                                        {doc.title}
                                    </h3>

                                    <p className="text-xs text-[#5C3A21] line-clamp-2 mb-4 leading-relaxed font-serif">
                                        {doc.subtitle}
                                    </p>

                                    <div className="flex flex-wrap gap-1.5 mb-4">
                                        {doc.tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="px-2 py-0.5 rounded-md text-[10px] bg-[#FAF5ED] text-[#7A5B43] border border-[#E8DFC9]"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={() => setActiveDoc(doc)}
                                    className="w-full mt-2 py-2 px-3 rounded-full bg-[#6B1717] hover:bg-[#851D1D] text-white text-xs font-serif font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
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
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-5xl max-h-[90vh] rounded-3xl bg-[#FFFDF9] border border-[#E8DFC9] text-[#3B0F0F] flex flex-col overflow-hidden shadow-2xl"
                        >
                            {/* Modal Header */}
                            <div className="p-4 sm:p-5 border-b border-[#E8DFC9] flex items-center justify-between gap-4 bg-[#FAF5ED]">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-serif font-bold bg-white text-[#6B1717] border border-[#E8DFC9]">
                                            {activeDoc.phase}
                                        </span>
                                        <span className="text-xs text-[#8C6D53] font-mono">
                                            {activeDoc.filename}
                                        </span>
                                    </div>
                                    <h3 className="font-serif font-bold text-lg text-[#3B0F0F]">
                                        {activeDoc.title}
                                    </h3>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handleCopy}
                                        className="px-3 py-1.5 rounded-full bg-white hover:bg-[#FAF5ED] text-xs font-serif font-medium text-[#3B0F0F] border border-[#E8DFC9] flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                                        title="Copy document content"
                                        disabled={!activeDoc.content || docLoading}
                                    >
                                        <Icon name={copyMessage === 'Copied' ? 'check' : 'copy'} className="w-3.5 h-3.5 text-[#6B1717]" />
                                        <span aria-live="polite">{copyMessage || 'Copy'}</span>
                                    </button>

                                    <button
                                        onClick={() => setActiveDoc(null)}
                                        aria-label="Close document"
                                        className="p-1.5 rounded-full bg-white hover:bg-[#FAF5ED] text-[#5C3A21] hover:text-[#3B0F0F] border border-[#E8DFC9] transition-colors cursor-pointer shadow-sm"
                                    >
                                        <Icon name="x" className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Modal Body */}
                            <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-4 bg-white/70">
                                {docLoading ? (
                                    <div className="flex items-center justify-center py-20">
                                        <DharmaLoader text="Unrolling Document..." subtext="प्रलेखन वाचन..." />
                                    </div>
                                ) : docError ? (
                                    <div role="alert">
                                        <p>Could not load this document.</p>
                                        <button className="mt-3 underline" onClick={() => setDocAttempt(n => n + 1)}>Try again</button>
                                    </div>
                                ) : (
                                    <article className="space-y-3 break-words leading-relaxed [&_a]:underline [&_h1]:text-2xl [&_h2]:text-xl [&_h3]:text-lg [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-semibold [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-stone-100 [&_pre]:p-4 [&_td]:border [&_td]:p-2 [&_th]:border [&_th]:bg-stone-100 [&_th]:p-2">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
                                            a: ({ href, children }) => {
                                                const filename = href?.split('#')[0].split('/').at(-1);
                                                const linkedDoc = !href?.includes(':') && docs.find(doc => doc.filename === filename);
                                                if (linkedDoc) return <a href={`#/docs/${linkedDoc.id}`}>{children}</a>;
                                                if (href && /^https?:\/\//i.test(href)) return <a href={href}>{children}</a>;
                                                return <span>{children}</span>;
                                            },
                                            table: ({ children }) => <div className="overflow-x-auto"><table className="w-full border-collapse">{children}</table></div>,
                                        }}>
                                            {activeDoc.content || ''}
                                        </ReactMarkdown>
                                    </article>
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
