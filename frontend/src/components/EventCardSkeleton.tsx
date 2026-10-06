
import React from 'react';

export const EventCardSkeleton = () => {
    return (
        <div role="status" aria-label="Loading event data" className="bg-[#FFFDF9] rounded-2xl shadow-sm overflow-hidden border border-[#E8DFC9] flex flex-col md:flex-row h-full">
            <div className="md:w-1/2 h-64 md:h-auto skeleton-bg relative overflow-hidden">
                <div className="absolute inset-0 sacred-image-shimmer" />
            </div>
            <div className="md:w-1/2 p-6 flex flex-col space-y-3">
                <div className="h-7 skeleton-bg-darker rounded-lg w-3/4 mb-1"></div>
                <div className="h-3.5 skeleton-bg rounded-md w-1/2"></div>
                <div className="h-3.5 skeleton-bg rounded-md w-1/3 mb-1"></div>
                <div className="flex-grow space-y-2 pt-1">
                    <div className="h-3.5 skeleton-bg rounded-md w-full"></div>
                    <div className="h-3.5 skeleton-bg rounded-md w-full"></div>
                    <div className="h-3.5 skeleton-bg rounded-md w-5/6"></div>
                </div>
                <div className="mt-auto pt-4 flex items-center justify-between gap-4">
                    <div className="h-6 skeleton-bg rounded-full w-24"></div>
                    <div className="h-8 skeleton-bg-darker rounded-lg w-24"></div>
                </div>
            </div>
        </div>
    );
};

