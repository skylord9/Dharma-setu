import { useState, useEffect, useCallback } from 'react';
import { Task, Category } from '../types';
import { useToast } from '../contexts/ToastContext';
import { useModal } from '../contexts/ModalContext';

export const useTaskManager = () => {
  const { addToast } = useToast();
  const { closeModal } = useModal();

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

  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('dharma-setu-tasks', JSON.stringify(tasks));
    } catch {
      addToast('Could not save tasks.', 'error');
    }
  }, [tasks, addToast]);

  useEffect(() => {
    try {
      localStorage.setItem('dharma-setu-categories', JSON.stringify(categories));
    } catch {
      addToast('Could not save categories.', 'error');
    }
  }, [categories, addToast]);

  const requestNotificationPermission = useCallback(async (): Promise<NotificationPermission> => {
    if (!('Notification' in window)) {
      addToast('This browser does not support desktop notifications.', 'info');
      return 'denied';
    }
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    if (permission === 'granted') {
      addToast('Notification permission granted!', 'success');
    } else {
      addToast('Notification permission denied.', 'info');
    }
    return permission;
  }, [addToast]);

  const handleSetTask = useCallback(async (taskData: Omit<Task, 'id'>) => {
    let permission = notificationPermission;
    if (permission === 'default') {
      permission = await requestNotificationPermission();
    }
    if (permission !== 'granted') {
      addToast('Please enable notifications in your browser settings to receive alerts.', 'info');
    }
    const newTask: Task = { ...taskData, id: Date.now() };
    setTasks(prev => [...prev, newTask]);
    addToast(`Task set for ${taskData.itemName}.`, 'success');
  }, [notificationPermission, requestNotificationPermission, addToast]);

  const handleDeleteTask = useCallback((id: number) => {
    setTasks(prev => prev.filter(r => r.id !== id));
    addToast('Task deleted.', 'info');
  }, [addToast]);

  // Task due notification interval
  useEffect(() => {
    const interval = setInterval(() => {
      try {
        const now = Date.now();
        const dueTasks = tasks.filter(r => {
          const taskTime = new Date(r.dateTime).getTime();
          return !isNaN(taskTime) && taskTime <= now;
        });

        if (dueTasks.length > 0 && notificationPermission === 'granted') {
          dueTasks.forEach(task => {
            try {
              const taskName = task.itemName || 'Scheduled Task';
              new Notification(`Task Due: ${taskName}`, {
                body: task.note || "It's time for your scheduled event.",
                icon: '/favicon.svg',
                tag: String(task.id)
              });
            } catch (err) {
              console.error('Failed to create notification:', err);
            }
          });
          setTasks(currentTasks => currentTasks.filter(r => !dueTasks.some(due => due.id === r.id)));
        }
      } catch (err) {
        console.error('Error in task notification interval:', err);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [tasks, notificationPermission]);

  const addCategory = useCallback((category: Omit<Category, 'id'>) => {
    const newCategory: Category = { ...category, id: Date.now() };
    setCategories(prev => [...prev, newCategory]);
    addToast(`Category "${category.name}" created.`, 'success');
    closeModal();
  }, [addToast, closeModal]);

  const updateCategory = useCallback((category: Category) => {
    setCategories(prev => prev.map(c => c.id === category.id ? category : c));
    addToast(`Category "${category.name}" updated.`, 'success');
    closeModal();
  }, [addToast, closeModal]);

  const deleteCategory = useCallback((id: number) => {
    setTasks(prev => prev.map(task => task.categoryId === id ? { ...task, categoryId: undefined } : task));
    setCategories(prev => prev.filter(c => c.id !== id));
    addToast('Category deleted.', 'info');
  }, [addToast]);

  return {
    tasks,
    setTasks,
    categories,
    setCategories,
    notificationPermission,
    requestNotificationPermission,
    handleSetTask,
    handleDeleteTask,
    addCategory,
    updateCategory,
    deleteCategory,
  };
};
