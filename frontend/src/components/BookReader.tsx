import React, { useState, useEffect, useRef } from 'react';
import { Book, I18nContent, BookContent, BookVerse, Language } from '../types';
import * as api from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { Icon } from './Icon';

interface BookReaderProps {
    bookId: string;
    t: I18nContent;
    language: Language;
}

type Tab = 'sanskrit' | 'english';

export const BookReader = ({ bookId, t, language }: BookReaderProps) => {
    const [book, setBook] = useState<Book | null>(null);
    const [content, setContent] = useState<BookContent | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<Tab>('sanskrit');
    const [activeChapter, setActiveChapter] = useState<number | null>(null);
    const chapterRefs = useRef<Record<number, HTMLDivElement | null>>({});
    const { addToast } = useToast();

    useEffect(() => {
        let isCancelled = false;

        const loadContent = async () => {
            if (!bookId) {
                if (!isCancelled) setError("No book specified.");
                if (!isCancelled) setIsLoading(false);
                return;
            }
            if (!isCancelled) setIsLoading(true);
            if (!isCancelled) setError(null);

            try {
                const bookMeta = await api.getBookByContentKey(bookId, language);
                if (isCancelled) return;

                if (!bookMeta) {
                    throw new Error("Book metadata not found.");
                }
                setBook(bookMeta);

                if (!bookMeta.contentKey) {
                    throw new Error("This book does not have readable content.");
                }

                const bookContent = await api.getBookContent(bookMeta.contentKey);
                if (isCancelled) return;

                setContent(bookContent);
            } catch (err) {
                if (isCancelled) return;
                const msg = err instanceof Error ? err.message : "Failed to load book content.";
                setError(msg);
                addToast(msg, 'error');
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        loadContent();

        return () => {
            isCancelled = true;
        };
    }, [bookId, addToast, language]);

    const onBack = () => window.history.back();

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#FAF5ED] flex flex-col items-center justify-center gap-4">
                <Icon name="lotus" className="w-16 h-16 text-[#6B1717] animate-spin" />
                <div className="text-[#6B1717] font-serif italic text-lg animate-pulse">Unrolling sacred scrolls...</div>
            </div>
        );
    }

    if (error || !book) {
        return (
            <div className="min-h-screen bg-[#FAF5ED] flex items-center justify-center px-4">
                <div className="max-w-md w-full bg-[#FFFDF9] border border-[#E8DFC9] p-8 rounded-3xl shadow-md text-center space-y-6">
                    <div className="w-16 h-16 mx-auto rounded-full bg-red-100 flex items-center justify-center">
                        <Icon name="alert-circle" className="w-8 h-8 text-red-600" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-serif font-bold text-[#3B0F0F] mb-2">Scripture Not Found</h2>
                        <p className="text-[#6D4C41] text-xs leading-relaxed">{error || 'This scripture could not be loaded. It may not have content available yet.'}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <button onClick={onBack} className="flex-1 py-2.5 rounded-full font-bold bg-[#FAF5ED] border border-[#E8DFC9] text-[#5D4037] hover:bg-[#FAF5ED]/80 transition-all text-xs">
                            Go Back
                        </button>
                        <button onClick={() => window.location.hash = '/knowledge'} className="flex-1 py-2.5 rounded-full font-bold btn-primary text-white transition-all text-xs">
                            Browse Library
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const renderVerse = (verse: BookVerse) => (
        <div key={verse.verse} className="py-5 border-b border-[#E8DFC9]/70 last:border-b-0 group/verse">
            <div className="flex items-start gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#FAF5ED] border border-[#D4AF37]/40 flex items-center justify-center text-xs font-bold text-[#6B1717] group-hover/verse:bg-[#6B1717] group-hover/verse:text-white transition-all">
                    {verse.verse}
                </span>
                <div className="flex-grow">
                    <p className={`leading-relaxed ${activeTab === 'sanskrit'
                        ? 'font-serif text-2xl text-[#3B0F0F]'
                        : 'text-base text-[#5D4037] italic font-normal'}`}>
                        {activeTab === 'sanskrit' ? verse.sanskrit : verse.translation}
                    </p>
                </div>
            </div>
        </div>
    );

    const scrollToChapter = (chapterNum: number) => {
        setActiveChapter(chapterNum);
        chapterRefs.current[chapterNum]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const renderChapterContent = () => {
        if (!content || !content.chapters || content.chapters.length === 0) {
            return (
                <div className="text-center py-20 bg-[#FFFDF9] rounded-3xl border border-dashed border-[#E8DFC9]">
                    <Icon name="book-open" className="w-12 h-12 text-[#8B2500]/40 mx-auto mb-4" />
                    <div className="text-[#6D4C41] italic font-serif">This scripture's verses are currently being verified by the scholars...</div>
                </div>
            );
        }

        const chapters = content.chapters;

        return (
            <div>
                {/* Chapter Navigation */}
                {chapters.length > 1 && (
                    <div className="mb-8 flex flex-wrap gap-2 justify-center">
                        {chapters.map((chapter: any) => (
                            <button
                                key={chapter.chapter}
                                onClick={() => scrollToChapter(chapter.chapter)}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${activeChapter === chapter.chapter ? 'bg-[#6B1717] text-white shadow-xs' : 'bg-[#FFFDF9] text-[#6D4C41] border border-[#E8DFC9] hover:bg-[#FAF5ED]'}`}
                            >
                                Ch. {chapter.chapter}
                            </button>
                        ))}
                    </div>
                )}

                <div className="space-y-10">
                    {chapters.map((chapter: any) => (
                        <div key={chapter.chapter} ref={el => { chapterRefs.current[chapter.chapter] = el; }} className="animate-fade-in-up scroll-mt-24">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="h-[1px] flex-grow bg-gradient-to-r from-transparent to-[#D4AF37]/50"></div>
                                <h2 className="text-lg md:text-xl font-bold font-serif text-[#6B1717] uppercase tracking-[0.15em] px-4 text-center">
                                    Chapter {chapter.chapter}: {chapter.title}
                                </h2>
                                <div className="h-[1px] flex-grow bg-gradient-to-l from-transparent to-[#D4AF37]/50"></div>
                            </div>
                            <div className="bg-[#FFFDF9] rounded-3xl p-6 md:p-10 border border-[#E8DFC9] shadow-sm">
                                {chapter.verses.map((verse: any) => renderVerse(verse))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#FAF5ED] text-[#3B0F0F] pb-24 overflow-hidden relative">
            <div className="container mx-auto px-4 relative z-10 pt-8">
                <div className="max-w-4xl mx-auto">
                    <button onClick={onBack} className="mb-6 group flex items-center text-[#6B1717] hover:text-[#8B2500] transition-colors font-bold tracking-wider uppercase text-xs">
                        <div className="w-8 h-8 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] flex items-center justify-center mr-3 group-hover:bg-[#FAF5ED] transition-all">
                            <Icon name="chevron-left" className="h-4 w-4 text-[#6B1717]" />
                        </div>
                        Back to Library
                    </button>

                    <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-10 bg-[#FFFDF9] p-6 md:p-8 rounded-3xl border border-[#E8DFC9] shadow-sm">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#6B1717] to-[#3B0F0F] flex items-center justify-center shadow-md flex-shrink-0 border border-[#D4AF37]/40">
                            <Icon name="book-open" className="w-10 h-10 sm:w-12 sm:h-12 text-[#F5E6C8]" />
                        </div>
                        <div className="text-center md:text-left">
                            <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-[#3B0F0F] mb-2 tracking-tight">
                                {book.name}
                            </h1>
                            <p className="text-[#5D4037] text-base font-light leading-relaxed max-w-2xl">{book.description}</p>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="mb-8 sticky top-4 z-30 flex justify-center">
                            <div className="flex items-center bg-[#FAF5ED]/95 backdrop-blur-xl rounded-full p-1.5 border border-[#E8DFC9] shadow-md">
                                <button
                                    onClick={() => setActiveTab('sanskrit')}
                                    className={`py-2 px-7 rounded-full font-bold text-xs uppercase tracking-widest transition-all duration-300 ${activeTab === 'sanskrit' ? 'bg-[#6B1717] text-white shadow-xs' : 'text-[#6D4C41] hover:text-[#3B0F0F]'}`}
                                >
                                    Sanskrit
                                </button>
                                <button
                                    onClick={() => setActiveTab('english')}
                                    className={`py-2 px-7 rounded-full font-bold text-xs uppercase tracking-widest transition-all duration-300 ${activeTab === 'english' ? 'bg-[#6B1717] text-white shadow-xs' : 'text-[#6D4C41] hover:text-[#3B0F0F]'}`}
                                >
                                    Translation
                                </button>
                            </div>
                        </div>

                        <div className="animate-fade-in relative">
                            {renderChapterContent()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
