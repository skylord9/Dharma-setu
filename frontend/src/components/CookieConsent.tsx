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
                    className="fixed bottom-0 left-0 right-0 z-[100] p-4 bg-stone-900 border-t border-stone-700 shadow-2xl"
                >
                    <div className="container mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
                        <p className="text-sm text-stone-300 flex-1">
                            This platform uses cookies for authentication and personalization. By continuing you agree to our Privacy Policy.
                        </p>
                        <div className="flex items-center gap-3 shrink-0">
                            <Link
                                to="/privacy"
                                className="px-4 py-2 text-sm font-medium text-stone-300 hover:text-white transition-colors"
                                onClick={() => setIsVisible(false)}
                            >
                                Learn More
                            </Link>
                            <button
                                onClick={handleAccept}
                                className="px-6 py-2 text-sm font-bold bg-primary text-white rounded-full hover:bg-primary-dark transition-colors shadow-lg"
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
