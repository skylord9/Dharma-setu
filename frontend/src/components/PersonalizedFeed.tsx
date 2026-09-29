import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePersonalizedFeed } from '../hooks/usePersonalizedFeed';
import { I18nContent, Language } from '../types';
import { RecommendationCard } from './RecommendationCard';
import { Section } from './Section';
import { Icon } from './Icon';
import { useModal } from '../contexts/ModalContext';

import { CarouselSlider } from './CarouselSlider';

interface PersonalizedFeedProps {
    t: I18nContent;
    language: Language;
}

const RecommendationCardSkeleton = () => (
    <div className="w-64 flex-shrink-0 animate-pulse">
        <div className="bg-stone-300 h-32 rounded-t-lg"></div>
        <div className="bg-white p-3 rounded-b-lg border border-stone-200">
            <div className="h-3 bg-stone-200 rounded w-1/2 mb-2"></div>
            <div className="h-5 bg-stone-300 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-stone-200 rounded w-full"></div>
            <div className="h-3 bg-stone-200 rounded w-5/6 mt-1"></div>
        </div>
    </div>
);

export const PersonalizedFeed = ({ t, language }: PersonalizedFeedProps) => {
    const { currentUser } = useAuth();
    const { feed, isLoading } = usePersonalizedFeed(language);
    const { openModal } = useModal();

    const title = currentUser?.name
        ? t.feedForYou.replace('{name}', currentUser.name.split(' ')[0])
        : t.feedDiscover;

    if (isLoading) {
        return (
            <Section id="personalized-feed" title={title} icon={<Icon name="star" className="w-8 h-8" />}>
                <div className="flex gap-4 overflow-hidden py-2 px-1">
                    {[...Array(4)].map((_, i) => <RecommendationCardSkeleton key={i} />)}
                </div>
            </Section>
        );
    }

    if (!feed || feed.length === 0) {
        return null; // Don't show the section if there's nothing to recommend
    }

    return (
        <Section id="personalized-feed" title={title} icon={<Icon name="star" className="w-8 h-8" />}>
            <CarouselSlider ariaLabel="Personalized recommendations" itemClassName="w-64 sm:w-72 shrink-0 snap-start">
                {feed.map((item, index) => (
                    <RecommendationCard
                        key={`${item.type}-${item.item.id}-${index}`}
                        feedItem={item}
                        t={t}
                        onViewImage={() => openModal('imageDetail', { imageUrl: item.item.imageUrl, altText: item.item.name })}
                    />
                ))}
            </CarouselSlider>
        </Section>
    );
};
