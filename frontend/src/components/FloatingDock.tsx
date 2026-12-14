import { Icon } from './Icon';
import { sectionForView, type LaunchSettings } from '../services/launchSettings';
import { visibleLaunchDestinations } from '../services/launchNavigation';

export function FloatingDock({ view, settings }: { view: string; settings: LaunchSettings | null }) {
    const destinations = visibleLaunchDestinations(settings);
    const activeView = destinations.find(item => item.section === sectionForView(view))?.view ?? view;
    const items = [{ view: 'home', title: 'Home', shortLabel: 'Home', icon: 'home' as const }, ...destinations];

    return (
        <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden">
            <div className="mx-auto flex max-w-lg rounded-2xl border border-[#E8DFC9] bg-[#FFFDF9] p-1 shadow-lg">
                {items.map(item => (
                    <a
                        key={item.view}
                        href={item.view === 'home' ? '#/' : `#/${item.view}`}
                        aria-label={item.title}
                        aria-current={item.view === activeView ? 'page' : undefined}
                        className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#6B1717] ${item.view === activeView ? 'bg-[#6B1717] text-white' : 'text-[#5D4037] hover:bg-amber-50'}`}
                    >
                        <Icon name={item.icon} className="h-5 w-5" />
                        <span>{item.shortLabel}</span>
                    </a>
                ))}
            </div>
        </nav>
    );
}
