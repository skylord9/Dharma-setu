import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { YatraPlanItem, YatraPlanSettings, Temple, TravelMode } from '../types';
import { useToast } from './ToastContext';

interface YatraPlannerContextType {
  yatraPlan: YatraPlanItem[];
  setYatraPlan: React.Dispatch<React.SetStateAction<YatraPlanItem[]>>;
  yatraPlanSettings: YatraPlanSettings;
  setYatraPlanSettings: React.Dispatch<React.SetStateAction<YatraPlanSettings>>;
  toggleInYatraPlan: (temple: Temple) => void;
  isInYatraPlan: (id: number) => boolean;
}

const YatraPlannerContext = createContext<YatraPlannerContextType | undefined>(undefined);

export const YatraPlannerProvider = ({ children }: { children: ReactNode }) => {
  const { addToast } = useToast();

  const [yatraPlan, setYatraPlan] = useState<YatraPlanItem[]>(() => {
    try {
      const savedPlan = localStorage.getItem('yatraPlan');
      if (!savedPlan) return [];
      let parsedPlan = JSON.parse(savedPlan);
      if (parsedPlan.length > 0 && parsedPlan[0].temple === undefined && parsedPlan[0].name !== undefined) {
        parsedPlan = parsedPlan.map((temple: Temple) => ({
          temple: temple,
          visitDate: new Date().toISOString().split('T')[0],
          travelMode: 'Car' as TravelMode
        }));
      }
      return parsedPlan.map((item: any) => ({
        ...item,
        priority: item.priority || 'Medium',
      }));
    } catch (error) {
      console.error('Failed to load yatra plan from localStorage:', error);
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
    } catch (error) {
      console.error('Failed to load yatra settings from localStorage:', error);
    }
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
      console.error("Failed to save yatra plan to localStorage", error);
      addToast("Could not save your Yatra plan. Your browser storage might be full.", "error");
    }
  }, [yatraPlan, addToast]);

  useEffect(() => {
    try {
      localStorage.setItem('dharma-setu-yatra-settings', JSON.stringify(yatraPlanSettings));
    } catch (error) {
      addToast("Could not save your Yatra settings.", "error");
    }
  }, [yatraPlanSettings, addToast]);

  const toggleInYatraPlan = useCallback((temple: Temple) => {
    setYatraPlan(prev => {
      const exists = prev.some(item => item.temple.id === temple.id);
      if (exists) {
        return prev.filter(item => item.temple.id !== temple.id);
      } else {
        return [
          ...prev,
          {
            temple,
            visitDate: new Date().toISOString().split('T')[0],
            travelMode: 'Car' as TravelMode,
            priority: 'Medium'
          }
        ];
      }
    });
  }, []);

  const isInYatraPlan = useCallback((id: number) => {
    return yatraPlan.some(item => item.temple.id === id);
  }, [yatraPlan]);

  const value = {
    yatraPlan,
    setYatraPlan,
    yatraPlanSettings,
    setYatraPlanSettings,
    toggleInYatraPlan,
    isInYatraPlan,
  };

  return (
    <YatraPlannerContext.Provider value={value}>
      {children}
    </YatraPlannerContext.Provider>
  );
};

export const useYatraPlanner = () => {
  const context = useContext(YatraPlannerContext);
  if (context === undefined) {
    throw new Error('useYatraPlanner must be used within a YatraPlannerProvider');
  }
  return context;
};
