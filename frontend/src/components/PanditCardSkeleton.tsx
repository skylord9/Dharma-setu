
import React from 'react';

export const PanditCardSkeleton = () => {
    return (
        <div role="status" aria-label="Loading pandit data" className="bg-[#FFFDF9] rounded-2xl shadow-sm overflow-hidden flex flex-col border border-[#E8DFC9] w-full">
            <div className="w-full h-56 skeleton-bg relative overflow-hidden">
                <div className="absolute inset-0 sacred-image-shimmer" />
            </div>
            <div className="p-5 flex flex-col flex-grow space-y-3">
                <div className="h-6 skeleton-bg-darker rounded-lg w-3/4 mb-1"></div>
                <div className="h-3.5 skeleton-bg rounded-md w-1/2"></div>
                <div className="h-3.5 skeleton-bg rounded-md w-1/3 mb-2"></div>
                <div className="mt-auto pt-3">
                    <div className="h-7 skeleton-bg-darker rounded-md w-1/3 mb-3"></div>
                    <div className="h-10 skeleton-bg-darker rounded-full w-full"></div>
                </div>
            </div>
        </div>
    );
};

