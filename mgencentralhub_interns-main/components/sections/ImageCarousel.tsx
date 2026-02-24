"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../ui/button";
import Link from "next/link";

const ImageCarousel: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slides = [
    {
      img: "https://www.mgenesis.com/wp-content/uploads/2025/05/Deploying-people-banner.jpg",
      tag: "INNOVATE",
      title: "Empower your business with innovative IT services",
      desc: "Comprehensive solutions tailored to your success",
    },
    {
      img: "https://www.mgenesis.com/wp-content/uploads/2025/03/Reign-Jenny_1.jpg",
      tag: "About Us",
      title: "More Than An IT Solutions Provider",
      desc: "As your trusted digital transformation partner, we go beyond providing IT solutions.",
    },
    {
      img: "https://images.speedycourse.com/bf06fd46-37fd-4f43-b2ef-2c561d776626-20181025043334786_profile.jpg",
      tag: "About Us",
      title: "Experts in Digital Transformation",
      desc: "We offer insights that help you stay ahead in the ever-evolving digital landscape.",
    },
    {
      img: "https://www.mgenesis.com/wp-content/uploads/2025/03/EM-4-HEADER-BANNER-3.5.png",
      tag: "About Us",
      title: "Strategic IT Consulting",
      desc: "Navigating complex technology challenges with proven strategies and expert guidance.",
    },
  ];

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
    <div 
      className="
        group 
        relative 
        w-auto 
        h-[350px] md:h-[400px] 
        mt-8 
        rounded-2xl 
        overflow-hidden 
        shadow-2xl 
        mx-4 sm:mx-auto
        max-w-7xl
        select-none
      "
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
            index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
          }`}
        >
          {/* Image with Zoom Effect */}
          <img
            src={slide.img}
            alt={slide.title}
            className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${
              index === currentSlide ? "scale-110" : "scale-100"
            }`}
          />
          
          {/* Gradient Overlay & Content Container */}
          {/* UPDATED: Added 'pb-12 md:pb-14' to lift content away from the dots */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent md:bg-black/40 md:from-black/80 p-6 md:p-10 pb-12 md:pb-14 flex flex-col justify-end text-white items-center md:items-start">
            
            {/* Transition Content Wrapper */}
            <div className={`
              transition-all duration-700 delay-300 transform w-full flex flex-col items-center md:items-start text-center md:text-left
              ${index === currentSlide ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}
            `}>
              
              <span className="text-[10px] font-extrabold uppercase tracking-widest bg-orange-600 px-2.5 py-0.5 rounded-full w-fit mb-2 shadow-lg inline-block text-white">
                {slide.tag}
              </span>
              
              <h2 className="text-xl md:text-3xl font-extrabold mb-2 leading-tight max-w-full md:max-w-3xl drop-shadow-lg line-clamp-2 text-white">
                {slide.title}
              </h2>
              
              <p className="text-sm md:text-base font-light mb-4 max-w-full md:max-w-2xl text-gray-100 drop-shadow-md leading-relaxed line-clamp-2">
                {slide.desc}
              </p>
              
              <Link href="/contact">
                <Button className="w-fit px-5 h-9 md:px-6 md:h-10 bg-orange-600 hover:bg-orange-700 text-white border-none text-sm font-semibold shadow-xl hover:translate-x-1 transition-all">
                  Contact Us <ArrowRight size={16} className="ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      ))}
      
      {/* Navigation Arrows */}
      <button 
        onClick={prevSlide}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 bg-black/20 hover:bg-black/60 text-white p-1.5 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0"
      >
        <ChevronLeft size={20} />
      </button>

      <button 
        onClick={nextSlide}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 bg-black/20 hover:bg-black/60 text-white p-1.5 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0"
      >
        <ChevronRight size={20} />
      </button>

      {/* Indicators (Fixed White Color) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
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
  );
};

export default ImageCarousel;