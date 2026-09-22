import { useState, useEffect, useCallback } from 'react';
import { Task, Category, YatraPlanItem, YatraPlanSettings, TravelMode, Temple } from '../types';
import { useToast } from '../contexts/ToastContext';

export const useAppData = () => {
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

  const getUserLocation = useCallback((): Promise<{ latitude: number, longitude: number }> => {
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

  return {
    tasks,
    setTasks,
    categories,
    setCategories,
    notificationPermission,
    userLocation,
    getUserLocation,
    requestNotificationPermission,
    yatraPlan,
    setYatraPlan,
    yatraPlanSettings,
    setYatraPlanSettings
  };
};
