// app/client/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ClientRoute } from "../../components/ProtectedRoute";
import { CartProvider } from "@/components/ui/cart/CartContext";
import { useMarketplaceStatus } from "@/src/hooks/useModuleStatus";
import ModuleDisabledMessage from "@/components/ModuleDisabledMessage";

import ClientMarketplaceHeader from "@/components/sections/ClientMarketplaceHeader";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import MarketplaceCategories from "@/components/sections/MarketplaceCategories";
import ProductGrid from "@/components/sections/ProductGrid";
import SolutionBundles from "@/components/sections/SolutionBundles";
import ChatbotWidget from "@/components/ChatbotWidget";
import api from "@/src/lib/api";

import { useAuth } from "@/src/contexts/AuthContext";



// ---------------------------------------------------------
// SKELETON LOADERS
// ---------------------------------------------------------
const Skeleton = ({ className }: { className?: string }) => (
  <div
    className={`bg-gray-200 dark:bg-gray-700/50 animate-pulse rounded-md ${className}`}
  />
);

const HeaderSkeleton = () => (
  <div className="h-16 bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800">
    <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
      <Skeleton className="h-8 w-32" />
      <div className="hidden md:flex items-center gap-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-full" />
      </div>
    </div>
  </div>
);

const HeroSkeleton = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-4">
      <div>
        <Skeleton className="h-8 w-48 mb-3" />
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-4 w-96 mt-2" />
      </div>
      <Skeleton className="h-10 w-32 rounded-full" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
      {[1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-96 rounded-2xl" />
      ))}
    </div>
  </div>
);

const CategoriesSkeleton = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <div className="text-center mb-6">
      <Skeleton className="h-10 w-64 mx-auto mb-3" />
      <Skeleton className="h-4 w-96 mx-auto" />
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <Skeleton key={i} className="h-48 rounded-2xl" />
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------
// CLIENT DASHBOARD CONTENT
// ---------------------------------------------------------
function ClientHomePageContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  
  // Check if marketplace module is active
  const { isActive: isMarketplaceActive, loading: moduleLoading } = useMarketplaceStatus();
  const { logout } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    if (query.length > 2) {
      setSearchResults([
        {
          id: "search-1",
          name: "Firewall Protection",
          description: "Advanced network security solution",
          category: "Security",
          color: "bg-red-600",
        },
        {
          id: "search-2",
          name: "Cloud Backup",
          description: "Secure cloud storage and backup",
          category: "Cloud",
          color: "bg-blue-600",
        },
      ]);
    } else {
      setSearchResults([]);
    }
  };

  const handleSearchResultClick = (result: any) => {
    console.log("Clicked result:", result.name);
    setSearchQuery("");
    setSearchResults([]);
  };

  // Show loading while checking module status
  if (moduleLoading || isLoading) {
    return (
      <CartProvider>
        <div className="min-h-screen w-full font-sans transition-colors duration-300 bg-gray-50 dark:bg-gray-950">
          <HeaderSkeleton />
          <div className="pt-24">
            <HeroSkeleton />
            <CategoriesSkeleton />
          </div>
        </div>
      </CartProvider>
    );
  }

  // Show disabled message if marketplace is not active
  if (!isMarketplaceActive) {
    return (
      <div className="min-h-screen w-full font-sans transition-colors duration-300 bg-gray-50 dark:bg-gray-950">
        <ModuleDisabledMessage
          moduleName="Client Marketplace"
          showLogout={true}
          onLogout={logout}
          message="The marketplace is currently unavailable. All shopping features have been temporarily disabled."
        />
      </div>
    );
  }

  return (
    <CartProvider>
      <div className="min-h-screen w-full font-sans transition-colors duration-300 bg-gray-50 dark:bg-gray-950">
        {/* Chatbot Widget - Always visible */}
        <ChatbotWidget />
        
        {/* CONTENT STATE */}
        <>
          <ClientMarketplaceHeader
            onSearchChange={handleSearchChange}
            searchQuery={searchQuery}
            searchResults={searchResults}
            onSearchResultClick={handleSearchResultClick}
          />

          <main className="pt-20">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              // UPDATED: Kept gap-0 for minimal vertical spacing
              className="flex flex-col gap-0"
            >
              <FeaturedProducts />
              
              {/* Marketplace Grid */}
              <ProductGrid />
              
              {/* Browse Category */}
              <MarketplaceCategories />
              
              <SolutionBundles />
            </motion.div>
          </main>

          {/* Footer */}
          <footer className="mt-8 py-8 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    © 2024 MGEN IT Solutions. All rights reserved.
                  </p>
                  <p className="text-gray-500 dark:text-gray-500 text-xs mt-1">
                    Premium IT marketplace for enterprise solutions
                  </p>
                </div>
                <div className="flex gap-6">
                  {["Terms", "Privacy", "Support", "Contact"].map((item) => (
                    <a
                      key={item}
                      href="#"
                      className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {item}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </footer>
        </>
      </div>
    </CartProvider>
  );
}

export default function ClientHomePage() {
  return (
    <ClientRoute>
      <ClientHomePageContent />
    </ClientRoute>
  );
}