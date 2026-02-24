"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  GraduationCap,
  Code,
  Wifi,
  Lightbulb,
  Laptop,
  ArrowRight,
  ArrowLeft,
  X,
  CheckCircle,
} from "lucide-react";

// ✅ Import Layout & Context
import MarketplaceHeader from "@/components/sections/MarketplaceHeader";
import FooterCTA from "@/components/sections/FooterCTA";
import { useTheme } from "@/components/ThemeContext";

// ✅ Import UI Components
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// ---------------------------------------------------------
// 1. SKELETON COMPONENTS
// ---------------------------------------------------------
const Skeleton = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded-md ${className}`} />
);

const GridSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {[1, 2, 3, 4, 5, 6].map((i) => (
      <div
        key={i}
        className="p-6 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl flex flex-col items-center space-y-6 h-full"
      >
        <Skeleton className="w-16 h-16 rounded-2xl" />
        <div className="w-full flex flex-col items-center space-y-3 flex-1">
          <Skeleton className="h-6 w-3/5" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-3/5" />
        </div>
        <Skeleton className="h-10 w-full rounded-full mt-6" />
      </div>
    ))}
  </div>
);

// ---------------------------------------------------------
// MAIN PAGE COMPONENT
// ---------------------------------------------------------
export default function WhatWeOfferPage() {
  const router = useRouter();
  const { isDarkMode } = useTheme();

  // Header State
  const [searchQuery, setSearchQuery] = useState("");

  // ✅ Loading State
  const [isLoading, setIsLoading] = useState(true);

  // ✅ Modal State
  const [selectedService, setSelectedService] = useState<any>(null);

  const handleSignInClick = () => router.push("/loginPage");

  // ✅ Simulate Data Fetching
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // ✅ Prevent scrolling when modal is open
  useEffect(() => {
    if (selectedService) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [selectedService]);

  // ---------------------------------------------------------
  // SERVICES DATA
  // ---------------------------------------------------------
  const services = [
    {
      title: "Digital Transformation",
      desc: "Modernize workflows through cloud and automation.",
      details: "We help businesses transition from legacy systems to modern cloud architectures, ensuring scalability and efficiency.",
      features: ["Cloud Migration", "Process Automation", "Legacy Modernization", "Data Analytics Integration"],
      icon: Lightbulb,
      color: "bg-purple-500 text-white shadow-purple-200 dark:shadow-none",
      btnColor: "text-purple-600 dark:text-purple-400"
    },
    {
      title: "Personal Computing",
      desc: "Devices and peripherals for productivity.",
      details: "Equip your workforce with high-performance laptops, workstations, and ergonomic peripherals tailored to their roles.",
      features: ["Enterprise Laptop Procurement", "Workstation Setup", "Peripheral Management", "Hardware Lifecycle Support"],
      icon: Laptop,
      color: "bg-green-500 text-white shadow-green-200 dark:shadow-none",
      btnColor: "text-green-600 dark:text-green-400"
    },
    {
      title: "Wired & Wireless Network",
      desc: "Next-gen connectivity for offices and teams.",
      details: "Build a robust network infrastructure that ensures seamless connectivity, low latency, and high availability for your operations.",
      features: ["SD-WAN Implementation", "Wi-Fi 6 Deployment", "Network Architecture Design", "Remote Access VPNs"],
      icon: Wifi,
      color: "bg-blue-500 text-white shadow-blue-200 dark:shadow-none",
      btnColor: "text-blue-600 dark:text-blue-400"
    },
    {
      title: "Training & Certification",
      desc: "Upskill with modern IT courses and certifications.",
      details: "Empower your team with industry-recognized certifications and hands-on training workshops in the latest technologies.",
      features: ["Cybersecurity Workshops", "Cloud Certifications (AWS/Azure)", "DevOps Training", "ITIL Frameworks"],
      icon: GraduationCap,
      color: "bg-pink-500 text-white shadow-pink-200 dark:shadow-none",
      btnColor: "text-pink-600 dark:text-pink-400"
    },
    {
      title: "Commercial Software",
      desc: "Business-grade software for collaboration and growth.",
      details: "License and deploy top-tier commercial software to enhance team collaboration, project management, and operational speed.",
      features: ["Microsoft 365 Licensing", "Project Management Tools", "CRM Implementation", "Design Suite Access"],
      icon: Code,
      color: "bg-teal-500 text-white shadow-teal-200 dark:shadow-none",
      btnColor: "text-teal-600 dark:text-teal-400"
    },
    {
      title: "IT Security",
      desc: "Secure your IT assets from threats and ensure compliance.",
      details: "Protect your organization with comprehensive security audits, real-time threat monitoring, and compliance management strategies.",
      features: ["Penetration Testing", "Endpoint Protection", "Data Encryption", "Compliance Audits (ISO/GDPR)"],
      icon: ShieldCheck,
      color: "bg-red-500 text-white shadow-red-200 dark:shadow-none",
      btnColor: "text-red-600 dark:text-red-400"
    },
  ];

  // ---------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------
  return (
    <div className={`min-h-screen w-full flex flex-col items-center font-sans transition-colors duration-300 ${isDarkMode ? "dark bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
      }`}>

      {/* FIXED HEADER */}
      <MarketplaceHeader
        onSignInClick={handleSignInClick}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchResults={[]}
        onSearchResultClick={() => { }}
      />

      <main className="pt-32 w-full max-w-5xl px-6 mx-auto flex flex-col gap-16 relative">

        {/* Back to Home Button */}
        <div className="flex justify-start mb-8">
          <button
            onClick={() => router.push("/")}
            className="h-10 w-10 flex items-center justify-center rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Back to Home"
          >
            <ArrowLeft className="w-4 h-4 text-gray-700 dark:text-gray-300" />
          </button>
        </div>

        {/* Page Title Section */}
        <div className="text-center space-y-4 mb-10">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            What We Offer
          </h1>
          <p className="text-base md:text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Comprehensive IT solutions designed to transform your business infrastructure securely and efficiently.
          </p>
        </div>

        {/* LOADING vs REAL CONTENT */}
        {isLoading ? (
          <GridSkeleton />
        ) : (
          <div className="grid grid-cols-1 mb-10 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Card
                key={index}
                className="group relative flex flex-col items-center text-center p-6 
                           bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700
                           rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 
                           transition-all duration-300 ease-out cursor-pointer h-full"
              >
                {/* Icon Container */}
                <div className="mb-6 relative">
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg transform transition-transform duration-300 group-hover:scale-110 ${service.color}`}
                  >
                    <service.icon size={32} strokeWidth={2} />
                  </div>
                </div>

                {/* Text Content */}
                <div className="flex-1 flex flex-col items-center w-full">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-6 max-w-[240px]">
                    {service.desc}
                  </p>
                </div>

                {/* Button */}
                <div className="w-full mt-auto">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedService(service)}
                    className="w-full rounded-full border-gray-200 dark:border-gray-600 
                               text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-gray-700
                               group-hover:border-blue-200 dark:group-hover:border-blue-500
                               group-hover:text-blue-600 dark:group-hover:text-blue-300
                               transition-all duration-300 py-6"
                  >
                    Explore Solution <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        <div className="w-full">
          <FooterCTA />
        </div>

      </main>

      {/* --------------------------------------------------------- */}
      {/* COMPACT MODAL IMPLEMENTATION */}
      {/* --------------------------------------------------------- */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedService(null)}
          />

          {/* Modal Container - Compact & Single Column */}
          <div className="relative w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header: Just Title & Close Button */}
            {/* Using the service color for background to keep branding, but simplified */}
            <div className={`px-6 py-4 flex justify-between items-center ${selectedService.color.split(' ')[0]}`}>
              <h3 className="text-lg font-bold text-white tracking-wide">
                {selectedService.title}
              </h3>
              <button
                onClick={() => setSelectedService(null)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/20 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 overflow-y-auto max-h-[70vh] scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-700">
              
              {/* Overview */}
              <div className="mb-6">
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                  {selectedService.details}
                </p>
              </div>

              {/* Features List */}
              <div className="mb-6">
                <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3">
                  Key Features
                </h4>
                <div className="space-y-2">
                  {selectedService.features.map((feature: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                      <CheckCircle className={`w-4 h-4 mt-0.5 ${selectedService.btnColor.split(' ')[0]}`} />
                      <span className="text-gray-700 dark:text-gray-200 text-sm">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <Button 
                className={`w-full rounded-full py-5 font-semibold shadow-md active:scale-95 transition-transform ${selectedService.color.split(' ')[0]}`}
              >
                Get Started
              </Button>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}