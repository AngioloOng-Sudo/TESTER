"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ArrowRight, FileText, ChevronLeft, ChevronRight } from "lucide-react"; 
import { Button } from "../ui/button";
import Link from "next/link";

const TrendingArticles: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slides = [
    {
      id: 1,
      img: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2070&auto=format&fit=crop",
      tag: "INNOVATE",
      title: "Digital Transformation: A Complete Guide for Businesses",
      desc: "Transform your business with digital technologies and modernize your workflows for competitive advantage.",
      author: "Emma Rodriguez",
      date: "Nov 3, 2025",
    },
    {
      id: 2,
      img: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop",
      tag: "CLOUD",
      title: "The Future of Cloud Computing in 2025",
      desc: "Explore how serverless architecture and edge computing are redefining enterprise infrastructure.",
      author: "Sarah Jenkins",
      date: "Oct 28, 2025",
    },
    {
      id: 3,
      img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop",
      tag: "SECURITY",
      title: "Zero Trust Security Models Explained",
      desc: "Why traditional perimeter security is failing and how Zero Trust architecture saves modern businesses.",
      author: "Michael Chang",
      date: "Oct 15, 2025",
    },
  ];

  // Manual Navigation Logic
  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  }, [slides.length]);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  // Auto-sliding logic (Pauses on hover)
  useEffect(() => {
    if (isPaused) return;
    const timer = setTimeout(() => {
      nextSlide();
    }, 5000);
    return () => clearTimeout(timer);
  }, [currentSlide, isPaused, nextSlide]);

  return (
    // Main Container
    <div className="max-w-7xl mx-auto mt-8 px-4 lg:px-8">
      
      {/* --- HEADER SECTION (Mobile: Stacked & Centered, Desktop: Row & Split) --- */}
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4 sm:gap-0 text-center sm:text-left">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Blue Icon Box */}
          <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-xl flex items-center justify-center shadow-sm">
            <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          {/* Title & Subtitle */}
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
              Trending Articles
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Latest insights & technology trends
            </p>
          </div>
        </div>

        {/* 'See More' Link */}
        <Link
          href="/articles"
          className="group flex items-center text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-full"
        >
          See More
          <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* --- ENHANCED CAROUSEL --- */}
      <div 
        className="
          group
          relative 
          w-full 
          h-[400px] md:h-[400px] 
          rounded-2xl 
          overflow-hidden 
          shadow-2xl
          select-none
        "
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
              index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
          >
            {/* Image with Ken Burns Zoom Effect */}
            <img
              src={slide.img}
              alt={slide.title}
              className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${
                index === currentSlide ? "scale-110" : "scale-100"
              }`}
            />
            
            {/* Gradient Overlay & Content Container */}
            {/* Added: items-center for mobile centering, md:items-start for desktop */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent md:via-black/40 p-6 md:p-10 flex flex-col justify-end items-center md:items-start text-white pb-12 md:pb-10">
              <div 
                className={`
                  transition-all duration-700 delay-300 transform flex flex-col items-center md:items-start text-center md:text-left
                  ${index === currentSlide ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}
                `}
              >
                
                {/* Tag */}
                <span className="text-[10px] font-extrabold uppercase tracking-widest bg-blue-600 px-2.5 py-0.5 rounded-full mb-3 shadow-lg inline-block text-white">
                  {slide.tag}
                </span>

                {/* Title */}
                <h2 className="text-xl md:text-3xl font-extrabold mb-3 leading-tight max-w-3xl drop-shadow-lg line-clamp-2 text-white">
                  {slide.title}
                </h2>
                
                {/* Description */}
                <p className="text-sm md:text-base font-light mb-4 max-w-2xl text-gray-100 drop-shadow-md leading-relaxed line-clamp-2">
                  {slide.desc}
                </p>

                {/* Author/Date line */}
                <div className="flex items-center text-xs md:text-sm font-medium text-gray-300 gap-3 backdrop-blur-sm bg-black/20 px-3 py-1 rounded-full border border-white/10">
                  <span className="text-white">{slide.author}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                  <span>{slide.date}</span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Navigation Arrows (Show on Hover, Hidden on small mobile to avoid clutter) */}
        <button 
          onClick={prevSlide}
          className="hidden md:block absolute left-3 top-1/2 -translate-y-1/2 z-20 bg-black/20 hover:bg-black/60 text-white p-1.5 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0"
        >
          <ChevronLeft size={24} />
        </button>

        <button 
          onClick={nextSlide}
          className="hidden md:block absolute right-3 top-1/2 -translate-y-1/2 z-20 bg-black/20 hover:bg-black/60 text-white p-1.5 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0"
        >
          <ChevronRight size={24} />
        </button>

        {/* Pagination Dots (Fixed White Color with Gap) */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3 z-20">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`h-1.5 rounded-full transition-all duration-300 shadow-sm ${
                index === currentSlide
                  ? "w-6 bg-white"
                  : "w-1.5 bg-white/50 hover:bg-white"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrendingArticles;