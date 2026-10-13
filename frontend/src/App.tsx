
import React, { useMemo, useState, useEffect, useCallback, Suspense, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as api from './services/apiService';
import { Language, DarshanBookingDetails, PoojaBookingDetails, DonationOption, Pandit, View, Temple, MajorEvent, TempleSubmissionData, Book, Festival, Pooja, Yatra, User, TaskType, YatraBookingDetails, CustomYatraBookingDetails, YatraQuoteRequest, YatraPlanItem, TravelMode, Task, YatraPlanSettings, FamilyMember, Category } from './types';
import { I18N_DATA } from './constants';
import { useAuth } from './contexts/AuthContext';
import { useToast } from './contexts/ToastContext';
import { useModal } from './contexts/ModalContext';
import { useHashRouter } from './hooks/useHashRouter';
import { useTheme } from './contexts/ThemeContext';
import { useNotifications } from './contexts/NotificationContext';

// Core layout components (always loaded)
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Icon } from './components/Icon';
import { FloatingDock } from './components/FloatingDock';
import { AnimatedBackground } from './components/AnimatedBackground';
import { AmritCollector } from './components/AmritCollector';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SplashScreen } from './components/SplashScreen';
import { NetworkStatus } from './components/NetworkStatus';
import { Home } from './components/Home';
import { WelcomeFlow } from './components/WelcomeFlow';

// Eagerly loaded modals (commonly opened)
import { LoginModal } from './components/LoginModal';
import { ConfirmationModal } from './components/ConfirmationModal';
import { BookingConfirmationModal } from './components/BookingConfirmationModal';

