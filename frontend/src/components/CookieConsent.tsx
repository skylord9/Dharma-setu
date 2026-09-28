import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';

export const CookieConsent = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem('dharma-cookie-consent');
        if (!consent) {
            setIsVisible(true);
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem('dharma-cookie-consent', 'true');
        setIsVisible(false);
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="fixed bottom-0 left-0 right-0 z-[100] p-4 bg-[#2D0B0E] border-t border-[#D4AF37]/30 shadow-2xl text-[#FAF5ED]"
                >
                    <div className="container mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
                        <p className="text-sm text-[#FAF5ED]/90 flex-1 font-serif">
                            🪷 This sacred platform uses cookies to preserve your spiritual preferences, daily sankalpas, and authentic experience.
                        </p>
                        <div className="flex items-center gap-3 shrink-0">
                            <Link
                                to="/privacy"
                                className="px-4 py-2 text-xs font-serif font-medium text-[#E8C56A] hover:text-white transition-colors"
                                onClick={() => setIsVisible(false)}
                            >
                                Learn More
                            </Link>
                            <button
                                onClick={handleAccept}
                                className="px-6 py-2 text-xs font-serif font-bold bg-[#6B1717] hover:bg-[#801C1C] text-white border border-[#D4AF37]/40 rounded-full transition-all shadow-md active:scale-95 cursor-pointer"
                            >
                                Accept
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
