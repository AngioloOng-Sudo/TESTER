"use client";

import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  GraduationCap, 
  ChevronLeft, 
  ChevronRight, 
  Code, 
  Wifi, 
  Lightbulb,
  Laptop,
  Layers
} from "lucide-react";
import { Card } from "../ui/card"; 
import Link from "next/link";

const WhatWeOffer: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const services = [
    { title: "Digital Transformation", desc: "Modernize workflows through cloud and automation.", icon: Lightbulb, color: "bg-purple-500", shadow: "shadow-purple-200 dark:shadow-purple-900/20" },
    { title: "Personal Computing", desc: "Devices and peripherals for productivity.", icon: Laptop, color: "bg-green-500", shadow: "shadow-green-200 dark:shadow-green-900/20" },
    { title: "Wired and Wireless Network", desc: "Next-gen connectivity for offices and teams.", icon: Wifi, color: "bg-blue-500", shadow: "shadow-blue-200 dark:shadow-blue-900/20" },
    { title: "Training and Certification", desc: "Upskill with modern IT courses and certifications.", icon: GraduationCap, color: "bg-pink-500", shadow: "shadow-pink-200 dark:shadow-pink-900/20" },
    { title: "Commercial Software", desc: "Business-grade software for collaboration and growth.", icon: Code, color: "bg-teal-500", shadow: "shadow-teal-200 dark:shadow-teal-900/20" },
    { title: "IT Security", desc: "Secure your IT assets from threats and ensure compliance.", icon: ShieldCheck, color: "bg-red-500", shadow: "shadow-red-200 dark:shadow-red-900/20" },
  ];

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % services.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + services.length) % services.length);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(nextSlide, 3000);
    return () => clearInterval(interval);
  }, [isPaused, currentIndex]);

  const visibleServices = [
    services[(currentIndex - 1 + services.length) % services.length],
    services[currentIndex],
    services[(currentIndex + 1) % services.length],
  ];

  return (
    <section className="relative py-16 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-blue-100/40 dark:bg-blue-900/10 blur-[100px] -z-10 rounded-full pointer-events-none"></div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-10 relative z-10">
          <div className="inline-flex items-center justify-center p-2.5 bg-blue-50 dark:bg-blue-900/20 rounded-xl mb-4 shadow-sm ring-1 ring-blue-100 dark:ring-blue-800">
             <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-3 tracking-tight">
            What We Offer
          </h2>
          <p className="text-base text-gray-500 dark:text-gray-400 max-w-2xl mx-auto font-medium">
            Explore the solutions we offer to transform and support your business.
          </p>
        </div>

        {/* Carousel Container */}
        <div 
          data-offer-slider
          className="flex flex-row justify-center items-center gap-0 md:gap-6 mb-8 relative h-[380px] md:h-[420px] w-full"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {visibleServices.map((service, index) => {
            const isCenter = index === 1;

            // --- CHANGED: Precise Mobile Centering Logic ---
            // 1. We position the card at 'left-1/2' (50% of container).
            // 2. We use translate to center it (-50%) and apply the stack offset.
            //    - Center card: -50%
            //    - Left (Prev) card: -60% (-50% center - 10% offset)
            //    - Right (Next) card: -40% (-50% center + 10% offset)
            let mobileTranslateClass = "-translate-x-1/2"; 
            if (!isCenter) {
                // If index is 0 (first item), move left (-60%). If index is 2, move right (-40%)
                mobileTranslateClass = index === 0 ? "-translate-x-[60%]" : "-translate-x-[40%]";
            }

            // Positioning and Layout Classes
            // Removed 'left-0 right-0 mx-auto' in favor of 'left-1/2' + specific transforms
            const positionClasses = `
              transition-all duration-700 ease-in-out
              absolute md:relative
              left-1/2 md:left-auto right-auto md:right-auto
              ${mobileTranslateClass} md:translate-x-0
            `;

            // Size and Visibility Classes
            const visualClasses = isCenter 
              ? "z-30 opacity-100 scale-100" 
              : `z-10 opacity-40 hover:opacity-60 grayscale-[50%] scale-90 pointer-events-none md:pointer-events-auto`;

            // Width Classes (Responsive)
            const stackWidthClasses = isCenter
              ? "w-[80vw] max-w-[300px] sm:w-[320px] md:w-[350px] h-[350px] md:h-[360px]"
              : "w-[75vw] max-w-[280px] sm:w-[300px] md:w-[300px] h-[320px]";

            // Wrapper Class Combination
            const wrapperClassName = `${positionClasses} ${visualClasses} ${stackWidthClasses} flex justify-center`;

            const CardContent = (
              <Card
                className={`
                  w-full h-full
                  flex flex-col items-center text-center p-4 md:p-6 
                  border transition-all duration-300
                  ${isCenter 
                    ? "bg-white dark:bg-gray-800 border-blue-100 dark:border-blue-900 ring-1 ring-black/5 cursor-pointer hover:border-blue-300 dark:hover:border-blue-700 shadow-xl" 
                    : "bg-white/40 dark:bg-gray-800/40 backdrop-blur-md border-transparent dark:border-white/5 shadow-none"
                  }
                  rounded-[1.75rem]
                `}
              >
                <div className={`mt-4 mb-6 transition-all duration-500 ${isCenter ? "scale-100" : "scale-75"}`}>
                  <div className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center text-white shadow-lg ${service.color} ${service.shadow}`}>
                    <service.icon size={28} className="md:w-[30px] md:h-[30px]" strokeWidth={2.5} />
                  </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-start w-full">
                  <h3 className={`text-lg font-bold mb-2 px-2 ${isCenter ? "text-gray-900 dark:text-white" : "text-gray-600 dark:text-gray-400"}`}>
                    {service.title}
                  </h3>
                  <p className={`text-sm leading-relaxed px-1 line-clamp-3 md:line-clamp-2 ${isCenter ? "text-gray-500 dark:text-gray-300" : "text-gray-400 dark:text-gray-600"}`}>
                    {service.desc}
                  </p>
                </div>

                <div className="mb-2 w-full px-2 md:px-4 pointer-events-none">
                  <div className={`w-full rounded-full border h-10 text-xs font-semibold flex items-center justify-center transition-colors
                    ${isCenter 
                      ? "border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30" 
                      : "border-gray-100 dark:border-gray-800 text-transparent opacity-0"
                    }`}
                  >
                    Explore Solutions
                  </div>
                </div>
              </Card>
            );

            return isCenter ? (
              <Link key={service.title} href="/what-we-offer" className={wrapperClassName}>
                {CardContent}
              </Link>
            ) : (
              <div key={service.title} className={wrapperClassName}>
                {CardContent}
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6 mt-0 relative z-50">
          <button 
            onClick={(e) => { e.stopPropagation(); prevSlide(); }}
            className="group w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-800 hover:shadow-md transition-all duration-300"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="flex items-center gap-2.5 bg-gray-100 dark:bg-gray-800/50 px-3 py-1.5 rounded-full pointer-events-none">
            {services.map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-500 ease-out ${
                  idx === currentIndex ? "w-6 bg-blue-600" : "w-1.5 bg-gray-300 dark:bg-gray-600"
                }`}
              />
            ))}
          </div>

          <button 
            onClick={(e) => { e.stopPropagation(); nextSlide(); }}
            className="group w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-800 hover:shadow-md transition-all duration-300"
          >
            <ChevronRight size={20} />
          </button>
        </div>

      </div>
    </section>
  );
};

export default WhatWeOffer;