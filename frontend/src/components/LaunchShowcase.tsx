import { Icon } from './Icon';
import type { LaunchSettings } from '../services/launchSettings';
import { visibleLaunchDestinations } from '../services/launchNavigation';

export function LaunchShowcase({ settings, unavailable }: { settings: LaunchSettings | null; unavailable: boolean }) {
    const items = visibleLaunchDestinations(settings);

    return (
        <section id="three-pillars" tabIndex={-1} aria-labelledby="launch-title" className="scroll-mt-8 border-y border-[#E8DFC9] bg-[#FFFDF9] px-5 py-10 sm:py-16">
            <div className="mx-auto max-w-6xl">
                <h2 id="launch-title" className="mb-6 font-serif text-3xl font-bold text-[#3B0F0F] sm:text-4xl">Explore Dharma Setu</h2>
                {items.length === 0 ? (
                    <p role="status" className="text-sm text-[#6D4C41]">
                        {unavailable ? 'Could not load the available sections. Refresh the page to try again.'
                            : settings ? 'There are no public sections available right now.' : 'Loading available sections…'}
                    </p>
                ) : (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {items.map(item => {
                            const preview = item.status === 'visible';
                            const canBrowse = item.section === 'seva' || item.section === 'mart';
                            return (
                                <a key={item.section} href={`#/${item.view}`} className="group flex min-h-48 flex-col rounded-2xl border border-[#E8DFC9] bg-white p-5 shadow-sm transition-colors hover:border-[#8C5E3C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1717]">
                                    <span className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.accent}`} aria-hidden="true">
                                        <Icon name={item.icon} className="h-5 w-5" />
                                    </span>
                                    <h3 className="font-serif text-xl font-bold text-[#3B0F0F]">{item.title}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-[#6D4C41]">
                                        {preview && !canBrowse ? 'Coming soon.' : item.description}
                                    </p>
                                    <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-[#6B1717]">
                                        {preview && !canBrowse ? 'View preview' : item.action}
                                        <Icon name="chevron-right" className="h-4 w-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                                    </span>
                                    {preview && canBrowse && <span className="mt-1 text-xs text-[#6D4C41]">Browsing only · Orders paused</span>}
                                </a>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}
