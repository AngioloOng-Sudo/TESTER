"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useTheme } from "../../../components/ThemeContext";

import { SearchResult } from "../../types/system";

import MarketplaceHeader from "../../../components/sections/MarketplaceHeader";
import HeroSection from "../../../components/sections/HeroSection";
import ImageCarousel from "../../../components/sections/ImageCarousel";
import TrendingArticles from "../../../components/sections/TrendingArticles";
import WhatWeOffer from "../../../components/sections/WhatWeOffer";
import FooterCTA from "../../../components/sections/FooterCTA";

// ---------------------------------------------------------
// 1. SKELETON PRIMITIVES
// ---------------------------------------------------------
const Skeleton = ({ className }: { className?: string }) => (
  <div
    className={`bg-gray-200 dark:bg-gray-700/50 animate-pulse rounded-md ${className}`}
  />
);

// ✅ MODIFIED: Buttons removed from Hero Skeleton
const HeroSkeleton = () => (
  <div className="flex flex-col items-center justify-center space-y-6 w-full py-10">
    <Skeleton className="h-12 w-3/4 md:w-1/2 rounded-lg" /> {/* Title */}
    <Skeleton className="h-4 w-full md:w-2/3" /> {/* Subtitle line 1 */}
    <Skeleton className="h-4 w-5/6 md:w-1/2" /> {/* Subtitle line 2 */}
    {/* Button placeholders removed */}
  </div>
);

const CarouselSkeleton = () => (
  <div className="w-full space-y-4">
    <div className="flex justify-between items-end">
      <Skeleton className="h-8 w-48" /> {/* Section Title */}
      {/* Nav buttons removed from skeleton if desired, or keep as structural elements */}
      <div className="flex gap-2">
         {/* Kept as small circles or remove if you want absolutely no buttons */}
        <Skeleton className="h-10 w-10 rounded-full" /> 
        <Skeleton className="h-10 w-10 rounded-full" /> 
      </div>
    </div>
    {/* Main Image Area */}
    <Skeleton className="w-full h-64 md:h-80 rounded-2xl" />
  </div>
);

const TrendingSkeleton = () => (
  <div className="w-full space-y-6">
    <Skeleton className="h-8 w-40 mb-4" /> {/* Section Title */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="w-full h-48 rounded-xl" /> {/* Article Image */}
          <Skeleton className="h-6 w-3/4" /> {/* Article Title */}
          <Skeleton className="h-4 w-full" /> {/* Article Desc */}
          <Skeleton className="h-4 w-2/3" />
        </div>
      ))}
    </div>
  </div>
);

const WhatWeOfferSkeleton = () => (
  <div className="w-full py-8">
    <Skeleton className="h-10 w-1/3 mx-auto mb-10" /> {/* Centered Header */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="p-4 border border-gray-100 dark:border-gray-800 rounded-xl space-y-4">
          <Skeleton className="h-12 w-12 rounded-lg" /> {/* Icon */}
          <Skeleton className="h-6 w-2/3" /> {/* Title */}
          <Skeleton className="h-20 w-full" /> {/* Description block */}
        </div>
      ))}
    </div>
  </div>
);

const FooterCTASkeleton = () => (
  <Skeleton className="w-full h-40 rounded-2xl" />
);

// ---------------------------------------------------------
// SCROLL ANIMATION WRAPPER
// ---------------------------------------------------------
interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

const ScrollReveal = ({
  children,
  delay = 0,
  className = "",
}: ScrollRevealProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className={`w-full ${className}`}
    >
      {children}
    </motion.div>
  );
};

// ---------------------------------------------------------
// MAIN PAGE
// ---------------------------------------------------------
export default function App() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const { isDarkMode } = useTheme();

  // 1. Loading State
  const [isLoading, setIsLoading] = useState(true);

  // 2. Simulate Data Fetching
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000); 

    return () => clearTimeout(timer);
  }, []);

  const handleSignInClick = () => router.push("/loginPage");

  const handleOfferClick = () => {
    router.push("/what-we-offer");
  };

  const searchResults: SearchResult[] = useMemo(() => {
    if (!searchQuery) return [];
    const allServices: SearchResult[] = [
      {
        id: "it-security",
        name: "IT Security / Cybersecurity",
        description: "Secure your IT assets from threats and ensure compliance",
        category: "Security",
        icon: null,
        color: "bg-red-600",
      },
      {
        id: "infra-1",
        name: "Server Deployment",
        description: "Enterprise-grade server setup and configuration",
        category: "Infrastructure",
        icon: null,
        color: "bg-indigo-600",
      },
    ];
    const lowerQuery = searchQuery.toLowerCase();
    return allServices
      .filter(
        (service) =>
          service.name.toLowerCase().includes(lowerQuery) ||
          service.description.toLowerCase().includes(lowerQuery)
      )
      .slice(0, 10);
  }, [searchQuery]);

  // ---------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------
  return (
    <div className="min-h-screen w-full font-sans transition-colors duration-300 flex flex-col items-center">
      {/* FIXED HEADER */}
      <MarketplaceHeader
        onSignInClick={handleSignInClick}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchResults={searchResults}
        onSearchResultClick={() => setSearchQuery("")}
      />

      {/* ✅ MAIN CONTAINER */}
      <div className="h-20"></div>
      <div className="pt-28 w-full max-w-5xl px-6 pb-10 mx-auto flex flex-col gap-16 md:gap-24">
        
        {isLoading ? (
          // SKELETON STATE (Buttons removed from HeroSkeleton)
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-16 md:gap-24"
          >
            <HeroSkeleton />
            <CarouselSkeleton />
            <TrendingSkeleton />
            <WhatWeOfferSkeleton />
            <FooterCTASkeleton />
          </motion.div>
        ) : (
          // CONTENT STATE
          <>
            <ScrollReveal>
              <HeroSection onGetStartedClick={handleSignInClick} />
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <div className="w-full">
                <ImageCarousel />
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <div className="w-full">
                <TrendingArticles />
              </div>
            </ScrollReveal>

<ScrollReveal delay={0.1}>
  <div
    onClick={(e) => {
      // if the click came from inside the slider, do NOTHING
      if ((e.target as HTMLElement).closest("[data-offer-slider]")) return;

      // otherwise, go to what-we-offer page
      handleOfferClick();
    }}
    className="w-full cursor-pointer transition-opacity hover:opacity-90 active:scale-[0.99] duration-200"
  >
    <WhatWeOffer />
  </div>
</ScrollReveal>



            <ScrollReveal>
              <FooterCTA />
            </ScrollReveal>
          </>
        )}
      </div>
    </div>
  );
}