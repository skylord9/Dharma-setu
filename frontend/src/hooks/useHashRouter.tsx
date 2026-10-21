import { useState, useEffect, useRef } from 'react';
import { View } from '../types';

interface Route {
    view: View;
    id: string | null;
}

export const useHashRouter = (): Route => {
    const [currentHash, setCurrentHash] = useState(window.location.hash);
    const prevHashRef = useRef(currentHash);

    useEffect(() => {
        const handleHashChange = () => {
            const newHash = window.location.hash;
            setCurrentHash(newHash);

            // Scroll main content to top when the view (first segment) changes
            const prevParts = prevHashRef.current.replace(/^#\/?|\/$/g, '').split('/');
            const newParts = newHash.replace(/^#\/?|\/$/g, '').split('/');
            if (prevParts[0] !== newParts[0]) {
                const main = document.getElementById('main-content');
                if (main) {
                    main.scrollTo({ top: 0, behavior: 'instant' });
                } else {
                    window.scrollTo({ top: 0, behavior: 'instant' });
                }
            }
            prevHashRef.current = newHash;
        };
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    const hash = currentHash.replace(/^#\/?|\/$/g, ''); // Clean the hash
    const parts = hash.split('/');

    const view = (parts[0] || 'home') as View;
    const id = parts[1] || null;

    return { view, id };
};
