
import React from 'react';

export const BookCardSkeleton = () => {
    return (
        <div role="status" aria-label="Loading book data" className="bg-[#FFFDF9] rounded-2xl shadow-sm overflow-hidden border border-[#E8DFC9] w-full flex flex-col h-full">
            <div className="w-full h-56 skeleton-bg relative overflow-hidden">
                <div className="absolute inset-0 sacred-image-shimmer" />
            </div>
            <div className="p-5 flex flex-col flex-grow space-y-3">
                <div className="h-7 skeleton-bg-darker rounded-lg w-3/4 mb-1"></div>
                <div className="flex-grow space-y-2 pt-1">
                    <div className="h-3.5 skeleton-bg rounded-md w-full"></div>
                    <div className="h-3.5 skeleton-bg rounded-md w-full"></div>
                    <div className="h-3.5 skeleton-bg rounded-md w-4/5"></div>
                </div>
                <div className="h-8 skeleton-bg-darker rounded-md w-28 mt-4 self-start"></div>
            </div>
        </div>
    );
};

