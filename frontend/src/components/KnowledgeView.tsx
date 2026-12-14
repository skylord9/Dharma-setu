import React, { useState, useEffect, useMemo, useCallback } from 'react';

import { I18nContent, Book, Language } from '../types';
import * as api from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { Icon } from './Icon';
import { DharmaLoader } from './DharmaLoader';
import { SLOKA_DATA } from '../constants';
import { DharmaGuruPanel } from './DharmaGuruPanel';

// ─── TYPES ──────────────────────────────────────────────────────────────────

interface CategoryItem {
  tag: string;
  title: string;
  subtitle: string;
  count: number | 'coming_soon';
}

interface SectionData {
  id: string;
  title: string;
  titleDev: string;
  categories: CategoryItem[];
}

interface CourseData {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  lessons: number;
  hours: number;
  icon: string;
  color: string;
  tags: string[];
  description: string;
}

// ─── BOOK SECTIONS DATA ─────────────────────────────────────────────────────

const BOOKS_SECTIONS: SectionData[] = [
  {
    id: 'shastra', title: 'Śāstra', titleDev: 'शास्त्र',
    categories: [
      { tag: 'gita', title: 'Gītā', subtitle: 'Bhagavad-gītā • Aṣṭāvakra Gītā • Jñāneśvarī...', count: 41 },
      { tag: 'ramayana', title: 'Rāmāyaṇa', subtitle: 'Valmiki Ramayana • Tulasi Ramayana...', count: 17 },
      { tag: 'mahabharata', title: 'Mahābhārata', subtitle: 'The biggest epic ever written • Harivamsa...', count: 7 },
      { tag: 'purana', title: 'Purāṇa', subtitle: 'Srimad Bhagavatam • Shiv Puran • Agni Puran...', count: 18 },
      { tag: 'upapurana', title: 'Upa–Purāṇa', subtitle: 'Ganesh Puran • Narsimha Puran • Kalki Puran...', count: 14 },
      { tag: 'veda', title: 'Veda', subtitle: 'Rigveda • Yajurveda • Samaveda • Atharva Veda', count: 4 },
      { tag: 'upanishad', title: 'Upaniṣad', subtitle: 'Brihadaranyaka • Taitariya • Mandukya...', count: 112 },
      { tag: 'smriti', title: 'Smṛti', subtitle: 'Manusmriti • Yagyavalkya Smriti...', count: 21 },
      { tag: 'upasmriti', title: 'Upa–Smṛti', subtitle: 'Bharadvajah Smriti • Prajapati Smriti...', count: 5 },
      { tag: 'tantra', title: 'Tantra Śāstra', subtitle: 'Rudra Yamala • Kularnava Tantra...', count: 43 },
      { tag: 'samhita', title: 'Saṁhitā', subtitle: 'Dhanurved Samhita • Charaka Samhita...', count: 13 },
      { tag: 'darsana', title: 'Darśana', subtitle: 'Nyaya • Vaisheshika • Samkhya • Yoga...', count: 8 },
      { tag: 'niti', title: 'Nīti', subtitle: 'Chanakya Niti • Vidura Niti • Sukra Niti...', count: 5 },
      { tag: 'sutra', title: 'Sūtra', subtitle: 'Brahma Sutra • Vaisesika Sutra...', count: 17 },
      { tag: 'agama', title: 'Āgama', subtitle: 'Shaiva Agamas • Vaishnava Pancharatra...', count: 13 },
      { tag: 'other', title: 'Other Śāstras', subtitle: 'Vaimanika Shastra • Kautilya Arthashastra', count: 2 },
    ],
  },
  {
    id: 'teachers', title: 'Spiritual Teachers', titleDev: 'आचार्य/गुरु',
    categories: [
      { tag: 'gaudiya', title: 'Gaudiya Vaishnav Acharyas', subtitle: 'Srila Prabhupada • Bhaktivinoda Thakura...', count: 5 },
      { tag: 'advaita', title: 'Advaita Vedanta Acharyas', subtitle: 'Adi Shankaracharya • Ramana Maharshi...', count: 7 },
      { tag: 'sri_vaishnava', title: 'Sri Vaishnava Acharyas', subtitle: 'Ramanujacharya (Sri Bhashya)', count: 1 },
      { tag: 'madhva', title: 'Madhva Acharyas', subtitle: 'Madhvacharya (Brahmasutra Bhashya)', count: 1 },
      { tag: 'rudra', title: 'Rudra Vaishnava Acharyas', subtitle: 'Vallabhacharya (Anubhashya)', count: 1 },
      { tag: 'kumar', title: 'Kumar Vaishnava Acharyas', subtitle: 'Nimbarkacharya (Vedanta Parijata Saurabha)', count: 1 },
    ],
  },
  {
    id: 'vedic', title: 'Vedic Studies', titleDev: 'अन्य वेदांग',
    categories: [
      { tag: 'ayurveda', title: 'Ayurveda', subtitle: 'Sushruta Samhita • Ashtang Hridayam...', count: 40 },
      { tag: 'astrology', title: 'Astrology', subtitle: 'Brihat Parasara Hora Shastra...', count: 42 },
      { tag: 'yoga_study', title: 'Yoga Texts', subtitle: 'Patanjali Yoga • Hatha Yoga Pradipika...', count: 28 },
      { tag: 'vastu', title: 'Vastu', subtitle: 'Vastu Shastra • Manasara • Mayamatam...', count: 15 },
      { tag: 'history', title: 'History', subtitle: 'Chhatrapati Shivaji • Maharana Pratap...', count: 55 },
      { tag: 'samskara', title: 'Samskaras', subtitle: '16 Sanskar & Other books', count: 'coming_soon' },
      { tag: 'vedic_maths', title: 'Vedic Maths', subtitle: 'Vedic Formulaes • Arithmetic', count: 16 },
    ],
  },
  {
    id: 'devotional', title: 'Devotional Collection', titleDev: 'पूजन संग्रह',
    categories: [
      { tag: 'aarati', title: 'Aaratisa', subtitle: 'Mangalaarti • Ganesh Arti • Shiv Aarati...', count: 25 },
      { tag: 'ashtaka', title: 'Ashtakas', subtitle: 'Lingashtakam • Vishwanathashtakam...', count: 35 },
      { tag: 'bhajan', title: 'Bhajans', subtitle: 'Vaishnav Geet • Krishna Bhajans...', count: 18 },
      { tag: 'chalisa', title: 'Chalisas', subtitle: 'Hanuman Chalisa • Shiv Chalisa...', count: 25 },
      { tag: 'katha', title: 'Kathaas', subtitle: 'Satyanarayan Katha • Vrat Kathayen...', count: 46 },
      { tag: 'sukta', title: 'Suktas', subtitle: 'Purusha Sukta • Shree Sukta...', count: 32 },
      { tag: 'stotram', title: 'Stotram', subtitle: 'Ram Raksha Stotram • Shiv Tandav Stotram...', count: 19 },
      { tag: 'sahastranaam', title: 'Sahastranaam', subtitle: 'Vishnu Sahastranaam • Shiv Sahastranaam...', count: 9 },
    ],
  },
  {
    id: 'nonvedic', title: 'Non-Vedic', titleDev: 'अनार्य साहित्य',
    categories: [
      { tag: 'art', title: 'Art', subtitle: 'Art references, visual culture...', count: 'coming_soon' },
      { tag: 'money', title: 'Money', subtitle: 'Financial wisdom from ancient Indian texts...', count: 'coming_soon' },
      { tag: 'psychology', title: 'Psychology', subtitle: 'Psychological insights from Dharmic traditions...', count: 'coming_soon' },
    ],
  },
];

