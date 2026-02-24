"use client";

const SKELETON_STYLE = { animationDuration: "5s" };

export function SkeletonCard() {
  return (
    <div className="flex flex-col border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-gray-900/50 shadow-sm h-full">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-lg bg-gray-200 dark:bg-gray-800 animate-pulse" style={SKELETON_STYLE} />
        <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse" style={SKELETON_STYLE} />
      </div>
      <div className="space-y-3 mb-6 flex-grow">
        <div className="h-5 w-3/4 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" style={SKELETON_STYLE} />
        <div className="h-4 w-full bg-gray-200 dark:bg-gray-800 rounded animate-pulse" style={SKELETON_STYLE} />
        <div className="h-4 w-2/3 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" style={SKELETON_STYLE} />
      </div>
      <div className="pt-4 border-t border-gray-100 dark:border-gray-800 mt-auto flex justify-between">
        <div className="h-6 w-20 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse" style={SKELETON_STYLE} />
        <div className="h-6 w-16 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" style={SKELETON_STYLE} />
      </div>
    </div>
  );
}

export function SkeletonListRow() {
  return (
    <div className="border-b border-gray-200 dark:border-gray-800 p-4 flex items-center justify-between">
      <div className="flex items-center gap-4 w-1/3">
        <div className="w-8 h-8 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" style={SKELETON_STYLE} />
        <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" style={SKELETON_STYLE} />
      </div>
      <div className="h-4 w-24 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" style={SKELETON_STYLE} />
      <div className="h-6 w-20 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse" style={SKELETON_STYLE} />
      <div className="h-4 w-32 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" style={SKELETON_STYLE} />
      <div className="w-6 h-6 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" style={SKELETON_STYLE} />
    </div>
  );
}

export function SkeletonFilterPill() {
  return (
    <div className="h-8 w-24 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse" style={SKELETON_STYLE} />
  );
}
