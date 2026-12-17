import React from "react";

const SkeletonCard = () => {
  return (
    <div className="flex flex-col w-56 rounded-2xl overflow-hidden bg-surface-light">
      {/* Poster skeleton */}
      <div className="w-full h-80 skeleton-shimmer" />

      {/* Info skeleton */}
      <div className="p-3 space-y-2">
        <div className="h-4 w-3/4 rounded skeleton-shimmer" />
        <div className="h-3 w-1/2 rounded skeleton-shimmer" />
        <div className="flex items-center justify-between mt-3">
          <div className="h-8 w-24 rounded-full skeleton-shimmer" />
          <div className="h-4 w-10 rounded skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