const ANCIENT_INDIA_SECTIONS: SectionData[] = [
  {
    id: 'ancient_india_core', title: 'Ancient India', titleDev: 'प्राचीन भारत',
    categories: [
      { tag: 'science_tech', title: 'Ancient Science & Tech', subtitle: 'Metallurgy, Architecture, Navigation...', count: 18 },
      { tag: 'society', title: 'Society & Culture', subtitle: 'Education, Governance, Economy...', count: 24 },
      { tag: 'geography', title: 'Sacred Geography', subtitle: 'Tirthas, Rivers, Kingdoms...', count: 12 },
    ],
  }
];

const FACTS_SECTIONS: SectionData[] = [
  {
    id: 'facts_core', title: 'Interesting Facts', titleDev: 'रोचक तथ्य',
    categories: [
      { tag: 'scientific_facts', title: 'Scientific Facts', subtitle: 'Astronomy, Physics, Mathematics discoveries...', count: 50 },
      { tag: 'historical_facts', title: 'Historical Facts', subtitle: 'Chronology, Kings, Empires, Battles...', count: 45 },
      { tag: 'spiritual_facts', title: 'Spiritual Facts', subtitle: 'Deities, Temples, Rituals, Significance...', count: 108 },
    ],
  }
];

// ─── COURSES DATA ───────────────────────────────────────────────────────────

