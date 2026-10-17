import React, { useState, useEffect, useCallback } from 'react';
import { Temple, YatraPlanItem, YatraPlanSettings, TravelMode } from '../types';
import { useToast } from '../contexts/ToastContext';

export const useYatraPlan = () => {
  const { addToast } = useToast();

  const [yatraPlan, setYatraPlan] = useState<YatraPlanItem[]>(() => {
    try {
      const savedPlan = localStorage.getItem('yatraPlan');
      if (!savedPlan) return [];
      let parsedPlan = JSON.parse(savedPlan);
      // Migration logic: check if it's the old Temple[] format
      if (parsedPlan.length > 0 && parsedPlan[0].temple === undefined && parsedPlan[0].name !== undefined) {
        parsedPlan = parsedPlan.map((temple: Temple) => ({
          temple,
          visitDate: new Date().toISOString().split('T')[0],
          travelMode: 'Car' as TravelMode
        }));
      }

      // Ensure all items have a priority property for backward compatibility
      return parsedPlan.map((item: any) => ({
        ...item,
        priority: item.priority || 'Medium',
      }));
    } catch {
      return [];
    }
  });

  const [yatraPlanSettings, setYatraPlanSettings] = useState<YatraPlanSettings>(() => {
    try {
      const saved = localStorage.getItem('dharma-setu-yatra-settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.startDate !== 'string') {
          parsed.startDate = new Date().toISOString().split('T')[0];
        }
        return parsed;
      }
    } catch { }
    return {
      numberOfPersons: 1,
      familyMembers: [],
      accommodationTier: 'Comfort (3-star Hotels)',
      foodPreference: 'Satvik',
      transportMode: 'Shared AC Coach',
      startDate: new Date().toISOString().split('T')[0],
      budget: 50000,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem('yatraPlan', JSON.stringify(yatraPlan));
    } catch (error) {
      console.error('Failed to save yatra plan to localStorage', error);
      addToast('Could not save your Yatra plan. Your browser storage might be full.', 'error');
    }
  }, [yatraPlan, addToast]);

  useEffect(() => {
    try {
      localStorage.setItem('dharma-setu-yatra-settings', JSON.stringify(yatraPlanSettings));
    } catch {
      addToast('Could not save your Yatra settings.', 'error');
    }
  }, [yatraPlanSettings, addToast]);

  const toggleInYatraPlan = useCallback((temple: Temple) => {
    setYatraPlan(prevPlan => {
      const isInPlan = prevPlan.some(item => item.temple.id === temple.id);
      if (isInPlan) {
        addToast(`${temple.name} removed from your Yatra.`, 'info');
        return prevPlan.filter(item => item.temple.id !== temple.id);
      } else {
        addToast(`${temple.name} added to your Yatra!`, 'success');
        const newItem: YatraPlanItem = {
          temple,
          visitDate: new Date().toISOString().split('T')[0],
          travelMode: 'Car',
          priority: 'Medium'
        };
        return [...prevPlan, newItem];
      }
    });
  }, [addToast]);

  const removeFromYatraPlan = useCallback((templeId: number) => {
    setYatraPlan(prevPlan => prevPlan.filter(item => item.temple.id !== templeId));
  }, []);

  const updateYatraPlanItem = useCallback((templeId: number, updates: Partial<Omit<YatraPlanItem, 'temple'>>) => {
    setYatraPlan(prevPlan =>
      prevPlan.map(item =>
        item.temple.id === templeId ? { ...item, ...updates } : item
      )
    );
  }, []);

  const isInYatraPlan = useCallback((templeId: number): boolean => {
    return yatraPlan.some(item => item.temple.id === templeId);
  }, [yatraPlan]);

  return {
    yatraPlan,
    setYatraPlan,
    yatraPlanSettings,
    setYatraPlanSettings,
    toggleInYatraPlan,
    removeFromYatraPlan,
    updateYatraPlanItem,
    isInYatraPlan,
  };
};
