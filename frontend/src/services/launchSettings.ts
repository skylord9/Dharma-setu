import { httpClient } from './httpClient';

export const launchSections = {
    seva: 'Paroksha Seva', gurukul: 'Dharma Gurukul', mart: 'Dharma Mart',
    satsang: 'Satsang', other: 'Other sections',
} as const;
export type LaunchSection = keyof typeof launchSections;
export type LaunchStatus = 'hidden' | 'visible' | 'live';
export type LaunchSettings = Record<LaunchSection, LaunchStatus>;

export const getLaunchSettings = () => httpClient.get<LaunchSettings>('/api/launch-settings', {
    auth: 'none', cache: 'no-store',
});
export const saveLaunchStatus = (section: LaunchSection, status: LaunchStatus, token: string) =>
    httpClient.patch<LaunchSettings>('/api/admin/launch-settings', { section, status }, { auth: 'required', token });

export function sectionForView(view: string): LaunchSection | undefined {
    switch (view.split('/')[0]) {
        case '': case 'home': case 'settings': case 'profile': case 'dashboard': return undefined;
        case 'divyaMarga': return 'seva';
        case 'knowledge': case 'library': case 'bookReader': case 'chantingZone': case 'savedInsights': return 'gurukul';
        case 'mart': return 'mart';
        case 'satsang': return 'satsang';
        default: return 'other';
    }
}
