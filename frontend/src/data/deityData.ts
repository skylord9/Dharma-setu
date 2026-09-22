export interface DeityTheme {
  name: string;
  devanagari: string;
  emoji: string;
  imageUrl: string;
  background: string;
  accent: string;
  header: string;
  mandala: string;
}

export interface DeityQuizQuestion {
  id: string;
  deity: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const DEITY_THEMES: DeityTheme[] = [
  { name: 'Venkateswara', devanagari: 'वेंकटेश्वर', emoji: '🏛️', imageUrl: '/images/deities/deity_venkateswara.png', background: '#EDE0F5', accent: '#6B21A8', header: '#6B21A8', mandala: '#F4A0C0' },
  { name: 'Ram', devanagari: 'राम', emoji: '🏹', imageUrl: '/images/deities/deity_ram.png', background: '#FFF3E0', accent: '#B45309', header: '#92400E', mandala: '#F59E0B' },
  { name: 'Krishna', devanagari: 'कृष्ण', emoji: '🪈', imageUrl: '/images/deities/deity_krishna.png', background: '#E8F4FD', accent: '#1D4ED8', header: '#1E40AF', mandala: '#FCD34D' },
  { name: 'Shiva', devanagari: 'शिव', emoji: '🔱', imageUrl: '/images/deities/deity_shiva.png', background: '#F0FDF4', accent: '#374151', header: '#1F2937', mandala: '#E5E7EB' },
  { name: 'Durga', devanagari: 'दुर्गा', emoji: '🌺', imageUrl: '/images/deities/deity_durga.png', background: '#FFF1F2', accent: '#BE123C', header: '#9F1239', mandala: '#FB923C' },
  { name: 'Ganesh', devanagari: 'गणेश', emoji: '🐘', imageUrl: '/images/deities/deity_ganesh.png', background: '#FFFBEB', accent: '#D97706', header: '#92400E', mandala: '#EF4444' },
  { name: 'Hanuman', devanagari: 'हनुमान', emoji: '🌅', imageUrl: '/images/deities/deity_hanuman.png', background: '#FFF7ED', accent: '#EA580C', header: '#C2410C', mandala: '#FB923C' },
  { name: 'Lakshmi', devanagari: 'लक्ष्मी', emoji: '🪷', imageUrl: '/images/deities/deity_lakshmi.png', background: '#FDFCE4', accent: '#A16207', header: '#854D0E', mandala: '#F472B6' },
  { name: 'Saraswati', devanagari: 'सरस्वती', emoji: '🎵', imageUrl: '/images/deities/deity_saraswati.png', background: '#EFF6FF', accent: '#1D4ED8', header: '#1E3A8A', mandala: '#F8FAFC' },
  { name: 'Kali', devanagari: 'काली', emoji: '⚡', imageUrl: '/images/deities/deity_kali.png', background: '#1C0A2E', accent: '#7C3AED', header: '#4C1D95', mandala: '#DC2626' },
];

export const DEITY_FACTS: Record<string, string[]> = {
  'Venkateswara': [
    'TTD maintains 62+ ancient temples across India and abroad.',
    'Tirupati Balaji receives 75,000–100,000 pilgrims every single day.',
    'The Tirupati laddu has an official GI tag.',
    'The main idol at Tirumala is Swayambhu.',
  ],
  'Ram': [
    'Ayodhya is 1 of 7 sacred Saptapuri cities.',
    'The Ramayana is translated into more than 300 languages.',
    'Lord Ram is revered as Maryada Purushottam.',
  ],
  'Krishna': [
    'Lord Krishna delivered the Bhagavad Gita on the battlefield of Kurukshetra.',
    'Mathura, Vrindavan, and Dwarka are holiest Krishna cities.',
    'The Gita contains 700 verses across 18 chapters.',
  ],
  'Shiva': [
    'There are 12 sacred Jyotirlingas spread across the Indian subcontinent.',
    'Om Namah Shivaya contains all 5 Pancha Bhoota elements of nature.',
    'Kashi (Varanasi) is considered the eternal abode of Lord Shiva.',
  ],
  'Ganesh': [
    'Lord Ganesh is always invoked first before any auspicious ritual.',
    'Ashtavinayak are 8 sacred Ganesh temples in Maharashtra.',
  ],
};

export const DEITY_QUIZ_QUESTIONS: DeityQuizQuestion[] = [
  {
    id: 'q1',
    deity: 'Lord Venkateswara',
    question: 'How many sacred steps (Alipiri Footpath) do pilgrims climb to reach Tirumala?',
    options: ['1,000 steps', '3,550 steps', '5,000 steps', '10,000 steps'],
    correctIndex: 1,
    explanation: 'The ancient Alipiri footpath consists of 3,550 steps covering ~9 km up the Seshachalam hills to Tirumala.',
  },
  {
    id: 'q2',
    deity: 'Lord Ram',
    question: 'Which sacred city is known as the birthplace of Lord Ram?',
    options: ['Kashi', 'Ayodhya', 'Mathura', 'Ujjain'],
    correctIndex: 1,
    explanation: 'Ayodhya, situated on the banks of Sarayu River, is the sacred birthplace of Lord Ram and 1 of 7 Saptapuri cities.',
  },
  {
    id: 'q3',
    deity: 'Lord Shiva',
    question: 'How many Jyotirlinga shrines are dedicated to Lord Shiva across India?',
    options: ['8', '10', '12', '108'],
    correctIndex: 2,
    explanation: 'There are 12 principal Jyotirlingas representing Lord Shiva as a cosmic pillar of light across India.',
  },
  {
    id: 'q4',
    deity: 'Lord Krishna',
    question: 'Where did Lord Krishna impart the sacred knowledge of the Bhagavad Gita?',
    options: ['Ayodhya', 'Kurukshetra', 'Vrindavan', 'Dwarka'],
    correctIndex: 1,
    explanation: 'Lord Krishna delivered the Bhagavad Gita to Arjuna at Jyotisar in Kurukshetra at the start of the Mahabharata war.',
  },
  {
    id: 'q5',
    deity: 'Goddess Lakshmi',
    question: 'From which cosmic event did Goddess Lakshmi emerge?',
    options: ['Samudra Manthan', 'Tandava', 'Havan', 'Yajna'],
    correctIndex: 0,
    explanation: 'Goddess Lakshmi emerged from Samudra Manthan (churning of the cosmic ocean) seated on a lotus.',
  },
];

export const STORAGE_KEY = 'dharmasetu_ishta_devata';
