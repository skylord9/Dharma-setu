
import React from 'react';

export const YatraCardSkeleton = () => {
    return (
        <div role="status" aria-label="Loading yatra data" className="bg-[#FFFDF9] rounded-2xl shadow-sm overflow-hidden border border-[#E8DFC9] flex flex-col h-full">
            <div className="w-full h-56 skeleton-bg relative overflow-hidden">
                <div className="absolute inset-0 sacred-image-shimmer" />
            </div>
            <div className="p-6 flex flex-col flex-grow space-y-3">
                <div className="h-7 skeleton-bg-darker rounded-lg w-3/4 mb-1"></div>
                <div className="space-y-2 pt-1">
                    <div className="h-3.5 skeleton-bg rounded-md w-full"></div>
                    <div className="h-3.5 skeleton-bg rounded-md w-5/6"></div>
                </div>
                <div className="flex items-center space-x-4 pt-2">
                    <div className="h-4 skeleton-bg rounded-md w-1/4"></div>
                    <div className="h-4 skeleton-bg rounded-md w-1/4"></div>
                </div>
                <div className="mt-auto pt-4 flex items-center justify-between gap-4">
                    <div className="w-1/3">
                        <div className="h-6 skeleton-bg-darker rounded w-full mb-1"></div>
                        <div className="h-3 skeleton-bg rounded w-1/2"></div>
                    </div>
                    <div className="h-10 skeleton-bg-darker rounded-full w-1/2"></div>
                </div>
            </div>
        </div>
    );
};

