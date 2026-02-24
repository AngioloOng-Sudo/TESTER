import React from "react";

const CarouselSkeleton = () => {
  return (
    <div className="relative w-full h-[450px] md:h-[500px] mt-8 rounded-2xl overflow-hidden shadow-xl border border-gray-100 dark:border-gray-800 bg-gray-200 dark:bg-gray-800 animate-pulse">
      
      {/* Text Overlay Placeholder */}
      <div className="absolute inset-0 p-12 flex flex-col justify-end">
        {/* Tag */}
        <div className="h-6 w-24 bg-gray-300 dark:bg-gray-700 rounded-full mb-4" />
        
        {/* Title (Large) */}
        <div className="h-10 w-3/4 md:w-1/2 bg-gray-300 dark:bg-gray-700 rounded mb-4" />
        
        {/* Description (Medium) */}
        <div className="h-4 w-full md:w-2/3 bg-gray-300 dark:bg-gray-700 rounded mb-2" />
        <div className="h-4 w-2/3 md:w-1/2 bg-gray-300 dark:bg-gray-700 rounded mb-6" />
        
        {/* Button Placeholder */}
        <div className="h-12 w-40 bg-gray-300 dark:bg-gray-700 rounded-lg" />
      </div>

      {/* Pagination Dots Placeholder */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
        <div className="h-2 w-8 bg-gray-400 dark:bg-gray-600 rounded-full" />
        <div className="h-2 w-2 bg-gray-400 dark:bg-gray-600 rounded-full" />
        <div className="h-2 w-2 bg-gray-400 dark:bg-gray-600 rounded-full" />
      </div>
    </div>
  );
};

export default CarouselSkeleton;