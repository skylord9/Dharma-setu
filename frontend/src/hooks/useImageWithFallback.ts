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
export const useImageWithFallback = (defaultSrc: string, fallbackSrc: string, itemName: string = 'Spiritual Item', itemType: ItemImageType = 'general') => {
  const [status, setStatus] = useState<ImageStatus>('loading');
  const [currentSrc, setCurrentSrc] = useState(() => {
    if (defaultSrc && defaultSrc.trim() !== '') return defaultSrc;
    if (fallbackSrc && fallbackSrc.trim() !== '') return fallbackSrc;
    return getItemFallbackImage(itemName, itemType);
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setStatus('loading');
    setAttempt(0);
    if (!defaultSrc || defaultSrc.trim() === '') {
      setCurrentSrc(fallbackSrc && fallbackSrc.trim() !== '' ? fallbackSrc : getItemFallbackImage(itemName, itemType));
    } else {
      setCurrentSrc(defaultSrc);
    }
  }, [defaultSrc, fallbackSrc, itemName, itemType]);

  const onLoad = useCallback(() => {
    setStatus('loaded');
  }, []);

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