const COURSES_DATA: CourseData[] = [
  { id: 'intro_dharma', title: 'Introduction to Sanatana Dharma', subtitle: 'The eternal path — core concepts and worldview', category: 'Foundation', difficulty: 'Beginner', lessons: 10, hours: 5, icon: '🕉️', color: '#C4521A', tags: ['dharma', 'purushartha', 'basics'], description: 'Discover the fundamental concepts of Sanatana Dharma including Dharma, Karma, Samsara, and Moksha.' },
  { id: 'karma_dharma', title: 'Understanding Karma & Dharma', subtitle: 'The cosmic law of cause and effect', category: 'Foundation', difficulty: 'Beginner', lessons: 8, hours: 4, icon: '⚖️', color: '#8B4000', tags: ['karma', 'dharma', 'nishkama'], description: 'Deep dive into the three types of Karma, Svadharma, and how to live a Dharmic life.' },
  { id: 'purushartha', title: 'The Four Purusharthas', subtitle: 'Dharma, Artha, Kama, Moksha', category: 'Foundation', difficulty: 'Beginner', lessons: 8, hours: 3, icon: '🎯', color: '#D49A36', tags: ['purushartha', 'life goals'], description: 'Master the four aims of human life as prescribed by ancient wisdom.' },
  { id: 'gita_study', title: 'Bhagavad Gita — Complete Study', subtitle: 'The Divine Song across 18 chapters', category: 'Scriptures', difficulty: 'Beginner', lessons: 18, hours: 15, icon: '📖', color: '#2E7D32', tags: ['gita', 'krishna', 'arjuna'], description: 'Chapter-by-chapter journey through the Bhagavad Gita with key slokas and practical teachings.' },
  { id: 'upanishad_essentials', title: 'Upanishad Essentials', subtitle: 'The 10 principal Upanishads & Mahavakyas', category: 'Scriptures', difficulty: 'Intermediate', lessons: 12, hours: 10, icon: '🔱', color: '#5C3D1E', tags: ['upanishad', 'vedanta', 'mahavakya'], description: 'Explore the core teachings of Isha, Kena, Katha, Mundaka, and other principal Upanishads.' },
  { id: 'understanding_vedas', title: 'Understanding the Four Vedas', subtitle: 'Rig, Yajur, Sama & Atharva — the eternal knowledge', category: 'Scriptures', difficulty: 'Intermediate', lessons: 12, hours: 8, icon: '📜', color: '#1565C0', tags: ['veda', 'shruti', 'samhita'], description: 'Structure, content, and significance of each Veda — from Samhitas to Aranyakas.' },
  { id: 'ramayana_study', title: 'Ramayana — Dharma & Values', subtitle: 'The epic of ideal life and righteous conduct', category: 'Scriptures', difficulty: 'Beginner', lessons: 10, hours: 8, icon: '🏹', color: '#E65100', tags: ['ramayana', 'rama', 'sita'], description: 'Learn timeless values through the life of Lord Rama, Sita, Hanuman, and other characters.' },
  { id: 'mahabharata_study', title: 'Mahabharata — Ethics & Statecraft', subtitle: 'The greatest epic and its lessons', category: 'Scriptures', difficulty: 'Intermediate', lessons: 14, hours: 12, icon: '⚔️', color: '#4A148C', tags: ['mahabharata', 'kurukshetra'], description: 'Navigate complex ethical dilemmas through the Mahabharata narrative and its sub-stories.' },
  { id: 'advaita_101', title: 'Advaita Vedanta 101', subtitle: 'Non-dualism — Shankaracharya\'s philosophy', category: 'Philosophy', difficulty: 'Intermediate', lessons: 10, hours: 8, icon: '🌊', color: '#006064', tags: ['advaita', 'shankaracharya', 'vedanta'], description: 'Understand Brahman, Maya, Atman and the grand vision of non-dual reality.' },
  { id: 'six_darshanas', title: 'Six Darshanas (Schools)', subtitle: 'Nyaya, Vaisheshika, Samkhya, Yoga, Mimamsa, Vedanta', category: 'Philosophy', difficulty: 'Advanced', lessons: 12, hours: 10, icon: '🧠', color: '#311B92', tags: ['darshana', 'philosophy', 'schools'], description: 'Explore all six orthodox philosophical systems of Sanatana Dharma.' },
  { id: 'yoga_sutras', title: 'Yoga Sutras of Patanjali', subtitle: 'The eight limbs and science of mind', category: 'Philosophy', difficulty: 'Intermediate', lessons: 10, hours: 7, icon: '🧘', color: '#00695C', tags: ['yoga', 'patanjali', 'ashtanga'], description: 'Systematic study of Patanjali\'s Yoga Sutras — from Yama to Samadhi.' },
  { id: 'daily_sadhana', title: 'Daily Sadhana Guide', subtitle: 'Build your personal spiritual practice', category: 'Practice', difficulty: 'Beginner', lessons: 8, hours: 4, icon: '🌅', color: '#E65100', tags: ['sadhana', 'routine', 'practice'], description: 'Design your transformative daily routine with Sandhyavandana, Japa, Dhyana, and Svadhyaya.' },
  { id: 'mantra_science', title: 'Mantra Science & Japa', subtitle: 'The sacred science of cosmic sound', category: 'Practice', difficulty: 'Beginner', lessons: 8, hours: 5, icon: '📿', color: '#BF360C', tags: ['mantra', 'japa', 'chanting'], description: 'Learn the theory and practice of Mantra Japa — from Gayatri to Maha Mrityunjaya.' },
  { id: 'meditation_traditions', title: 'Meditation Traditions', subtitle: 'From Dhyana to Samadhi', category: 'Practice', difficulty: 'Intermediate', lessons: 10, hours: 6, icon: '🪷', color: '#4E342E', tags: ['dhyana', 'meditation', 'samadhi'], description: 'Explore various meditation techniques — Trataka, Nada Yoga, Soham, and Vipassana.' },
  { id: 'temple_architecture', title: 'Temple Architecture & Agama', subtitle: 'Sacred geometry and divine engineering', category: 'Culture', difficulty: 'Advanced', lessons: 10, hours: 8, icon: '🛕', color: '#5D4037', tags: ['architecture', 'agama', 'temple'], description: 'Nagara, Dravida, and Vesara styles — the science behind temple construction.' },
  { id: 'sanskrit_seekers', title: 'Sanskrit for Seekers', subtitle: 'The language of the gods', category: 'Culture', difficulty: 'Beginner', lessons: 12, hours: 10, icon: '🔤', color: '#1A237E', tags: ['sanskrit', 'language', 'grammar'], description: 'Learn to read and chant Sanskrit — alphabet, sandhi rules, and common slokas.' },
  { id: 'vedic_maths_course', title: 'Vedic Mathematics', subtitle: 'Ancient computational genius', category: 'Culture', difficulty: 'Intermediate', lessons: 10, hours: 6, icon: '🔢', color: '#00838F', tags: ['maths', 'vedic', 'computation'], description: 'Master the 16 Sutras of Vedic Mathematics for lightning-fast calculations.' },
  { id: 'ayurveda_fundamentals', title: 'Ayurveda Fundamentals', subtitle: 'The science of life and longevity', category: 'Culture', difficulty: 'Beginner', lessons: 10, hours: 7, icon: '🌿', color: '#2E7D32', tags: ['ayurveda', 'health', 'dosha'], description: 'Understand Vata, Pitta, Kapha doshas, Dinacharya, and Sattvic living.' },
  { id: 'ancient_kingdoms', title: 'Ancient Bharata — Kingdoms & Empires', subtitle: 'Maurya, Gupta, Chola, Vijayanagara...', category: 'History', difficulty: 'Intermediate', lessons: 12, hours: 8, icon: '🏰', color: '#795548', tags: ['history', 'kingdoms', 'empires'], description: 'From the Indus-Saraswati civilization to the great Hindu empires.' },
  { id: 'dharmic_leaders', title: 'Great Dharmic Leaders', subtitle: 'Swami Vivekananda to Chanakya', category: 'History', difficulty: 'Beginner', lessons: 10, hours: 6, icon: '👑', color: '#F57F17', tags: ['leaders', 'saints', 'reformers'], description: 'Inspiring lives of leaders who shaped and protected Dharmic civilization.' },
];

