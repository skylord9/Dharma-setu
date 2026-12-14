import type { IconName } from '../types';
import type { LaunchSection, LaunchSettings } from './launchSettings';

interface LaunchDestination {
    section: Exclude<LaunchSection, 'other'>;
    view: string;
    title: string;
    shortLabel: string;
    icon: IconName;
    description: string;
    action: string;
    accent: string;
}

const destinations: LaunchDestination[] = [
    {
        section: 'seva', view: 'divyaMarga', title: 'Paroksha Seva', shortLabel: 'Seva', icon: 'diya',
        description: 'Explore remote temple sevas and follow your Sankalpa requests.',
        action: 'Explore sevas', accent: 'bg-amber-100 text-amber-900',
    },
    {
        section: 'gurukul', view: 'knowledge', title: 'Dharma Gurukul', shortLabel: 'Learn', icon: 'book-open',
        description: 'Read scriptures and find chanting practice for children and adults.',
        action: 'Open Gurukul', accent: 'bg-violet-100 text-violet-900',
    },
    {
        section: 'mart', view: 'mart', title: 'Dharma Mart', shortLabel: 'Mart', icon: 'shopping-bag',
        description: 'Browse puja supplies and devotional goods.',
        action: 'Browse the Mart', accent: 'bg-emerald-100 text-emerald-900',
    },
    {
        section: 'satsang', view: 'satsang', title: 'Satsang', shortLabel: 'Satsang', icon: 'users-group',
        description: 'Join a circle, share a reflection, or ask the community a question.',
        action: 'Open Satsang', accent: 'bg-rose-100 text-rose-900',
    },
];

export function visibleLaunchDestinations(settings: LaunchSettings | null) {
    if (!settings) return [];
    return destinations.filter(item => settings[item.section] !== 'hidden').map(item => ({
        ...item,
        status: settings[item.section],
    }));
}
