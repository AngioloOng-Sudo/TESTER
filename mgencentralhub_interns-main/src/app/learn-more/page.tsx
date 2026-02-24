"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

import MarketplaceHeader from "@/components/sections/MarketplaceHeader";
import FooterCTA from "@/components/sections/FooterCTA";
import { SearchResult } from "@/src/types/system";

// Learn More Components
import BackButton from "@/components/learn_more/BackButton";
import HeaderSection from "@/components/learn_more/HeaderSection";
import WhoWeAreSection from "@/components/learn_more/WhoWeAreSection";
import MissionVisionSection from "@/components/learn_more/MissionVisionSection";
import CoreValuesSection from "@/components/learn_more/CoreValuesSection";

// ---------------------------------------------------------
// Scroll Reveal Component
// ---------------------------------------------------------
const ScrollReveal = ({
  children,
  delay = 0
}: {
  children: React.ReactNode;
  delay?: number
}) => {
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
};

export default function LearnMorePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  // ---------------------------------------------------------
  // Search Logic
  // ---------------------------------------------------------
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
      {
        id: "network-1",
        name: "Network Setup",
        description: "High-speed enterprise network solutions",
        category: "Networking",
        icon: null,
        color: "bg-green-600",
      },
    ];

    const q = searchQuery.toLowerCase();
    return allServices
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [searchQuery]);

  const handleSignInClick = () => router.push("/loginPage");

  return (
    // 1. Root Container: Centers everything using 'items-center'
    <div className="min-h-screen w-full font-sans transition-colors duration-500 flex flex-col items-center text-foreground">

      {/* Fixed Header */}
      <MarketplaceHeader
        onSignInClick={handleSignInClick}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchResults={searchResults}
        onSearchResultClick={() => setSearchQuery("")}
      />

      {/* 2. Main Content Container
          - pt-32: ample space from the top so content doesn't hide behind header
          - max-w-5xl: maintains the "Medium" width look
          - gap-20 md:gap-32: Massive spacing between sections for readability
      */}
      {/* jerwin code - Changed pt-24 to pt-32 to fix Back to Home button visibility */}
      <main className="pt-32 w-full max-w-5xl px-6 mx-auto flex flex-col gap-20 md:gap-32">


        {/* Intro Block: Back Button & Title */}
        <ScrollReveal>
          <div className="flex flex-col gap-8">
            <div className="flex">
              <BackButton />
            </div>
            <HeaderSection />
          </div>
        </ScrollReveal>

        {/* Section 1: Who We Are */}
        <ScrollReveal delay={0.1}>
          <div className="w-full">
            <WhoWeAreSection />
          </div>
        </ScrollReveal>

        {/* Section 2: Mission & Vision */}
        <ScrollReveal delay={0.1}>
          <div className="w-full">
            <MissionVisionSection />
          </div>
        </ScrollReveal>

        {/* Section 3: Core Values */}
        <ScrollReveal delay={0.1}>
          <div className="w-full mb-10">
            <CoreValuesSection />
          </div>
        </ScrollReveal>

        {/* Footer */}
        <ScrollReveal>
          <div className="w-full">
            <FooterCTA />
          </div>
        </ScrollReveal>

      </main>
    </div>
  );
}