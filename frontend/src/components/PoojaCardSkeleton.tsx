
import React from 'react';

export const PoojaCardSkeleton = () => {
    return (
        <div role="status" aria-label="Loading pooja data" className="bg-[#FFFDF9] rounded-2xl shadow-sm overflow-hidden flex flex-col border border-[#E8DFC9] w-full">
            <div className="w-full h-48 skeleton-bg relative overflow-hidden">
                <div className="absolute inset-0 sacred-image-shimmer" />
            </div>
            <div className="p-5 flex flex-col flex-grow space-y-3">
                <div className="h-6 skeleton-bg-darker rounded-lg w-3/4 mb-1"></div>
                <div className="h-3.5 skeleton-bg rounded-md w-1/2 mb-1"></div>
                <div className="flex-grow space-y-2 pt-1">
                    <div className="h-3.5 skeleton-bg rounded-md w-full"></div>
                    <div className="h-3.5 skeleton-bg rounded-md w-5/6"></div>
                </div>
                <div className="h-7 skeleton-bg-darker rounded-md w-1/3 mt-2"></div>
                <div className="h-10 skeleton-bg-darker rounded-full w-full mt-3"></div>
            </div>
        </div>
    );
};

