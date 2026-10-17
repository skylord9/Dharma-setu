import { useState, useEffect, useCallback } from 'react';
import { getItemFallbackImage, ItemImageType } from './useItemImage';

type ImageStatus = 'loading' | 'loaded' | 'error';

/**
 * A custom hook to reliably handle image source fallbacks with loading states.
 * @param defaultSrc The primary image URL.
 * @param fallbackSrc The URL to use if the primary one fails.
 * @param itemName The name of the item to generate a unique SVG for.
 * @param itemType The type of item (temple, pooja, event, etc).
 */
const loadedImageCache = new Set<string>();

const isValidSpiritualImage = (src?: string | null): boolean => {
  if (!src || typeof src !== 'string' || src.trim() === '') return false;
  const s = src.trim();
  // Reject 1-pixel test base64 dots
  if (s.startsWith('data:image') && s.length < 300) return false;
  // Reject broken batch mocks
  if (s.includes('?batch=')) return false;
  // Reject modern concrete office building photo
  if (s.includes('photo-1609766857041-ed402ea8069a')) return false;
  return true;
};

export const useImageWithFallback = (defaultSrc: string, fallbackSrc: string, itemName: string = 'Spiritual Item', itemType: ItemImageType = 'general') => {
  const getInitial = () => {
    if (isValidSpiritualImage(defaultSrc)) return defaultSrc;
    if (isValidSpiritualImage(fallbackSrc)) return fallbackSrc;
    return getItemFallbackImage(itemName, itemType);
  };

  const initialSrc = getInitial();
  const isPrecached = initialSrc.startsWith('data:image/svg+xml') || loadedImageCache.has(initialSrc);

  const [status, setStatus] = useState<ImageStatus>(isPrecached ? 'loaded' : 'loading');
  const [currentSrc, setCurrentSrc] = useState(initialSrc);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const target = isValidSpiritualImage(defaultSrc)
      ? defaultSrc
      : (isValidSpiritualImage(fallbackSrc) ? fallbackSrc : getItemFallbackImage(itemName, itemType));
    
    if (target.startsWith('data:image/svg+xml') || loadedImageCache.has(target)) {
      setStatus('loaded');
    } else {
      setStatus('loading');
    }
    setAttempt(0);
    setCurrentSrc(target);
  }, [defaultSrc, fallbackSrc, itemName, itemType]);

  const onLoad = useCallback(() => {
    if (currentSrc) loadedImageCache.add(currentSrc);
    setStatus('loaded');
  }, [currentSrc]);

  const onError = useCallback(() => {
    setAttempt(prev => {
      const next = prev + 1;
      if (next === 1 && fallbackSrc && fallbackSrc !== currentSrc) {
        setCurrentSrc(fallbackSrc);
        setStatus('loading');
      } else {
        // Automatically switch to rich custom-designed sacred art SVG
        setCurrentSrc(getItemFallbackImage(itemName, itemType));
        setStatus('loaded');
      }
      return next;
    });
  }, [currentSrc, fallbackSrc, itemName, itemType]);

  return { imgSrc: currentSrc, status, onLoad, onError };
};
