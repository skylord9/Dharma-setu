
import React from 'react';

export const TempleCardSkeleton = () => {
    return (
        <div role="status" aria-label="Loading temple data" className="bg-[#FFFDF9] rounded-2xl shadow-sm overflow-hidden border border-[#E8DFC9] flex flex-col h-full">
            <div className="w-full h-52 skeleton-bg relative overflow-hidden">
                <div className="absolute inset-0 sacred-image-shimmer" />
            </div>
            <div className="p-5 flex flex-col flex-grow space-y-3">
                <div className="h-6 skeleton-bg-darker rounded-lg w-3/4 mb-1"></div>
                <div className="h-3.5 skeleton-bg rounded-md w-1/2"></div>
                <div className="space-y-2 pt-2">
                    <div className="h-3 skeleton-bg rounded-md w-full"></div>
                    <div className="h-3 skeleton-bg rounded-md w-5/6"></div>
                </div>
                <div className="h-9 skeleton-bg-darker rounded-full w-28 mt-4 ml-auto"></div>
            </div>
        </div>
    );
};
