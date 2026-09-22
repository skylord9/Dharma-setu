import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Task, Category } from '../types';
import { useToast } from './ToastContext';

interface SpiritualJourneyContextType {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  notificationPermission: 'granted' | 'denied' | 'default';
  userLocation: { latitude: number; longitude: number } | null;
  getUserLocation: () => Promise<{ latitude: number; longitude: number }>;
  requestNotificationPermission: () => Promise<'granted' | 'denied' | 'default'>;
  deleteTask: (id: number) => void;
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (category: Category) => void;
  deleteCategory: (id: number) => void;
}

const SpiritualJourneyContext = createContext<SpiritualJourneyContextType | undefined>(undefined);

export const SpiritualJourneyProvider = ({ children }: { children: ReactNode }) => {
  const { addToast } = useToast();

  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem('dharma-setu-tasks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem('dharma-setu-categories');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [notificationPermission, setNotificationPermission] = useState<'granted' | 'denied' | 'default'>('default');
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  const getUserLocation = useCallback((): Promise<{ latitude: number; longitude: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        return reject(new Error("Geolocation is not supported by your browser."));
      }
      navigator.geolocation.getCurrentPosition(
        (position) => resolve(position.coords),
        (error) => reject(error),
        { timeout: 10000 }
      );
    });
  }, []);

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission as any);
    }
  }, []);

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const coords = await getUserLocation();
        setUserLocation(coords);
      } catch (error) {
        console.warn("Could not fetch user location for sanctuary:", error);
      }
    };
    fetchLocation();
  }, [getUserLocation]);

  useEffect(() => {
    try {
      localStorage.setItem('dharma-setu-tasks', JSON.stringify(tasks));
    } catch (error) {
      addToast("Could not save tasks.", "error");
    }
  }, [tasks, addToast]);

  useEffect(() => {
    try {
      localStorage.setItem('dharma-setu-categories', JSON.stringify(categories));
    } catch (error) {
      addToast("Could not save categories.", "error");
    }
  }, [categories, addToast]);

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      addToast("This browser does not support desktop notifications.", "info");
      return 'denied';
    }
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission as any);
    if (permission === 'granted') {
      addToast("Notification permission granted!", "success");
    } else {
      addToast("Notification permission denied.", "info");
    }
    return permission;
  };

  useEffect(() => {
    const interval = setInterval(() => {
      try {
        const now = new Date().getTime();
        const dueTasks = tasks.filter(r => {
          try {
            const taskTime = new Date(r.dateTime).getTime();
            return !isNaN(taskTime) && taskTime <= now;
          } catch {
            return false;
          }
        });

        if (dueTasks.length > 0 && notificationPermission === 'granted') {
          dueTasks.forEach(task => {
            try {
              const taskName = task.itemName || 'Scheduled Task';
              new Notification(`Task Due: ${taskName}`, {
                body: task.note || `It's time for your scheduled event.`,
                icon: '/favicon.svg',
                tag: String(task.id)
              });
            } catch (error) {
              console.error('Failed to create notification:', error);
            }
          });
          setTasks(currentTasks => currentTasks.filter(r => !dueTasks.some(due => due.id === r.id)));
        }
      } catch (error) {
        console.error('Error in task notification interval:', error);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [tasks, notificationPermission]);

  const deleteTask = useCallback((id: number) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const addCategory = useCallback((categoryData: Omit<Category, 'id'>) => {
    setCategories(prev => {
      const nextId = prev.length > 0 ? Math.max(...prev.map(c => c.id)) + 1 : 1;
      return [...prev, { ...categoryData, id: nextId }];
    });
  }, []);

  const updateCategory = useCallback((updated: Category) => {
    setCategories(prev => prev.map(c => c.id === updated.id ? updated : c));
  }, []);

  const deleteCategory = useCallback((id: number) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    setTasks(prevTasks => prevTasks.map(t => t.categoryId === id ? { ...t, categoryId: undefined } : t));
  }, []);

  const value = {
    tasks,
    setTasks,
    categories,
    setCategories,
    notificationPermission,
    userLocation,
    getUserLocation,
    requestNotificationPermission,
    deleteTask,
    addCategory,
    updateCategory,
    deleteCategory,
  };

  return (
    <SpiritualJourneyContext.Provider value={value}>
      {children}
    </SpiritualJourneyContext.Provider>
  );
};

export const useSpiritualJourney = () => {
  const context = useContext(SpiritualJourneyContext);
  if (context === undefined) {
    throw new Error('useSpiritualJourney must be used within a SpiritualJourneyProvider');
  }
  return context;
};