// Lazy-loaded page views
const GridView = React.lazy(() => import('./components/GridView').then(m => ({ default: m.GridView })));
const TempleDetail = React.lazy(() => import('./components/TempleDetail').then(m => ({ default: m.TempleDetail })));
const EventDetail = React.lazy(() => import('./components/EventDetail').then(m => ({ default: m.EventDetail })));
const BookReader = React.lazy(() => import('./components/BookReader').then(m => ({ default: m.BookReader })));
const AdminDashboard = React.lazy(() => import('./components/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const SearchView = React.lazy(() => import('./components/SearchView').then(m => ({ default: m.SearchView })));
const ChantingZone = React.lazy(() => import('./components/SlokaWidget').then(m => ({ default: m.ChantingZone })));
const SettingsView = React.lazy(() => import('./components/SettingsView').then(m => ({ default: m.SettingsView })));
const KnowledgeView = React.lazy(() => import('./components/KnowledgeView').then(m => ({ default: m.KnowledgeView })));
const ChakraSanctuary = React.lazy(() => import('./components/ChakraSanctuary').then(m => ({ default: m.ChakraSanctuary })));
const YatraPlannerView = React.lazy(() => import('./components/YatraPlannerView').then(m => ({ default: m.YatraPlannerView })));
const SatsangView = React.lazy(() => import('./components/SatsangView').then(m => ({ default: m.SatsangView })));
const SavedInsights = React.lazy(() => import('./components/SavedInsights').then(m => ({ default: m.SavedInsights })));
const ChatRoom = React.lazy(() => import('./components/ChatRoom').then(m => ({ default: m.ChatRoom })));
const NearbyView = React.lazy(() => import('./components/NearbyView').then(m => ({ default: m.NearbyView })));
const StateSanctuary = React.lazy(() => import('./components/StateSanctuary').then(m => ({ default: m.StateSanctuary })));
const RestorationSanctuary = React.lazy(() => import('./components/RestorationSanctuary').then(m => ({ default: m.RestorationSanctuary })));
const RestorationSubmission = React.lazy(() => import('./components/RestorationSubmission').then(m => ({ default: m.RestorationSubmission })));
const DivyaMarga = React.lazy(() => import('./components/DivyaMarga').then(m => ({ default: m.DivyaMarga })));
const MeditationZone = React.lazy(() => import('./components/MeditationZone').then(m => ({ default: m.MeditationZone })));
const CosmosView = React.lazy(() => import('./components/CosmosView').then(m => ({ default: m.CosmosView })));
const DharmaMart = React.lazy(() => import('./components/DharmaMart').then(m => ({ default: m.DharmaMart })));
const VedasView = React.lazy(() => import('./components/VedasView').then(m => ({ default: m.VedasView })));
const ExploreView = React.lazy(() => import('./components/ExploreView').then(m => ({ default: m.ExploreView })));
const DocsView = React.lazy(() => import('./components/DocsView').then(m => ({ default: m.DocsView })));

import { SubscreenLoader, IshtaDevataModal } from './components/SubscreenLoader';
import { DharmaLoader } from './components/DharmaLoader';

// Lazy-loaded modals (opened on demand)
const UploadTempleModal = React.lazy(() => import('./components/UploadTempleModal').then(m => ({ default: m.UploadTempleModal })));
const ChangeTempleImageModal = React.lazy(() => import('./components/ChangeTempleImageModal').then(m => ({ default: m.ChangeTempleImageModal })));
const YatraDetailModal = React.lazy(() => import('./components/YatraDetailModal').then(m => ({ default: m.YatraDetailModal })));
const LiveDarshanModal = React.lazy(() => import('./components/LiveDarshanModal').then(m => ({ default: m.LiveDarshanModal })));
const VRDarshanModal = React.lazy(() => import('./components/VRDarshanModal').then(m => ({ default: m.VRDarshanModal })));
const EcoInnovationModal = React.lazy(() => import('./components/EcoInnovationModal').then(m => ({ default: m.EcoInnovationModal })));
const DarshanBookingModal = React.lazy(() => import('./components/DarshanBookingModal').then(m => ({ default: m.DarshanBookingModal })));
const PoojaBookingModal = React.lazy(() => import('./components/PoojaBookingModal').then(m => ({ default: m.PoojaBookingModal })));
const PanditBookingModal = React.lazy(() => import('./components/PanditBookingModal').then(m => ({ default: m.PanditBookingModal })));
const DonationModal = React.lazy(() => import('./components/DonationModal').then(m => ({ default: m.DonationModal })));
const CrowdAlertModal = React.lazy(() => import('./components/CrowdAlertModal').then(m => ({ default: m.CrowdAlertModal })));
const PanditModal = React.lazy(() => import('./components/PanditModal').then(m => ({ default: m.PanditModal })));
const BookModal = React.lazy(() => import('./components/BookModal').then(m => ({ default: m.BookModal })));
const EventModal = React.lazy(() => import('./components/EventModal').then(m => ({ default: m.EventModal })));
const FestivalModal = React.lazy(() => import('./components/FestivalModal').then(m => ({ default: m.FestivalModal })));
const ImageDetailModal = React.lazy(() => import('./components/ImageDetailModal').then(m => ({ default: m.ImageDetailModal })));
const PoojaModal = React.lazy(() => import('./components/PoojaModal').then(m => ({ default: m.PoojaModal })));
const YatraModal = React.lazy(() => import('./components/YatraModal').then(m => ({ default: m.YatraModal })));
const UserModal = React.lazy(() => import('./components/UserModal').then(m => ({ default: m.UserModal })));
const ManageTemplePoojasModal = React.lazy(() => import('./components/ManageTemplePoojasModal').then(m => ({ default: m.ManageTemplePoojasModal })));
const MeditationModal = React.lazy(() => import('./components/MeditationModal').then(m => ({ default: m.MeditationModal })));
const YatraBookingModal = React.lazy(() => import('./components/YatraBookingModal').then(m => ({ default: m.YatraBookingModal })));
const AIGuruModal = React.lazy(() => import('./components/AIGuruModal').then(m => ({ default: m.AIGuruModal })));
const YatraQuoteModal = React.lazy(() => import('./components/YatraQuoteModal').then(m => ({ default: m.YatraQuoteModal })));
const UserProfileModal = React.lazy(() => import('./components/UserProfileModal').then(m => ({ default: m.UserProfileModal })));
const YatraPlannerModal = React.lazy(() => import('./components/YatraPlannerModal').then(m => ({ default: m.YatraPlannerModal })));
const PostCreationModal = React.lazy(() => import('./components/PostCreationModal').then(m => ({ default: m.PostCreationModal })));
const PanditRegistrationModal = React.lazy(() => import('./components/PanditRegistrationModal').then(m => ({ default: m.PanditRegistrationModal })));
const TaskModal = React.lazy(() => import('./components/ReminderModal').then(m => ({ default: m.TaskModal })));
const CategoryModal = React.lazy(() => import('./components/CategoryModal').then(m => ({ default: m.CategoryModal })));
const AIShopper = React.lazy(() => import('./components/AIShopper').then(m => ({ default: m.AIShopper })));
const SatvikTraceModal = React.lazy(() => import('./components/SatvikTraceModal').then(m => ({ default: m.SatvikTraceModal })));
const PanchangModal = React.lazy(() => import('./components/PanchangModal').then(m => ({ default: m.PanchangModal })));
const CommandPaletteModal = React.lazy(() => import('./components/CommandPaletteModal').then(m => ({ default: m.CommandPaletteModal })));


interface PanditBookingDetails {
  date: Date;
  timeSlot: string;
}

export const App = () => {
  const [language, setLanguage] = React.useState<Language>(Language.EN);
  const { currentUser, userLoading, logout } = useAuth();
  const { modalType, modalProps, openModal, closeModal } = useModal();
  const { addToast } = useToast();
  const { view, id } = useHashRouter();

  const [showSplash, setShowSplash] = React.useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(() => !localStorage.getItem('dharmasetu_onboarded'));
  const { theme } = useTheme();
  const { addNotification } = useNotifications();

  const [showDevataModal, setShowDevataModal] = useState(false);

  useEffect(() => {
    if (!showSplash && !showWelcome && localStorage.getItem('dharmasetu_ishta_devata') === null) {
      setShowDevataModal(true);
    }
  }, [showSplash, showWelcome]);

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

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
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
  }, []);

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
    setNotificationPermission(permission);
    if (permission === 'granted') {
      addToast("Notification permission granted!", "success");
    } else {
      addToast("Notification permission denied.", "info");
    }
    return permission;
  };

  const handleSetTask = async (taskData: Omit<Task, 'id'>) => {
    let permission = notificationPermission;
    if (permission === 'default') {
      permission = await requestNotificationPermission();
    }
    if (permission !== 'granted') {
      addToast("Please enable notifications in your browser settings to receive alerts.", "info");
    }
    const newTask: Task = { ...taskData, id: Date.now() };
    setTasks(prev => [...prev, newTask]);
    addToast(`Task set for ${taskData.itemName}.`, 'success');
  };

  const handleDeleteTask = (id: number) => {
    setTasks(prev => prev.filter(r => r.id !== id));
    addToast("Task deleted.", "info");
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const dueTasks = tasks.filter(r => new Date(r.dateTime).getTime() <= now);

      if (dueTasks.length > 0 && notificationPermission === 'granted') {
        dueTasks.forEach(task => {
          new Notification(`Task Due: ${task.itemName}`, {
            body: task.note || `It's time for your scheduled event.`,
            icon: '/favicon.svg',
            tag: String(task.id) // Use a tag to prevent duplicate notifications if checker runs fast
          });
        });
        // Remove triggered tasks
        setTasks(currentTasks => currentTasks.filter(r => !dueTasks.some(due => due.id === r.id)));
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [tasks, notificationPermission]);

  const addCategory = (category: Omit<Category, 'id'>) => {
    const newCategory = { ...category, id: Date.now() };
    setCategories(prev => [...prev, newCategory]);
    addToast(`Category "${category.name}" created.`, 'success');
    closeModal();
  };

  const updateCategory = (category: Category) => {
    setCategories(prev => prev.map(c => c.id === category.id ? category : c));
    addToast(`Category "${category.name}" updated.`, 'success');
    closeModal();
  };

  const deleteCategory = (id: number) => {
    setTasks(prev => prev.map(task => task.categoryId === id ? { ...task, categoryId: undefined } : task));
    setCategories(prev => prev.filter(c => c.id !== id));
    addToast("Category deleted.", "info");
  };

  const [yatraPlan, setYatraPlan] = React.useState<YatraPlanItem[]>(() => {
    try {
      const savedPlan = localStorage.getItem('yatraPlan');
      if (!savedPlan) return [];
      let parsedPlan = JSON.parse(savedPlan);
      // Migration logic: check if it's the old Temple[] format
      if (parsedPlan.length > 0 && parsedPlan[0].temple === undefined && parsedPlan[0].name !== undefined) {
        parsedPlan = parsedPlan.map((temple: Temple) => ({ // Don't return here, just transform
          temple: temple,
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

  const t = useMemo(() => I18N_DATA[language], [language]);

  const handleSplashFinished = useCallback(() => {
    setShowSplash(false);
  }, []);

  const setView = useCallback((newView: View, newId?: string | number) => {
    const clean = newView === 'home' || !newView ? 'home' : newView;
    window.location.hash = newId ? `#/${clean}/${newId}` : `#/${clean}`;
  }, []);

  useEffect(() => {
    if (view === 'profile') {
      setView('settings');
    }
  }, [view]);

  useEffect(() => {
    if (view === 'satsang' && !currentUser && !userLoading) {
      addToast("Please log in to join the Satsang.", "info");
    }
  }, [view, currentUser, userLoading, addToast]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) { // md breakpoint
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Check for Cmd+K (Mac) or Ctrl+K (Windows)
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        openModal('commandPalette');
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [openModal]);

  const handleLogout = () => {
    logout();
    setView('home');
    addToast("You've been logged out.", 'info');
  };

  // --- Yatra Plan Handlers ---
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

  // --- Modal Handlers ---
  const handleDarshanBooking = async (details: DarshanBookingDetails) => {
    if (!currentUser || !modalProps.temple) return;
    try {
      const result = await api.bookDarshan(modalProps.temple, details, currentUser, currentUser.token!);
      addToast(result.message, 'success');
      addNotification({ title: 'Darshan Booked', message: `Darshan at ${modalProps.temple.name} confirmed!`, type: 'booking', icon: 'eye' });
      await api.completeSpiritualTask(currentUser.id, 'darshan', currentUser.token);
      addToast("You've completed the 'Visit a Temple' task!", 'success');
      closeModal();
      openModal('bookingConfirmation', { type: 'Darshan', itemName: modalProps.temple.name, details, temple: modalProps.temple });
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handlePoojaBooking = async (details: PoojaBookingDetails) => {
    if (!currentUser) return;
    try {
      const result = await api.bookPooja(details, currentUser, currentUser.token!);
      addToast(result.message, 'success');
      addNotification({ title: 'Pooja Booked', message: `${details.pooja.name} pooja booking confirmed!`, type: 'booking', icon: 'flame' });
      closeModal();
      openModal('bookingConfirmation', { type: 'Pooja', itemName: details.pooja.name, details, temple: details.temple });
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleYatraBooking = async (details: YatraBookingDetails) => {
    if (!currentUser) return;
    try {
      const result = await api.bookYatra(details, currentUser, currentUser.token!);
      addToast(result.message, 'success');
      addNotification({ title: 'Yatra Booked', message: `${details.yatra.name} pilgrimage booking confirmed!`, type: 'booking', icon: 'compass' });
      closeModal();
      openModal('bookingConfirmation', { type: 'Yatra', itemName: details.yatra.name, details });
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleYatraQuoteRequest = async (details: YatraQuoteRequest) => {
    if (!currentUser) return;
    try {
      const result = await api.submitYatraQuoteRequest(details, currentUser);
      addToast(result.message, 'success');
      closeModal();
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handlePanditBooking = async (details: { date: Date, timeSlot: string }) => {
    if (!currentUser || !modalProps.pandit || !modalProps.event) return;
    try {
      const result = await api.bookPandit(modalProps.pandit, modalProps.event, currentUser, details);
      addToast(result.message, 'success');
      closeModal();
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleDonation = async (amount: number, purpose: DonationOption) => {
    if (!currentUser) return;
    try {
      const result = await api.makeDonation(amount, purpose, currentUser, modalProps.temple);
      addToast(result.message, 'success');
      addNotification({ title: 'Donation Received', message: `₹${amount} donated for ${purpose.title}. Thank you for your seva!`, type: 'booking', icon: 'heart-hand' });
      await api.completeSpiritualTask(currentUser.id, 'seva', currentUser.token);
      addToast("You've completed the 'Offer Seva' task!", 'success');
      closeModal();
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleTempleSubmission = async (templeData: TempleSubmissionData) => {
    try {
      if (currentUser) {
        const result = await api.submitTemple(templeData, currentUser);
        addToast(result.message, 'success');
      } else {
        await api.addDirectTemple({
          name: templeData.name,
          location: templeData.location,
          history: templeData.history,
          imageUrl: templeData.imageUrl,
          darshanTimings: templeData.darshanTimings,
        });
        addToast('Sacred temple added successfully to Dharma Setu!', 'success');
      }
      closeModal();
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleUpdatePoojaAssociations = async (templeId: number, selectedPoojaIds: number[]) => {
    if (!currentUser?.token) return;
    try {
      const result = await api.updatePoojaAssociationsForTemple(templeId, selectedPoojaIds, currentUser.token);
      addToast(result.message, 'success');
      closeModal();
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleCompleteMeditation = async () => {
    if (!currentUser) return;
    try {
      await api.completeSpiritualTask(currentUser.id, 'meditate', currentUser.token);
      addToast(t.meditationComplete, 'success');
      closeModal();
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleSevaClick = () => {
    if (currentUser) {
      openModal('donation');
    } else {
      openModal('login');
    }
  };

  const getUserLocation = (): Promise<{ latitude: number, longitude: number }> => {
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
  };

  const handleDarshanClick = async (temple: Temple) => {
    if (!currentUser) {
      openModal('login');
      return;
    }

    const highCrowd = temple.crowdLevel === 'High' || temple.crowdLevel === 'Very High';

    if (highCrowd) {
      addToast("High crowd detected, searching for a nearby alternative...", 'info');
      const allTemples = await api.getTemples(language);
      let alternativeTemple: Temple | null = null;

      try {
        const userCoords = await getUserLocation();
        alternativeTemple = api.findClosestAlternative(userCoords, temple.id, allTemples);
      } catch (error) {
        addToast("Could not get location. Finding best available alternative.", 'info');
        const originalCity = temple.location.split(',')[0].trim();
        const alternativeInCity = allTemples.find(t =>
          t.id !== temple.id &&
          (t.crowdLevel === 'Low' || t.crowdLevel === 'Medium') &&
          t.location.includes(originalCity)
        );
        alternativeTemple = alternativeInCity || allTemples.find(t =>
          t.id !== temple.id && (t.crowdLevel === 'Low' || t.crowdLevel === 'Medium')
        ) || null;
      }

      if (alternativeTemple) {
        const allPoojas = await api.getPoojas(language);
        const alternativePoojas = allPoojas.filter(p => p.templeIds?.includes(alternativeTemple!.id));

        openModal('crowdAlert', {
          originalTemple: temple,
          alternativeTemple: alternativeTemple,
          alternativePoojas: alternativePoojas,
          onProceed: () => { closeModal(); openModal('darshanBooking', { temple }); },
          onExploreAlternative: () => { closeModal(); setView('templeDetail', alternativeTemple!.id); },
          onBookPooja: (pooja: Pooja) => { openModal('poojaBooking', { pooja, temple: alternativeTemple }); }
        });
      } else {
        openModal('darshanBooking', { temple });
      }
    } else {
      openModal('darshanBooking', { temple });
    }
  };


  const renderView = () => {
    const yatraPlanProps = { yatraPlan: yatraPlan.map(item => item.temple), isInYatraPlan, onToggleYatraPlan: toggleInYatraPlan, onMenuClick: () => setIsSidebarOpen(true) };
    switch (view) {
      case 'home':
        return <Home t={t} language={language} setLanguage={setLanguage} onDarshanClick={handleDarshanClick} {...yatraPlanProps} />;
      case 'temples':
      case 'poojas':
      case 'yatras':
      case 'events':
        return <GridView type={view} t={t} onDarshanClick={handleDarshanClick} language={language} {...yatraPlanProps} />;
      case 'knowledge':
        return <KnowledgeView t={t} language={language} />;
      case 'chantingZone':
        return <ChantingZone t={t} />;
      case 'chakraSanctuary':
        return <ChakraSanctuary user={currentUser} t={t} />;
      case 'yatraPlanner':
        return <YatraPlannerView t={t} language={language} />;
      case 'satsang':
        if (!currentUser) {
          return <Home t={t} language={language} onDarshanClick={handleDarshanClick} {...yatraPlanProps} />;
        }
        if (id) {
          const roomId = parseInt(id, 10);
          return !isNaN(roomId) ? <ChatRoom roomId={roomId} t={t} /> : <SatsangView t={t} />;
        }
        return <SatsangView t={t} />;
      case 'search':
        return <SearchView query={id!} t={t} language={language} {...yatraPlanProps} />;
      case 'templeDetail':
        return <TempleDetail templeId={id!} t={t} language={language} onDarshanClick={handleDarshanClick} {...yatraPlanProps} />;
      case 'eventDetail':
        return <EventDetail eventId={id!} t={t} language={language} />;
      case 'bookReader':
        return <BookReader bookId={id!} t={t} language={language} />;
      case 'settings':
        return currentUser ? <SettingsView user={currentUser} t={t} setLang={setLanguage} currentLang={language} /> : <Home t={t} language={language} onDarshanClick={handleDarshanClick} {...yatraPlanProps} />;
      case 'dashboard':
        return currentUser?.role === 'admin' ? <AdminDashboard t={t} /> : <Home t={t} language={language} onDarshanClick={handleDarshanClick} {...yatraPlanProps} />;
      case 'savedInsights':
        return currentUser ? <SavedInsights t={t} /> : <Home t={t} language={language} onDarshanClick={handleDarshanClick} {...yatraPlanProps} />;
      case 'stateSanctuary':
        return <StateSanctuary t={t} language={language} onNavigate={setView} />;
      case 'restorationSanctuary':
        return <RestorationSanctuary t={t} language={language} onNavigate={setView} onDonate={(temple) => openModal('donation', { temple })} openModal={openModal} />;
      case 'restorationSubmission':
        return <RestorationSubmission t={t} language={language} onNavigate={setView} onSubmit={handleTempleSubmission} />;
      case 'divyaMarga':
        return <DivyaMarga t={t} language={language} onNavigate={setView} openModal={openModal} initialTab={id === 'sadhana' ? 'sadhana' : id === 'bookings' ? 'bookings' : 'explore'} />;
      case 'meditationZone':
        return <MeditationZone t={t} />;
      case 'cosmos':
        return <CosmosView t={t} />;
      case 'mart':
        return <DharmaMart t={t} language={language} />;
      case 'library':
        return <VedasView t={t} />;
      case 'explore':
        return <ExploreView t={t} />;
      case 'nearby':
        return <NearbyView t={t} language={language} {...yatraPlanProps} />;
      case 'docs':
        return <DocsView t={t} initialDocId={id} />;
      default:
        return <Home t={t} language={language} onDarshanClick={handleDarshanClick} {...yatraPlanProps} />;
    }
  };

  if (showSplash) {
    return <SplashScreen onFinished={handleSplashFinished} />;
  }

  const isHomeView = view === 'home' || (view as string) === '';

  return (
    <div className={`relative h-screen flex flex-col ${theme.className}`}>
      {/* Skip to main content link for keyboard/screen reader users */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[200] focus:bg-primary focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:font-bold focus:text-sm">
        Skip to main content
      </a>
      <NetworkStatus />
      <AnimatedBackground />
      <Sidebar
        currentLang={language}
        setLang={setLanguage}
        t={t}
        currentUser={currentUser}
        currentView={view}
        onSetView={setView}
        onLoginClick={() => openModal('login')}
        onSevaClick={handleSevaClick}
        logout={handleLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-40 backdrop-blur-xs animate-fade-in cursor-pointer"
          aria-hidden="true"
        />
      )}

      <div className="relative z-1 flex-1 flex flex-col h-screen overflow-hidden">
        <Header
          currentUser={currentUser}
          t={t}
          currentLang={language}
          setLang={setLanguage}
          onMenuClick={() => setIsSidebarOpen(true)}
          onUserClick={() => setView('settings')}
          onLoginClick={() => openModal('login')}
          isHomeOnDesktop={isHomeView}
        />
        <main id="main-content" className="flex-1 overflow-y-auto transition-colors duration-500 pb-24 bg-paper" aria-live="polite" aria-busy={userLoading}>
          {userLoading ? (
            <div role="status" className="flex justify-center items-center h-full min-h-[60vh]" aria-label={t.festivalsLoading}>
              <DharmaLoader text="Awakening Dharma Setu..." subtext="धर्मो रक्षति रक्षितः" size="lg" />
            </div>
          ) : (
            <ErrorBoundary>
              <Suspense fallback={<SubscreenLoader />}>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={view + (id || '')}
                      initial={{ opacity: 0, scale: 0.98, y: 15, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, scale: 0.98, y: -15, filter: 'blur(4px)' }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full"
                    >
                      {renderView()}
                    </motion.div>
                  </AnimatePresence>
              </Suspense>
            </ErrorBoundary>
          )}
        </main>
      </div>

      {/* Floating Yatra Plan Button with Tooltip */}
      {yatraPlan.length > 0 && view !== 'satsang' && (
        <div className="fixed bottom-36 sm:bottom-6 right-5 sm:right-28 z-40 group flex items-center">
          <div className="mr-3 px-3 py-1.5 rounded-full bg-[#3B0F0F]/90 backdrop-blur-md text-amber-200 text-xs font-serif font-bold shadow-lg border border-amber-400/30 whitespace-nowrap opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300 pointer-events-none flex items-center gap-1.5">
            <span>🧭</span>
            <span>Sacred Yatra Plan ({yatraPlan.length})</span>
          </div>

          <button
            onClick={() => openModal('yatraPlan', {
              plan: yatraPlan,
              settings: yatraPlanSettings,
              onRemove: removeFromYatraPlan,
              onUpdate: updateYatraPlanItem,
              onOpenPlanner: () => {
                closeModal();
                setView('yatraPlanner');
              }
            })}
            className="relative w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-[#801C1C] to-[#4A0E0E] text-white rounded-full shadow-xl flex items-center justify-center transform hover:scale-110 active:scale-95 transition-all duration-300 border-2 border-amber-300/50 cursor-pointer"
            aria-label={`View Yatra Plan with ${yatraPlan.length} temples`}
          >
            <Icon name="compass" className="w-7 h-7 sm:w-8 sm:h-8 text-amber-300 group-hover:rotate-45 transition-transform duration-500" />
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-xs">
              {yatraPlan.length}
            </span>
          </button>
        </div>
      )}

      {/* MODAL RENDERER */}
      <Suspense fallback={null}>
      {modalType === 'login' && <LoginModal onClose={closeModal} t={t} />}
      {modalType === 'uploadTemple' && <UploadTempleModal {...modalProps} onClose={closeModal} onSubmit={modalProps.onSubmit || handleTempleSubmission} />}
      {modalType === 'changeTempleImage' && modalProps.temple && <ChangeTempleImageModal temple={modalProps.temple} onClose={closeModal} onSuccess={modalProps.onSuccess} />}
      {modalType === 'changePoojaImage' && modalProps.pooja && <ChangeTempleImageModal pooja={modalProps.pooja} itemType="pooja" onClose={closeModal} onSuccess={modalProps.onSuccess} />}
      {modalType === 'changeYatraImage' && modalProps.yatra && <ChangeTempleImageModal yatra={modalProps.yatra} itemType="yatra" onClose={closeModal} onSuccess={modalProps.onSuccess} />}
      {modalType === 'yatraDetail' && modalProps.yatra && <YatraDetailModal yatra={modalProps.yatra} t={t} onClose={closeModal} onBook={() => openModal('yatraBooking', { yatra: modalProps.yatra })} />}
      {modalType === 'liveDarshan' && <LiveDarshanModal onClose={closeModal} />}
      {modalType === 'vrDarshan' && <VRDarshanModal onClose={closeModal} />}
      {modalType === 'darshanBooking' && modalProps.temple && <DarshanBookingModal temple={modalProps.temple} t={t} onClose={closeModal} onConfirm={handleDarshanBooking} />}
      {modalType === 'poojaBooking' && modalProps.pooja && <PoojaBookingModal pooja={modalProps.pooja} temple={modalProps.temple} t={t} onClose={closeModal} onConfirm={handlePoojaBooking} />}
      {modalType === 'yatraBooking' && modalProps.yatra && <YatraBookingModal yatra={modalProps.yatra} t={t} onClose={closeModal} onConfirm={handleYatraBooking} />}
      {modalType === 'panditBooking' && modalProps.pandit && modalProps.event && <PanditBookingModal pandit={modalProps.pandit} event={modalProps.event} t={t} onClose={closeModal} onConfirm={handlePanditBooking} />}
      {modalType === 'donation' && <DonationModal temple={modalProps.temple} t={t} onClose={closeModal} onConfirm={handleDonation} />}
      {modalType === 'crowdAlert' && modalProps.originalTemple && modalProps.alternativeTemple && <CrowdAlertModal {...modalProps} t={t} isOpen={modalType === 'crowdAlert'} onClose={closeModal} />}
      {modalType === 'panditAdmin' && <PanditModal {...modalProps} t={t} onClose={closeModal} />}
      {modalType === 'bookAdmin' && <BookModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'eventAdmin' && <EventModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'festivalAdmin' && <FestivalModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'poojaAdmin' && <PoojaModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'yatraAdmin' && <YatraModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'userAdmin' && modalProps.initialData && <UserModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'confirmation' && modalProps.onConfirm && <ConfirmationModal {...modalProps} isOpen={modalType === 'confirmation'} onClose={closeModal} />}
      {modalType === 'imageDetail' && modalProps.imageUrl && <ImageDetailModal imageUrl={modalProps.imageUrl} altText={modalProps.altText || 'Image'} onClose={closeModal} />}
      {modalType === 'manageTemplePoojas' && modalProps.temple && <ManageTemplePoojasModal temple={modalProps.temple} t={t} onClose={closeModal} onConfirm={handleUpdatePoojaAssociations} />}
      {modalType === 'meditation' && <MeditationModal t={t} onClose={closeModal} onComplete={handleCompleteMeditation} />}
      {modalType === 'bookingConfirmation' && modalProps.details && <BookingConfirmationModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'aiGuruChat' && <AIGuruModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'yatraQuote' && modalProps.details && <YatraQuoteModal {...modalProps} onClose={closeModal} onSubmit={handleYatraQuoteRequest} t={t} />}
      {modalType === 'userProfile' && modalProps.user && <UserProfileModal user={modalProps.user} onClose={closeModal} t={t} />}
      {modalType === 'yatraPlan' && modalProps.plan && <YatraPlannerModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'postCreation' && <PostCreationModal onClose={closeModal} t={t} />}
      {modalType === 'panditRegistration' && <PanditRegistrationModal onClose={closeModal} t={t} />}
      {modalType === 'task' && modalProps.item && <TaskModal {...modalProps} categories={categories} onClose={closeModal} onConfirm={handleSetTask} />}
      {modalType === 'category' && <CategoryModal {...modalProps} onClose={closeModal} onSubmit={'id' in (modalProps.initialData || {}) ? updateCategory : addCategory} />}
      {modalType === 'aiShopper' && <AIShopper onClose={closeModal} />}
      {modalType === 'satvikTrace' && <SatvikTraceModal onClose={closeModal} />}
      {modalType === 'ecoInnovation' && <EcoInnovationModal onClose={closeModal} t={t} />}
      {modalType === 'panchang' && <PanchangModal language={language} onClose={closeModal} t={t} />}
      {modalType === 'commandPalette' && <CommandPaletteModal onClose={closeModal} language={language} />}
      </Suspense>

      {currentUser && <AmritCollector />}
      <FloatingDock />

      {/* Daily Panchang Floating Button with Solar Radiance & Tooltip */}
      {view !== 'satsang' && (
        <div className="fixed bottom-[170px] right-5 sm:right-6 z-30 group flex items-center">
          {/* Tooltip on left */}
          <div className="mr-3 px-3 py-1.5 rounded-full bg-[#3B0F0F]/90 backdrop-blur-md text-amber-200 text-xs font-serif font-bold shadow-lg border border-amber-400/30 whitespace-nowrap opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300 pointer-events-none flex items-center gap-1.5">
            <span className="text-amber-400">☀️</span>
            <span>Daily Vedic Panchang</span>
          </div>

          <button
            onClick={() => openModal('panchang')}
            className="relative w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-[#D4AF37] via-[#E67E22] to-[#B85C00] text-white rounded-full shadow-[0_0_25px_rgba(212,175,55,0.5)] flex items-center justify-center transform hover:scale-110 active:scale-95 transition-all duration-300 border-2 border-amber-200/60 cursor-pointer"
            aria-label="Daily Panchang & Muhurat"
          >
            {/* Solar Aura Radiance Ring */}
            <div className="absolute inset-0 rounded-full animate-ping opacity-25 bg-amber-400 pointer-events-none" style={{ animationDuration: '3s' }} />
            <div className="absolute -inset-1 rounded-full border border-amber-400/40 pointer-events-none group-hover:border-amber-300 group-hover:scale-105 transition-all duration-500" />
            
            <Icon name="sun" className="w-7 h-7 sm:w-8 sm:h-8 text-white drop-shadow group-hover:rotate-180 transition-transform duration-1000" />
          </button>
        </div>
      )}

      {/* Global AI Guru Floating Button with Cosmic Halo & Tooltip */}
      {view !== 'satsang' && (
        <div className="fixed bottom-24 right-5 sm:right-6 z-30 group flex items-center">
          {/* Tooltip on left */}
          <div className="mr-3 px-3 py-1.5 rounded-full bg-[#2A0E3D]/95 backdrop-blur-md text-amber-200 text-xs font-serif font-bold shadow-lg border border-purple-400/30 whitespace-nowrap opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300 pointer-events-none flex items-center gap-1.5">
            <span className="text-amber-300">🪷</span>
            <span>Ask Dharma-AI Guru</span>
          </div>

          <button
            onClick={() => openModal('aiGuruChat')}
            className="relative w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-[#5C1A6E] via-[#801C1C] to-[#C4521A] text-white rounded-full shadow-[0_0_25px_rgba(180,83,9,0.5)] flex items-center justify-center transform hover:scale-110 active:scale-95 transition-all duration-300 border-2 border-amber-300/60 cursor-pointer"
            aria-label="Open Dharma-AI Guru"
          >
            {/* Breathing Aura Ring */}
            <div className="absolute inset-0 rounded-full animate-pulse opacity-30 bg-purple-400 pointer-events-none" />
            <div className="absolute -inset-1 rounded-full border border-amber-400/40 pointer-events-none group-hover:border-amber-300 group-hover:scale-105 transition-all duration-500" />

            <Icon name="lotus" className="w-7 h-7 sm:w-8 sm:h-8 text-amber-200 drop-shadow group-hover:animate-om-pulse" />

            {/* Sacred Live Indicator Bindu */}
            <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white shadow-xs animate-pulse" title="Guru Online" />
          </button>
        </div>
      )}
      {/* Welcome Onboarding Flow */}
      {showWelcome && !showSplash && (
        <WelcomeFlow t={t} onComplete={() => setShowWelcome(false)} onNavigate={setView} />
      )}
      
      {/* Ishta Devata Selector */}
      {showDevataModal && (
        <IshtaDevataModal onClose={() => setShowDevataModal(false)} />
      )}
    </div>
  );
};