const COURSE_CATEGORIES = ['All', 'Foundation', 'Scriptures', 'Philosophy', 'Practice', 'Culture', 'History'];
const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner: '#2E7D32',
  Intermediate: '#E65100',
  Advanced: '#AD1457',
};

// ─── HELPERS ────────────────────────────────────────────────────────────────

const bookToCategoryTag = (book: Book): string => {
  const tags = book.tags || [];
  const validTags = [...BOOKS_SECTIONS, ...ANCIENT_INDIA_SECTIONS, ...FACTS_SECTIONS].flatMap(s => s.categories.map(c => c.tag));
  for (const t of tags) {
    if (validTags.includes(t)) return t;
    if (t === 'itihasa') return book.name.toLowerCase().includes('ram') ? 'ramayana' : 'mahabharata';
    if (t === 'guru') return 'gaudiya';
    if (t === 'ancient_science') return 'ayurveda';
    if (t === 'animated_video') return 'art';
  }
  return 'other';
};

const BooksSVG = () => (
  <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
    <rect x="4" y="6" width="5" height="18" rx="1.5" fill="#C4521A" opacity="0.85" />
    <rect x="11" y="4" width="5" height="20" rx="1.5" fill="#C4521A" opacity="0.65" />
    <rect x="18" y="8" width="5" height="16" rx="1.5" fill="#C4521A" opacity="0.45" />
  </svg>
);

const ChevronDownSVG = ({ isOpen }: { isOpen: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
    style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }}>
    <path d="M4 6l4 4 4-4" stroke="#9B7040" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ─── COMPONENT ──────────────────────────────────────────────────────────────

export const KnowledgeView = ({ t, language }: { t: I18nContent, language: Language }) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState<'books' | 'ancient_india' | 'facts' | 'courses'>('books');
  const [courseFilter, setCourseFilter] = useState('All');
  const [courseProgress, setCourseProgress] = useState<Record<string, number>>(() => {
    try { return JSON.parse(localStorage.getItem('dharma-course-progress') || '{}'); } catch { return {}; }
  });

  const activeSections = useMemo(() => {
    switch (activeTab) {
      case 'ancient_india': return ANCIENT_INDIA_SECTIONS;
      case 'facts': return FACTS_SECTIONS;
      default: return BOOKS_SECTIONS;
    }
  }, [activeTab]);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    shastra: true, teachers: true, vedic: true, devotional: true, nonvedic: false,
    ancient_india_core: true, facts_core: true,
  });
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
  const [explanations, setExplanations] = useState<Record<string, string>>({});
  const [loadingExplanation, setLoadingExplanation] = useState<string | null>(null);

  useEffect(() => {
    api.getBooks(language).then(setBooks).catch(() => addToast("Failed to load scriptures.", 'error')).finally(() => setIsLoading(false));
  }, [addToast, language]);

  const toggleSection = useCallback((id: string) => setOpenSections(prev => ({ ...prev, [id]: !prev[id] })), []);
  const toggleCategory = useCallback((tag: string, hasBooks: boolean) => { if (hasBooks) setOpenCategories(prev => ({ ...prev, [tag]: !prev[tag] })); }, []);

  const categorizedBooks = useMemo(() => {
    const categories: Record<string, Book[]> = {};
    activeSections.forEach(s => s.categories.forEach(c => categories[c.tag] = []));
    categories['other'] = categories['other'] || [];
    const filtered = books.filter(book => !searchQuery || book.name.toLowerCase().includes(searchQuery.toLowerCase()) || book.description?.toLowerCase().includes(searchQuery.toLowerCase()));
    filtered.forEach(book => {
      const tag = bookToCategoryTag(book);
      if (categories[tag]) categories[tag].push(book);
      else categories['other'].push(book);
    });
    for (const key in categories) categories[key].sort((a, b) => a.name.localeCompare(b.name));
    return categories;
  }, [books, searchQuery, activeSections]);

  const dailySloka = useMemo(() => {
    const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    const slokaList = SLOKA_DATA[language] || SLOKA_DATA[Language.EN];
    return slokaList[dayOfYear % slokaList.length];
  }, [language]);

  const filteredCourses = useMemo(() => {
    let courses = COURSES_DATA;
    if (courseFilter !== 'All') courses = courses.filter(c => c.category === courseFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      courses = courses.filter(c => c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q) || c.tags.some(t => t.includes(q)));
    }
    return courses;
  }, [courseFilter, searchQuery]);

  const navigateTo = (path: string) => { window.location.hash = path; };

  const startCourse = (courseId: string) => {
    const progress = { ...courseProgress, [courseId]: Math.min((courseProgress[courseId] || 0) + 1, 100) };
    setCourseProgress(progress);
    localStorage.setItem('dharma-course-progress', JSON.stringify(progress));
    // Navigate to relevant books based on course tags
    const course = COURSES_DATA.find(c => c.id === courseId);
    if (course) {
      const relevantBook = books.find(b => course.tags.some(tag => b.tags?.includes(tag) || b.name.toLowerCase().includes(tag)));
      if (relevantBook?.contentKey) {
        navigateTo(`/bookReader/${relevantBook.contentKey}`);
      } else {
        addToast(`${course.title} — Course content coming soon! Check the Knowledge Hub.`, 'info');
      }
    }
  };

  const handleExplainSection = async (e: React.MouseEvent, sectionId: string, sectionTitle: string) => {
    e.stopPropagation();
    if (explanations[sectionId]) return;
    setLoadingExplanation(sectionId);
    try {
      const result = await api.explainScripture(`the ${sectionTitle}`);
      setExplanations(prev => ({ ...prev, [sectionId]: result }));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to get explanation.";
      addToast(message, 'error');
      setExplanations(prev => ({ ...prev, [sectionId]: "Sorry, the Guru could not provide an explanation at this time." }));
    } finally {
      setLoadingExplanation(null);
    }
  };

  // ─── TAB BUTTON ─────────────────────────────────────────────────────────

  const TabButton = ({ id, label, icon }: { id: typeof activeTab; label: string; icon: string }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`px-5 py-2.5 rounded-full font-serif font-bold transition-all shadow-sm border text-sm flex items-center gap-2 cursor-pointer ${
        activeTab === id
          ? 'bg-[#6B1717] text-white border-[#D4AF37]/50 shadow-md scale-[1.02]'
          : 'bg-[#FFFDF9] text-[#3B0F0F] border-[#E8DFC9] hover:bg-[#FAF5ED] hover:border-[#D4AF37]/40'
      }`}
    >
      <span>{icon}</span> {label}
    </button>
  );

  // ─── RENDER ─────────────────────────────────────────────────────────────

  return (
    <div className="min-h-full animate-fade-in relative overflow-hidden bg-[#FAF5ED] text-[#3B0F0F]">

      {/* Warm Background Blurs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/8 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#6B1717]/5 rounded-full blur-[120px]" />
        <div className="absolute top-[30%] right-[20%] w-[25%] h-[25%] bg-yellow-500/8 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 p-4 sm:p-8">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-amber-700 text-lg">🪷</span>
            <span className="text-[#8C6D35] font-serif font-bold tracking-[0.25em] text-xs uppercase">The Akashic Records</span>
            <span className="text-amber-700 text-lg">🪷</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-serif font-bold mb-4 text-[#3B0F0F]">
            {t.knowledgeHubTitle || 'Dharma Gurukul'}
          </h1>

          <a href="#/chantingZone" className="inline-flex min-h-11 items-center rounded-full border border-[#6B1717]/30 bg-[#FFFDF9] px-5 font-semibold text-[#6B1717] hover:bg-[#F3EAD8]">
            Chanting &amp; Sadhana
          </a>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mt-6">
            <div className="relative shadow-sm rounded-full">
              <Icon name="search" className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8C6D35]" />
              <input
                type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder={activeTab === 'courses' ? 'Search courses by topic...' : 'Search scriptures by name...'}
                className="w-full pl-12 pr-6 py-3.5 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] text-[#3B0F0F] placeholder-[#8D6E63] focus:outline-none focus:border-[#6B1717] focus:ring-1 focus:ring-[#6B1717] transition-all font-serif"
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mt-8">
            <TabButton id="books" label="Sacred Books" icon="📚" />
            <TabButton id="courses" label="Courses" icon="🎓" />
            <TabButton id="ancient_india" label="Ancient India" icon="🏛️" />
            <TabButton id="facts" label="Facts" icon="💡" />
          </div>
        </header>

        {/* Daily Wisdom */}
        <section className="mb-10 max-w-4xl mx-auto px-2">
          <div className="p-1 bg-gradient-to-r from-[#D4AF37] via-[#6B1717] to-[#4A0E0E] rounded-[2rem] shadow-md">
            <div className="bg-[#FFFDF9] p-6 md:p-8 rounded-[1.9rem] relative overflow-hidden text-center group border border-[#E8DFC9]">
              <Icon name="om" className="absolute -top-10 -right-10 w-48 h-48 text-[#D4AF37]/10 -rotate-12 group-hover:rotate-0 transition-transform duration-1000" />
              <div className="flex flex-col items-center space-y-4 relative z-10">
                <div className="w-12 h-12 rounded-full bg-[#FAF5ED] flex items-center justify-center border border-[#E8DFC9] shadow-xs">
                  <Icon name="lotus" className="w-6 h-6 text-[#6B1717] animate-pulse" />
                </div>
                <h2 className="text-[#8C6D35] font-serif font-bold tracking-[0.2em] uppercase text-xs">{t.dailyWisdom || 'Daily Wisdom'}</h2>
                <p className="text-xl md:text-2xl font-serif italic text-[#3B0F0F] leading-relaxed max-w-2xl">
                  "{dailySloka.meaning}"
                </p>
                <div className="flex items-center gap-4 pt-1">
                  <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#D4AF37]/60" />
                  <span className="text-xs text-[#8C6D35] font-serif font-bold tracking-wider uppercase">— Sacred Verses —</span>
                  <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#D4AF37]/60" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Parampara Cosmos Banner */}
        <section className="mb-10 max-w-4xl mx-auto px-2">
          <div 
            onClick={() => navigateTo('/cosmos')}
            className="group relative rounded-[2rem] border border-[#D4AF37]/40 overflow-hidden shadow-lg bg-gradient-to-br from-[#2D0B0E] via-[#3B0F0F] to-[#1C0507] hover:border-[#D4AF37] hover:shadow-[0_0_35px_rgba(212,175,55,0.25)] transition-all duration-500 cursor-pointer p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6"
          >
            {/* Glowing cosmic blobs behind banner */}
            <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-48 h-48 bg-amber-500/10 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute bottom-0 right-10 w-32 h-32 bg-[#D4AF37]/10 rounded-full blur-[60px] pointer-events-none" />

            <div className="flex items-center gap-5 relative z-10 text-center md:text-left flex-col md:flex-row">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-[#D4AF37]/40 flex items-center justify-center text-amber-300 shadow-md group-hover:scale-110 transition-transform duration-500">
                <Icon name="sudarshana-chakra" className="w-10 h-10 animate-[spin_30s_linear_infinite]" />
              </div>
              <div>
                <h3 className="text-xl md:text-2xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-yellow-200 to-amber-100 tracking-wide">
                  {language === Language.HI ? "परम्परा ब्रह्मांड — 3D गुरु-परम्परा अन्वेषक" : language === Language.TE ? "పరంపర బ్రహ్మాండం — 3D గురు పరంపర శోధన" : "Parampara Cosmos — 3D Lineage Explorer"}
                </h3>
                <p className="text-[#E8DFC9]/80 text-xs md:text-sm mt-2 leading-relaxed max-w-xl font-serif font-light">
                  {language === Language.HI ? "सनातन धर्म के पवित्र गुरु-शिष्य परम्पराओं और सम्प्रदायों के संवादात्मक 3D ब्रह्मांड में प्रवेश करें।" : language === Language.TE ? "సనాతన ధర్మం యొక్క పవిత్ర గురు-శిష్య పరంపరలు మరియు సంప్రదాయాల ఇంటరాక్టివ్ 3D విశ్వంలోకి అడుగు పెట్టండి." : "Step into an interactive 3D universe mapping the sacred guru-shishya lineages and sampradayas of Sanatana Dharma."}
                </p>
              </div>
            </div>

            <button 
              className="relative z-10 whitespace-nowrap bg-[#6B1717] hover:bg-[#801C1C] border border-[#D4AF37]/50 text-white font-serif font-bold py-3.5 px-6 rounded-full shadow-md hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 text-sm cursor-pointer"
            >
              {language === Language.HI ? "3D अन्वेषक प्रारंभ करें →" : language === Language.TE ? "3D శోధనను ప్రారంభించండి →" : "Launch 3D Explorer →"}
            </button>
          </div>
        </section>

        {/* ─── COURSES TAB ──────────────────────────────────────────────────── */}
        {activeTab === 'courses' && (
          <main className="max-w-5xl mx-auto pb-20 space-y-8">
            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-2">
              {COURSE_CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setCourseFilter(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-serif font-semibold transition-all border cursor-pointer ${
                    courseFilter === cat
                      ? 'bg-[#6B1717] text-white border-[#6B1717] shadow-sm'
                      : 'bg-[#FFFDF9] text-[#3B0F0F] border-[#E8DFC9] hover:bg-[#FAF5ED]'
                  }`}>
                  {cat}
                </button>
              ))}
            </div>

            {/* Stats Bar */}
            <div className="flex justify-center gap-6 text-sm text-[#795548] font-serif">
              <span><strong className="text-[#6B1717]">{filteredCourses.length}</strong> courses</span>
              <span><strong className="text-[#6B1717]">{filteredCourses.reduce((s, c) => s + c.lessons, 0)}</strong> lessons</span>
              <span><strong className="text-[#6B1717]">{filteredCourses.reduce((s, c) => s + c.hours, 0)}</strong> hours</span>
            </div>

            {/* Course Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCourses.map(course => {
                const progress = courseProgress[course.id] || 0;
                return (
                  <div key={course.id}
                    className="group bg-[#FFFDF9] rounded-3xl border border-[#E8DFC9] shadow-sm hover:shadow-xl hover:border-[#D4AF37]/60 hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden">
                    {/* Color bar */}
                    <div className="h-1.5" style={{ background: `linear-gradient(90deg, ${course.color}, ${course.color}88)` }} />
                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <span className="text-3xl">{course.icon}</span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white font-serif"
                          style={{ backgroundColor: DIFFICULTY_COLORS[course.difficulty] }}>
                          {course.difficulty}
                        </span>
                      </div>
                      <h3 className="font-serif font-bold text-[#3B0F0F] text-base mb-1 group-hover:text-[#6B1717] transition-colors">{course.title}</h3>
                      <p className="text-[#6D4C41] text-xs mb-3 leading-relaxed flex-1 font-light">{course.subtitle}</p>
                      <div className="flex items-center gap-3 text-[10px] text-[#8D6E63] font-serif mb-3">
                        <span className="flex items-center gap-1"><Icon name="book-open" className="w-3 h-3 text-[#8C6D35]" /> {course.lessons} lessons</span>
                        <span className="flex items-center gap-1"><Icon name="clock" className="w-3 h-3 text-[#8C6D35]" /> {course.hours}h</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#FAF5ED] text-[#8C6D35] border border-[#E8DFC9]">{course.category}</span>
                      </div>
                      {/* Progress Bar */}
                      {progress > 0 && (
                        <div className="mb-3">
                          <div className="flex justify-between text-[10px] text-[#8D6E63] mb-1 font-serif">
                            <span>Progress</span><span>{progress}%</span>
                          </div>
                          <div className="h-1.5 bg-[#E8DFC9] rounded-full overflow-hidden">
                            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, backgroundColor: '#6B1717' }} />
                          </div>
                        </div>
                      )}
                      <button onClick={() => startCourse(course.id)}
                        className="w-full py-2.5 rounded-full font-serif font-bold text-xs transition-all border shadow-sm hover:shadow-md cursor-pointer bg-[#6B1717] hover:bg-[#801C1C] text-white border-[#D4AF37]/40 flex items-center justify-center gap-1.5">
                        <span>{progress > 0 ? 'Continue Learning →' : 'Start Course →'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredCourses.length === 0 && (
              <div className="text-center py-16">
                <Icon name="search" className="w-12 h-12 text-[#EDD9BE] mx-auto mb-4" />
                <p className="text-[#9B7040]">No courses found for "{searchQuery}"</p>
              </div>
            )}
          </main>
        )}

        {/* ─── BOOKS / ANCIENT INDIA / FACTS TABS ───────────────────────────── */}
        {activeTab !== 'courses' && (
          <main className="max-w-4xl mx-auto space-y-6 pb-20">
            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <DharmaLoader text="Unrolling Celestial Scrolls..." subtext="ज्ञान गंगा..." />
              </div>
            ) : (
              activeSections.map(section => (
                <div key={section.id} className="bg-[#FFFDF9] shadow-sm rounded-3xl overflow-hidden border border-[#E8DFC9]">
                  {/* Section Header */}
                  <button
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', width: '100%', background: 'linear-gradient(to right, #FAF5ED, #FFFDF9)' }}
                    onClick={() => toggleSection(section.id)}>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-serif font-bold text-[#3B0F0F] uppercase tracking-wide">{section.title}</span>
                      <span className="text-[#8C6D35] font-serif text-sm">({section.titleDev})</span>
                    </div>
                    <ChevronDownSVG isOpen={!!openSections[section.id]} />
                  </button>

                  {/* AI Overview */}
                  {openSections[section.id] && (
                    <div className="px-6 py-3 bg-[#FAF5ED] border-b border-[#E8DFC9] flex flex-col items-start gap-4">
                      <button onClick={(e) => handleExplainSection(e, section.id, section.title)}
                        disabled={loadingExplanation === section.id}
                        className="px-4 py-2 rounded-full bg-[#FFFDF9] border border-[#D4AF37]/50 text-[#6B1717] hover:bg-[#6B1717] hover:text-white font-serif font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-xs">
                        {loadingExplanation === section.id ? <Icon name="lotus" className="w-4 h-4 sacred-emblem-breathe text-[#D4AF37]" /> : <Icon name="cosmic-logo" className="w-4 h-4" />}
                        Get AI Overview for {section.title}
                      </button>
                      {explanations[section.id] && (
                        <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#E8DFC9] text-sm text-[#3B0F0F] italic font-serif shadow-xs">
                          {explanations[section.id]}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Categories */}
                  <div style={{ maxHeight: openSections[section.id] ? 10000 : 0, overflow: 'hidden', transition: 'max-height 0.4s ease' }}>
                    {section.categories.map((cat, idx) => {
                      const booksInCat = categorizedBooks[cat.tag] || [];
                      const dbCount = booksInCat.length;
                      const displayCount = dbCount > 0 ? dbCount : cat.count;
                      const hasRealBooks = dbCount > 0;
                      const isCatOpen = !!openCategories[cat.tag];

                      return (
                        <div key={cat.tag} className={`border-b border-[#E8DFC9] last:border-b-0 ${idx % 2 === 0 ? 'bg-transparent' : 'bg-[#FAF5ED]/50'}`}>
                          <div className={`flex items-center p-4 px-6 gap-4 cursor-pointer transition-colors ${hasRealBooks ? 'hover:bg-[#F3EAD8]' : 'opacity-80'}`}
                            onClick={() => toggleCategory(cat.tag, hasRealBooks)}>
                            <BooksSVG />
                            <div className="flex-1 min-w-0">
                              <p className="font-serif font-bold text-[#3B0F0F] text-base m-0 tracking-tight">{cat.title}</p>
                              <p className="text-[#795548] text-xs m-0 truncate mt-0.5">{cat.subtitle}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              {displayCount === 'coming_soon' && !hasRealBooks ? (
                                <span className="text-xs italic text-[#8D6E63] whitespace-nowrap font-serif">Coming Soon</span>
                              ) : (
                                <span className={`font-serif font-bold text-sm ${hasRealBooks ? 'text-[#6B1717]' : 'text-[#8D6E63]'}`}>{displayCount} texts</span>
                              )}
                              {hasRealBooks && <ChevronDownSVG isOpen={isCatOpen} />}
                            </div>
                          </div>
                          {hasRealBooks && isCatOpen && (
                            <div className="bg-[#FAF5ED]/60 p-4 pl-16 space-y-2 border-t border-[#E8DFC9] shadow-inner">
                              {booksInCat.map(book => (
                                <button key={book.id}
                                  onClick={(e) => { e.stopPropagation(); book.contentKey ? navigateTo(`/bookReader/${book.contentKey}`) : addToast(t.bookNotAvailable || 'Book not ready', 'info'); }}
                                  className="w-full text-left p-3 rounded-2xl bg-[#FFFDF9] hover:bg-[#FAF5ED] shadow-xs border border-[#E8DFC9] flex items-center justify-between group transition-all cursor-pointer">
                                  <span className="text-sm font-serif font-semibold text-[#3B0F0F] group-hover:text-[#6B1717] transition-colors">{book.name}</span>
                                  <Icon name="chevron-left" className="w-4 h-4 transform rotate-180 opacity-40 text-[#6B1717] group-hover:opacity-100 transition-opacity" />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </main>
        )}

        {/* Suggested Reading Paths */}
        {activeTab === 'books' && (
          <section className="max-w-4xl mx-auto mt-10 pt-16 border-t border-[#E8DFC9] pb-20">
            <div className="space-y-6 text-center">
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#3B0F0F]">Suggested Reading Paths</h2>
              <p className="text-[#6D4C41] font-light">Curated sequences for exploring timeless Vedic wisdom.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left mt-8">
                {[
                  { title: "Begin with the Gita", desc: "Start with the foundational spiritual philosophy of self-realization.", books: books.filter(b => b.tags?.includes('gita')).slice(0, 3) },
                  { title: "Explore the Epics", desc: "The Ramayana and Mahabharata — living narratives of Dharma.", books: books.filter(b => b.tags?.includes('itihasa') || bookToCategoryTag(b) === 'ramayana' || bookToCategoryTag(b) === 'mahabharata').slice(0, 3) },
                  { title: "Vedic Hymns", desc: "The oldest spiritual texts, mantras, and cosmic knowledge.", books: books.filter(b => b.tags?.includes('veda')).slice(0, 3) },
                ].map((path, i) => (
                  <div key={i} className="p-6 rounded-3xl bg-[#FFFDF9] shadow-sm border border-[#E8DFC9] hover:border-[#D4AF37]/50 flex flex-col h-full hover:-translate-y-1 transition-all duration-300">
                    <div className="w-12 h-12 rounded-full bg-[#FAF5ED] flex items-center justify-center mb-4 text-[#6B1717] border border-[#D4AF37]/30 shadow-xs">
                      <Icon name="book-open" className="w-6 h-6" />
                    </div>
                    <h4 className="font-serif font-bold text-lg text-[#3B0F0F] mb-2">{path.title}</h4>
                    <p className="text-sm text-[#6D4C41] mb-4 flex-grow font-light leading-relaxed">{path.desc}</p>
                    <div className="space-y-2 mt-auto">
                      {path.books.map(book => (
                        <button key={book.id}
                          onClick={() => book.contentKey ? navigateTo(`/bookReader/${book.contentKey}`) : addToast(t.bookNotAvailable || 'Book not ready', 'info')}
                          className="w-full text-left p-2.5 rounded-xl bg-[#FAF5ED] hover:bg-[#F3EAD8] text-xs font-serif font-semibold text-[#3B0F0F] flex items-center justify-between border border-[#E8DFC9] transition-all cursor-pointer">
                          <span className="truncate pr-2">{book.name}</span>
                          <Icon name="chevron-left" className="w-3 h-3 flex-shrink-0 transform rotate-180 opacity-60 text-[#6B1717]" />
                        </button>
                      ))}
                      {path.books.length === 0 && <p className="text-xs text-[#8D6E63] italic text-center p-2 font-serif">Wait for texts to arrive.</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Dharma Guru Chat Panel */}
      <DharmaGuruPanel />
    </div>
  );
};
